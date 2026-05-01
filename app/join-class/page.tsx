'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { Users, ArrowRight, Check, AlertCircle, KeyRound } from 'lucide-react';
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
    <div className="min-h-screen flex items-center justify-center bg-[#0a0b14] px-4 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-cyan-500/8 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-purple-500/8 rounded-full blur-[120px]" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-cyan-500/20">
            <Users size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold">Join a Class</h1>
          <p className="text-slate-500 text-sm mt-1">Enter the invite code from your teacher</p>
        </div>

        <div className="glass-card p-8">
          {success ? (
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-4">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                <Check size={32} className="text-emerald-400" />
              </div>
              <h3 className="text-lg font-bold mb-2">Joined Successfully!</h3>
              <p className="text-slate-400 text-sm">You&apos;re now part of <span className="text-cyan-400 font-medium">{className}</span></p>
              <p className="text-slate-500 text-xs mt-2">Redirecting to dashboard...</p>
            </motion.div>
          ) : (
            <form onSubmit={handleJoin} className="space-y-5">
              {error && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm">
                  <AlertCircle size={16} /> {error}
                </motion.div>
              )}

              <div>
                <label className="text-sm font-medium text-slate-400 mb-1.5 block">Invite Code</label>
                <div className="relative">
                  <KeyRound size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    id="invite-code"
                    type="text"
                    value={code}
                    onChange={e => setCode(e.target.value.toUpperCase())}
                    placeholder="e.g. ABC123"
                    maxLength={8}
                    className="w-full bg-white/5 border border-cyan-500/10 rounded-xl pl-11 pr-4 py-3 text-sm text-slate-200 placeholder:text-slate-600 outline-none focus:border-cyan-500/40 transition-colors font-mono tracking-widest text-lg text-center"
                  />
                </div>
                <p className="text-[10px] text-slate-600 mt-1.5 text-center">Ask your teacher for the 6-character code</p>
              </div>

              <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                className="w-full py-3.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl text-white font-semibold flex items-center justify-center gap-2 hover:shadow-lg hover:shadow-cyan-500/25 transition-all disabled:opacity-60">
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Join Class <ArrowRight size={16} /></>}
              </motion.button>
            </form>
          )}
        </div>

        <div className="text-center mt-6">
          <Link href="/dashboard" className="text-sm text-slate-500 hover:text-white transition-colors">
            ← Back to Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
