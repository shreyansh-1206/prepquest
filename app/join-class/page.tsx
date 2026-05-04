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
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-deep)] px-4 relative overflow-hidden">
      {/* Decorative background */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-[var(--primary)] border-4 border-black -rotate-12 opacity-10" />
      <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-[var(--secondary)] border-4 border-black rotate-12 opacity-10" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-black border-4 border-black flex items-center justify-center mx-auto mb-6 shadow-[4px_4px_0px_var(--primary)]">
            <Users size={32} strokeWidth={3} className="text-[var(--primary)]" />
          </div>
          <h1 className="text-4xl font-display font-bold text-black uppercase tracking-tighter">Join a Class</h1>
          <p className="font-bold font-mono text-black/60 mt-2 uppercase tracking-widest text-xs">Enter your instructor&apos;s code</p>
        </div>

        <div className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_#111111]">
          {success ? (
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center py-6">
              <div className="w-20 h-20 bg-[var(--primary)] border-4 border-black flex items-center justify-center mx-auto mb-6 shadow-[4px_4px_0px_#111111]">
                <Check size={48} strokeWidth={4} className="text-black" />
              </div>
              <h3 className="text-2xl font-display font-bold text-black uppercase mb-2">SUCCESS!</h3>
              <p className="text-sm font-bold font-mono text-black/60 leading-relaxed uppercase">
                Welcome to <span className="bg-black text-[var(--primary)] px-2">{className}</span>
              </p>
              <div className="mt-8 flex justify-center">
                <div className="w-12 h-2 bg-black/10 border border-black overflow-hidden">
                  <motion.div className="h-full bg-black" initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 2.5 }} />
                </div>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleJoin} className="space-y-6">
              {error && (
                <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-3 p-4 bg-[#ff6b6b] border-2 border-black shadow-[2px_2px_0px_#111111] text-black text-xs font-bold uppercase">
                  <AlertCircle size={18} strokeWidth={3} /> {error}
                </motion.div>
              )}

              <div>
                <label className="text-[10px] font-black text-black/40 mb-2 block uppercase tracking-widest font-mono">Invite Code</label>
                <div className="relative">
                  <KeyRound size={20} strokeWidth={3} className="absolute left-4 top-1/2 -translate-y-1/2 text-black/40" />
                  <input
                    id="invite-code"
                    type="text"
                    value={code}
                    onChange={e => setCode(e.target.value.toUpperCase())}
                    placeholder="ABC123"
                    maxLength={8}
                    className="w-full bg-white border-2 border-black rounded-none pl-12 pr-4 py-4 text-2xl font-display font-black text-black placeholder:text-black/10 outline-none focus:shadow-[4px_4px_0px_#111111] transition-all tracking-[0.2em] text-center"
                  />
                </div>
                <p className="text-[9px] font-bold font-mono text-black/40 mt-3 text-center uppercase tracking-widest">Verify the 6-character code with your mentor</p>
              </div>

              <motion.button type="submit" disabled={loading}
                className="w-full py-5 bg-black border-2 border-black text-[var(--primary)] text-lg font-display font-bold uppercase flex items-center justify-center gap-3 hover:shadow-[4px_4px_0px_#ffffff] transition-all disabled:opacity-60 shadow-[4px_4px_0px_#111111]">
                {loading ? <div className="w-6 h-6 border-4 border-white/30 border-t-[var(--primary)] rounded-none animate-spin" /> : <>Join Squad <ArrowRight size={20} strokeWidth={3} /></>}
              </motion.button>
            </form>
          )}
        </div>

        <div className="text-center mt-8">
          <Link href="/dashboard" className="text-xs font-black font-mono text-black/60 hover:text-black uppercase tracking-widest border-b-2 border-transparent hover:border-black transition-all pb-1">
            ← Abort to Dashboard
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
