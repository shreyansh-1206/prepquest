'use client';
import React from 'react';
import { motion } from 'framer-motion';
import { Flag, SendHorizonal, ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  questions: { id: string }[];
  selectedAnswers: (number | null)[];
  markedForReview: Set<number>;
  currentQ: number;
  submitting: boolean;
  onJump: (idx: number) => void;
  onToggleMark: (idx: number) => void;
  onSubmit: () => void;
}

export function QuizNavigatorPalette({ questions, selectedAnswers, markedForReview, currentQ, submitting, onJump, onToggleMark, onSubmit }: Props) {
  const answeredCount = selectedAnswers.filter(a => a !== null).length;
  return (
    <div className="w-full lg:w-56 shrink-0">
      <div className="sticky top-20 p-4 space-y-4" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
        <div>
          <p className="text-xs font-bold mb-3" style={{ color: 'var(--color-text-secondary)' }}>Question Navigator</p>
          <div className="grid grid-cols-5 gap-1.5">
            {questions.map((_, idx) => {
              const isAns = selectedAnswers[idx] !== null;
              const isMark = markedForReview.has(idx);
              const isCur = idx === currentQ;
              let bg = 'var(--color-surface-secondary)', border = 'var(--color-border)', color = 'var(--color-text-muted)';
              if (isCur) { bg = 'var(--color-primary)'; border = 'var(--color-primary)'; color = 'white'; }
              else if (isMark) { bg = 'rgba(245,158,11,0.15)'; border = 'rgba(245,158,11,0.5)'; color = '#B45309'; }
              else if (isAns) { bg = 'rgba(34,197,94,0.1)'; border = 'rgba(34,197,94,0.4)'; color = 'var(--color-success)'; }
              return (
                <button key={idx} onClick={() => onJump(idx)}
                  className="w-full aspect-square flex items-center justify-center text-xs font-bold transition-all cursor-pointer"
                  style={{ background: bg, border: `1.5px solid ${border}`, borderRadius: 'var(--radius-md)', color }}>
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
        <div className="space-y-1.5 pt-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
          {[{ c: 'rgba(34,197,94,0.3)', l: 'Answered' }, { c: 'rgba(245,158,11,0.4)', l: 'Marked for Review' }, { c: 'var(--color-surface-secondary)', l: 'Not Answered' }].map(({ c, l }) => (
            <div key={l} className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-sm" style={{ background: c, border: `1px solid ${c}` }} />
              <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>{l}</span>
            </div>
          ))}
        </div>
        <div className="pt-3 border-t space-y-1" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex justify-between text-xs"><span style={{ color: 'var(--color-text-muted)' }}>Answered</span><span className="font-bold" style={{ color: 'var(--color-success)' }}>{answeredCount}</span></div>
          <div className="flex justify-between text-xs"><span style={{ color: 'var(--color-text-muted)' }}>Remaining</span><span className="font-bold" style={{ color: 'var(--color-danger)' }}>{questions.length - answeredCount}</span></div>
          <div className="flex justify-between text-xs"><span style={{ color: 'var(--color-text-muted)' }}>For Review</span><span className="font-bold" style={{ color: '#B45309' }}>{markedForReview.size}</span></div>
        </div>
        <button onClick={onSubmit} disabled={submitting} className="btn-primary w-full py-2.5 justify-center gap-2 text-xs">
          {submitting ? <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><SendHorizonal size={13} /> Submit All</>}
        </button>
      </div>
    </div>
  );
}
