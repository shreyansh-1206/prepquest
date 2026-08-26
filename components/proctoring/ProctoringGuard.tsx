'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, Maximize2, AlertTriangle, Lock, XCircle } from 'lucide-react';

export interface ProctoringViolation {
  timestamp: string;
  reason: string;
}

export interface ProctoringGuardProps {
  /** Whether proctoring is currently active (e.g. while test is running) */
  isActive: boolean;
  /** Maximum allowed warnings before disqualification/auto-submit (Default: 2) */
  maxWarnings?: number;
  /** Callback fired whenever a violation/warning is registered */
  onWarning?: (warningCount: number, reason: string) => void;
  /** Callback fired when max warnings are exceeded */
  onDisqualify?: (reason: string) => void;
  /** Optional content to wrap */
  children?: React.ReactNode;
}

export function ProctoringGuard({
  isActive,
  maxWarnings = 2,
  onWarning,
  onDisqualify,
  children,
}: ProctoringGuardProps) {
  const [warningCount, setWarningCount] = useState<number>(0);
  const [violations, setViolations] = useState<ProctoringViolation[]>([]);
  const [activeModalReason, setActiveModalReason] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [isDisqualified, setIsDisqualified] = useState<boolean>(false);

  const lastViolationTimesRef = useRef<Record<string, number>>({});
  const isActiveRef = useRef(isActive);
  const isDisqualifiedRef = useRef(isDisqualified);
  const onWarningRef = useRef(onWarning);
  const onDisqualifyRef = useRef(onDisqualify);

  useEffect(() => { isActiveRef.current = isActive; }, [isActive]);
  useEffect(() => { isDisqualifiedRef.current = isDisqualified; }, [isDisqualified]);
  useEffect(() => { onWarningRef.current = onWarning; }, [onWarning]);
  useEffect(() => { onDisqualifyRef.current = onDisqualify; }, [onDisqualify]);

  // Request Fullscreen helper
  const enterFullscreen = async () => {
    try {
      const elem = document.documentElement as any;
      const requestMethod = elem.requestFullscreen || elem.webkitRequestFullscreen || elem.mozRequestFullScreen || elem.msRequestFullscreen;
      if (requestMethod && !document.fullscreenElement) {
        await requestMethod.call(elem);
      }
      setIsFullscreen(!!document.fullscreenElement);
      setActiveModalReason(null);
    } catch (err) {
      console.warn('Fullscreen request failed:', err);
    }
  };

  // Helper to record a violation safely with debounce per category
  const registerViolation = useCallback(
    (reason: string) => {
      if (!isActiveRef.current || isDisqualifiedRef.current) return;

      const now = Date.now();
      // Categorize reasons to avoid dropping tab switches during fullscreen exits
      const category = (reason.includes('Tab') || reason.includes('Focus') || reason.includes('Minimized')) 
        ? 'tab_switch' 
        : reason;

      const lastTime = lastViolationTimesRef.current[category] || 0;
      // Debounce violations of the same category within 1.2 seconds
      if (now - lastTime < 1200) return;
      lastViolationTimesRef.current[category] = now;

      setWarningCount(prev => {
        const nextCount = prev + 1;
        const newViolation: ProctoringViolation = {
          timestamp: new Date().toLocaleTimeString(),
          reason,
        };

        setViolations(v => [...v, newViolation]);
        setActiveModalReason(reason);

        if (onWarningRef.current) {
          onWarningRef.current(nextCount, reason);
        }

        if (nextCount > maxWarnings) {
          setIsDisqualified(true);
          isDisqualifiedRef.current = true;
          if (onDisqualifyRef.current) {
            onDisqualifyRef.current(reason);
          }
        }

        return nextCount;
      });
    },
    [maxWarnings]
  );

  // 1. Fullscreen Monitoring & Initial Check
  useEffect(() => {
    if (!isActive) return;

    const checkFs = () => {
      const currentlyInFs = !!(
        document.fullscreenElement ||
        (document as any).webkitFullscreenElement ||
        (document as any).mozFullScreenElement ||
        (document as any).msFullscreenElement
      );
      setIsFullscreen(currentlyInFs);
      return currentlyInFs;
    };

    const currentlyInFs = checkFs();

    if (!currentlyInFs && !isDisqualifiedRef.current) {
      setActiveModalReason('Fullscreen mode is required for this proctored test');
      // Attempt auto fullscreen
      enterFullscreen().catch(() => {});
    }

    const handleFullscreenChange = () => {
      const currentlyInFs = checkFs();
      if (!currentlyInFs && isActiveRef.current && !isDisqualifiedRef.current) {
        // If tab is hidden or window lost focus when exiting fullscreen, attribute it to tab switch / focus loss
        if (document.hidden || document.visibilityState === 'hidden' || !document.hasFocus()) {
          registerViolation('Tab Switch / Window Focus Lost');
        } else {
          registerViolation('Exited Fullscreen Mode');
        }
      } else if (currentlyInFs) {
        setActiveModalReason(null);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('mozfullscreenchange', handleFullscreenChange);
    document.addEventListener('MSFullscreenChange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullscreenChange);
      document.removeEventListener('MSFullscreenChange', handleFullscreenChange);
    };
  }, [isActive, registerViolation]);

  // 2. Tab Switching & Window Focus Loss Detection
  useEffect(() => {
    if (!isActive) return;

    // Track intentional in-page mouse clicks so we can suppress the blur
    // that browsers fire when focus moves from window to a child element.
    const clickedInsideRef = { current: false };
    let blurTimeoutId: ReturnType<typeof setTimeout> | null = null;

    const handleMouseDown = () => {
      clickedInsideRef.current = true;
      // Reset after a short tick so the blur handler can read it
      setTimeout(() => { clickedInsideRef.current = false; }, 0);
    };

    // visibilitychange is the reliable signal for actual tab switches.
    const handleVisibilityChange = () => {
      if (document.hidden || document.visibilityState === 'hidden') {
        registerViolation('Tab Switch / Window Focus Lost');
      }
    };

    // window.blur fires for BOTH tab switches AND in-page element focus.
    // We use a 300 ms delay: if focus came back (via window.focus) we cancel.
    // We also skip it entirely when a mousedown inside the page just happened.
    const handleWindowBlur = () => {
      if (clickedInsideRef.current) return; // ignore in-page click blur
      if (blurTimeoutId) clearTimeout(blurTimeoutId);
      blurTimeoutId = setTimeout(() => {
        // Re-check: if document is still blurred after the delay, it's real
        if (!document.hasFocus() && !document.hidden) {
          registerViolation('Tab Switch / Window Focus Lost');
        }
      }, 300);
    };

    const handleWindowFocus = () => {
      if (blurTimeoutId) {
        clearTimeout(blurTimeoutId);
        blurTimeoutId = null;
      }
    };

    document.addEventListener('mousedown', handleMouseDown, true);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      if (blurTimeoutId) clearTimeout(blurTimeoutId);
      document.removeEventListener('mousedown', handleMouseDown, true);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [isActive, registerViolation]);

  // 3. Disable Copy & Paste
  useEffect(() => {
    if (!isActive || isDisqualified) return;

    const blockCopyPaste = (e: ClipboardEvent) => {
      e.preventDefault();
    };

    document.addEventListener('copy', blockCopyPaste);
    document.addEventListener('cut', blockCopyPaste);
    document.addEventListener('paste', blockCopyPaste);

    return () => {
      document.removeEventListener('copy', blockCopyPaste);
      document.removeEventListener('cut', blockCopyPaste);
      document.removeEventListener('paste', blockCopyPaste);
    };
  }, [isActive, isDisqualified]);

  // 4. Disable Right Click (Context Menu)
  useEffect(() => {
    if (!isActive || isDisqualified) return;

    const blockRightClick = (e: MouseEvent) => {
      e.preventDefault();
    };

    document.addEventListener('contextmenu', blockRightClick);
    return () => {
      document.removeEventListener('contextmenu', blockRightClick);
    };
  }, [isActive, isDisqualified]);

  // 5. Keyboard Shortcut Blocking (F12, Ctrl+C, Ctrl+V, Alt+Tab, etc.)
  useEffect(() => {
    if (!isActive || isDisqualified) return;

    const blockShortcuts = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      // Block F12 (Developer Tools)
      if (e.key === 'F12') {
        e.preventDefault();
        return;
      }

      // Block Ctrl/Cmd + Shift + I/J/C (Developer Tools)
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && ['i', 'j', 'c'].includes(key)) {
        e.preventDefault();
        return;
      }

      // Block Ctrl/Cmd + U (View Source)
      if ((e.ctrlKey || e.metaKey) && key === 'u') {
        e.preventDefault();
        return;
      }

      // Block Ctrl/Cmd + C, V, X, A, S, P
      if ((e.ctrlKey || e.metaKey) && ['c', 'v', 'x', 'a', 's', 'p'].includes(key)) {
        e.preventDefault();
        return;
      }
    };

    window.addEventListener('keydown', blockShortcuts, true);
    return () => {
      window.removeEventListener('keydown', blockShortcuts, true);
    };
  }, [isActive, isDisqualified]);

  if (!isActive) {
    return <>{children}</>;
  }

  return (
    <div className="relative w-full min-h-screen">
      {/* Top Proctoring Status HUD Bar */}
      <div
        className="sticky top-0 z-[99990] flex items-center justify-between px-4 py-2 text-xs font-semibold"
        style={{
          background: warningCount > 0 ? 'rgba(239, 68, 68, 0.12)' : 'rgba(34, 197, 94, 0.08)',
          borderBottom: `1px solid ${warningCount > 0 ? 'rgba(239, 68, 68, 0.25)' : 'rgba(34, 197, 94, 0.2)'}`,
          backdropFilter: 'blur(8px)',
        }}
      >
        <div className="flex items-center gap-2">
          <ShieldAlert
            size={16}
            style={{ color: warningCount > 0 ? 'var(--color-danger)' : 'var(--color-success)' }}
          />
          <span style={{ color: 'var(--color-text-primary)' }}>
            Proctored Assessment Mode Active
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* Warning counter badge */}
          <span
            className="px-2.5 py-1 rounded-full text-xs font-bold"
            style={{
              background: warningCount > 0 ? 'rgba(239, 68, 68, 0.15)' : 'var(--color-surface-secondary)',
              color: warningCount > 0 ? 'var(--color-danger)' : 'var(--color-text-secondary)',
              border: `1px solid ${warningCount > 0 ? 'rgba(239, 68, 68, 0.3)' : 'var(--color-border)'}`,
            }}
          >
            Warnings: {warningCount} / {maxWarnings}
          </span>

          {/* Fullscreen Status button */}
          {!isFullscreen && (
            <button
              onClick={enterFullscreen}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold text-white transition-opacity hover:opacity-90 cursor-pointer"
              style={{ background: 'var(--color-primary)' }}
            >
              <Maximize2 size={12} /> Enter Fullscreen
            </button>
          )}
        </div>
      </div>

      {/* Main Wrapped Content */}
      <div className="select-none">{children}</div>

      {/* Warning Overlay Modal */}
      <AnimatePresence>
        {activeModalReason && !isDisqualified && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[99999] flex items-center justify-center p-4"
            style={{ background: 'rgba(0, 0, 0, 0.85)', backdropFilter: 'blur(8px)' }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="max-w-md w-full p-6 text-center shadow-2xl"
              style={{
                background: 'var(--color-surface)',
                borderRadius: 'var(--radius-2xl)',
                border: '1.5px solid rgba(239, 68, 68, 0.4)',
              }}
            >
              <div
                className="w-16 h-16 mx-auto mb-4 flex items-center justify-center rounded-full"
                style={{ background: 'rgba(239, 68, 68, 0.12)', color: 'var(--color-danger)' }}
              >
                <AlertTriangle size={32} />
              </div>

              <h3
                className="text-xl font-bold mb-2"
                style={{ color: 'var(--color-text-primary)' }}
              >
                Proctoring Warning Issued
              </h3>

              <p className="text-sm mb-4" style={{ color: 'var(--color-text-muted)' }}>
                Reason: <strong style={{ color: 'var(--color-danger)' }}>{activeModalReason}</strong>
              </p>

              <div
                className="p-3 mb-6 rounded-lg text-xs font-semibold"
                style={{
                  background: 'var(--color-surface-secondary)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-text-secondary)',
                }}
              >
                Warning {warningCount} of {maxWarnings} allowed. Exceeding the warning limit will result in immediate test termination.
              </div>

              <button
                onClick={enterFullscreen}
                className="btn-primary w-full py-3 justify-center gap-2 text-sm"
              >
                <Maximize2 size={16} /> Return to Test (Fullscreen)
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Disqualified Overlay Screen */}
      <AnimatePresence>
        {isDisqualified && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(15, 23, 42, 0.95)', backdropFilter: 'blur(10px)' }}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              className="max-w-md w-full p-8 text-center"
              style={{
                background: 'var(--color-surface)',
                borderRadius: 'var(--radius-2xl)',
                border: '2px solid var(--color-danger)',
                boxShadow: '0 25px 50px -12px rgba(239, 68, 68, 0.25)',
              }}
            >
              <div
                className="w-20 h-20 mx-auto mb-5 flex items-center justify-center rounded-full"
                style={{ background: 'rgba(239, 68, 68, 0.15)', color: 'var(--color-danger)' }}
              >
                <XCircle size={44} />
              </div>

              <h2
                className="text-2xl font-bold mb-2"
                style={{ color: 'var(--color-text-primary)' }}
              >
                Test Terminated
              </h2>

              <p className="text-sm mb-6" style={{ color: 'var(--color-text-muted)' }}>
                You have exceeded the maximum allowed proctoring warnings ({maxWarnings}). Your test attempt has been automatically recorded and submitted for review.
              </p>

              <div
                className="text-left p-4 mb-6 rounded-xl space-y-2 max-h-36 overflow-y-auto text-xs"
                style={{
                  background: 'var(--color-surface-secondary)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <p className="font-bold mb-1" style={{ color: 'var(--color-text-primary)' }}>
                  Violation Log:
                </p>
                {violations.map((v, i) => (
                  <div key={i} className="flex justify-between" style={{ color: 'var(--color-danger)' }}>
                    <span>• {v.reason}</span>
                    <span className="font-mono text-[10px] opacity-75">{v.timestamp}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => window.location.href = '/quiz'}
                className="btn-primary w-full py-3 justify-center text-sm"
              >
                Exit to Quizzes
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Custom React Hook for Proctoring State & Event Handlers
 */
export function useProctoring({
  isActive,
  maxWarnings = 1,
  onWarning,
  onDisqualify,
}: {
  isActive: boolean;
  maxWarnings?: number;
  onWarning?: (count: number, reason: string) => void;
  onDisqualify?: (reason: string) => void;
}) {
  const [warningCount, setWarningCount] = useState<number>(0);
  const [violations, setViolations] = useState<ProctoringViolation[]>([]);
  const [isDisqualified, setIsDisqualified] = useState<boolean>(false);

  return {
    warningCount,
    violations,
    isDisqualified,
    requestFullscreen: () => document.documentElement.requestFullscreen(),
  };
}
