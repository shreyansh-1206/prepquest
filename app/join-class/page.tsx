'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { Users, ArrowRight, Check, AlertCircle, KeyRound, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function JoinClassPage() {
  const router = useRouter();
  const supabase = createClient();
  const { user } = useUser();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [className, setClassName] = useState('');

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { router.push('/login'); return; }
    if (!code.trim()) { setError('Please enter an invite code.'); return; }

    setLoading(true); setError(null);

    // Find class by invite code
    const { data: cls, error: clsError } = await supabase
      .from('classes')
      .select('id, name')
      .eq('invite_code', code.trim().toUpperCase())
      .single();

    if (clsError || !cls) {
      setError('Invalid invite code. Please check and try again.');
      setLoading(false);
      return;
    }

    // Check if already a member
    const { data: existing } = await supabase.from('class_members')
      .select('id').eq('class_id', cls.id).eq('student_id', user.id).single();

    if (existing) {
      setError('You are already a member of this class.');
      setLoading(false);
      return;
    }

    // Join the class
    const { error: joinError } = await supabase.from('class_members').insert({
      class_id: cls.id,
      student_id: user.id,
    });

    if (joinError) {
      setError('Failed to join class. Please try again.');
      setLoading(false);
      return;
    }

    // Send a welcome notification
    await supabase.from('notifications').insert({
      user_id: user.id,
      title: '🎓 Class Joined!',
      body: `You've successfully joined "${cls.name}". Your teacher can now assign tests to you.`,
      type: 'info',
      action_url: '/dashboard',
    });

    setClassName(cls.name);
    setSuccess(true);
    setLoading(false);
    setTimeout(() => router.push('/dashboard'), 2500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--color-bg)] bg-gradient-to-br from-indigo-50/30 via-[var(--color-bg)] to-purple-50/30 dark:from-indigo-950/10 dark:via-[var(--color-bg)] dark:to-purple-950/10 px-4 relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-200/10 dark:bg-indigo-900/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-200/10 dark:bg-purple-900/5 rounded-full blur-3xl pointer-events-none" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative z-10">
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-indigo-100 dark:bg-indigo-950/50 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
            <Users size={24} className="text-[var(--color-primary)]" />
          </div>
          <h1 className="text-2xl font-bold font-display tracking-tight text-[var(--color-text-primary)]">Join a Class</h1>
          <p className="text-xs font-medium text-[var(--color-text-secondary)] mt-1">Enter your mentor's invite code to join a classroom squad</p>
        </div>

        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] p-8 rounded-3xl shadow-3">
          {success ? (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-4">
              <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/50 rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm">
                <Check size={32} className="text-emerald-600 dark:text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold text-[var(--color-text-primary)] mb-1">Success!</h3>
              <p className="text-sm font-medium text-[var(--color-text-secondary)] leading-relaxed">
                Welcome to <span className="text-[var(--color-primary)] font-bold">{className}</span>
              </p>
              <div className="mt-8 flex justify-center">
                <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <motion.div className="h-full bg-[var(--color-primary)] rounded-full" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 2.5 }} />
                </div>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleJoin} className="space-y-6">
              <AnimatePresence mode="wait">
                {error && (
                  <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                    className="flex items-center gap-2.5 p-3.5 text-xs font-semibold" style={{ background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--color-danger)' }}>
                    <AlertCircle size={15} /> {error}
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-[var(--color-text-secondary)] block">Invite Code</label>
                <div className="relative">
                  <KeyRound size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)]" />
                  <input
                    id="invite-code"
                    type="text"
                    value={code}
                    onChange={e => setCode(e.target.value.toUpperCase())}
                    placeholder="ABC123"
                    maxLength={8}
                    className="w-full pl-11 pr-4 py-3 text-lg font-bold text-center tracking-[0.2em] outline-none clay-input"
                  />
                </div>
                <p className="text-[10px] text-center text-[var(--color-text-muted)] font-medium">Verify the 6-character code with your mentor</p>
              </div>

              <button type="submit" disabled={loading}
                className="w-full btn-primary py-3 justify-center text-sm gap-2">
                {loading ? <Loader2 className="animate-spin" size={16} /> : <>Join Squad <ArrowRight size={16} /></>}
              </button>
            </form>
          )}
        </div>

        <div className="text-center mt-6">
          <Link href="/dashboard" className="text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] transition-colors">
            ← Abort to Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
