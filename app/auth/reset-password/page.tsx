'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, CheckCircle, AlertCircle, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    async function verifySession() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        setError('SECURITY_BREACH: AUTH SESSION MISSING. PLEASE RE-REQUEST RESET LINK.');
      }
      setCheckingSession(false);
    }
    verifySession();
  }, [supabase]);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) { setError('PASSWORDS_MISMATCH_ERROR'); return; }
    if (password.length < 6) { setError('SECURITY_THRESHOLD_NOT_MET: MIN 6 CHARS'); return; }

    setLoading(true);
    setError(null);

    const { error: updateError } = await supabase.auth.updateUser({ password });

    if (updateError) {
      setError(updateError.message.toUpperCase());
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
      // Log out to force a fresh login with new password
      await supabase.auth.signOut();
      setTimeout(() => router.push('/login?msg=password_reset_success'), 3000);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-deep)]">
        <div className="flex flex-col items-center gap-4">
          <Loader2 size={48} className="animate-spin text-[var(--primary)]" />
          <p className="text-xs font-black uppercase tracking-widest text-white/40">Verifying Security Token...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-deep)] relative overflow-hidden px-4">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#d1ff4d 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
      
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative z-10">
        <div className="text-center mb-10">
          <div className="inline-block p-4 bg-black border-4 border-black shadow-[6px_6px_0px_var(--primary)] rotate-[-3deg] mb-6">
            <ShieldCheck size={32} strokeWidth={4} className="text-[var(--primary)]" />
          </div>
          <h1 className="text-4xl font-display font-bold text-black uppercase tracking-tighter">Secure Uplink</h1>
          <p className="font-bold font-mono text-black/40 mt-2 uppercase text-[10px] tracking-widest leading-none">Initialize new access credentials</p>
        </div>

        <div className="bg-white border-4 border-black p-8 shadow-[16px_16px_0px_#111111]">
          {success ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-8 py-4">
              <div className="w-20 h-20 bg-[var(--primary)] border-4 border-black shadow-[6px_6px_0px_#000] flex items-center justify-center mx-auto rotate-6">
                <CheckCircle size={40} strokeWidth={4} className="text-black" />
              </div>
              <div className="space-y-3">
                <h3 className="text-2xl font-display font-bold text-black uppercase tracking-tight">Security Updated</h3>
                <p className="text-xs font-mono font-black text-black/40 uppercase tracking-widest leading-relaxed">
                  Neural access restored.<br/>
                  <span className="text-black">Redirecting to primary hub...</span>
                </p>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleUpdatePassword} className="space-y-8">
              {error && (
                <div className="p-4 bg-[#ff6b6b] border-4 border-black shadow-[4px_4px_0px_#000] text-black text-[10px] font-black font-mono flex items-center gap-3 uppercase tracking-tight">
                  <AlertCircle size={18} strokeWidth={4} /> {error}
                </div>
              )}
              
              <div className="space-y-6">
                <div>
                  <label className="block text-[10px] font-black text-black/40 mb-3 uppercase tracking-[0.2em] font-mono ml-1">New Credentials [PASS]</label>
                  <div className="relative">
                    <Lock size={18} strokeWidth={4} className="absolute left-4 top-1/2 -translate-y-1/2 text-black/40" />
                    <input 
                      type={showPass ? 'text' : 'password'} 
                      value={password} 
                      onChange={(e) => setPassword(e.target.value)} 
                      placeholder="••••••••" 
                      className="w-full bg-white border-4 border-black rounded-none pl-12 pr-12 py-4 text-xs font-black text-black uppercase tracking-widest placeholder:text-black/20 outline-none focus:bg-black focus:text-white transition-all focus:shadow-none shadow-[6px_6px_0px_#000]" 
                      required 
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40 hover:text-black transition-colors">
                      {showPass ? <EyeOff size={18} strokeWidth={3} /> : <Eye size={18} strokeWidth={3} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-black/40 mb-3 uppercase tracking-[0.2em] font-mono ml-1">Verify Credentials [CONFIRM]</label>
                  <div className="relative">
                    <Lock size={18} strokeWidth={4} className="absolute left-4 top-1/2 -translate-y-1/2 text-black/40" />
                    <input 
                      type={showPass ? 'text' : 'password'} 
                      value={confirmPassword} 
                      onChange={(e) => setConfirmPassword(e.target.value)} 
                      placeholder="••••••••" 
                      className="w-full bg-white border-4 border-black rounded-none pl-12 pr-4 py-4 text-xs font-black text-black uppercase tracking-widest placeholder:text-black/20 outline-none focus:bg-black focus:text-white transition-all focus:shadow-none shadow-[6px_6px_0px_#000]" 
                      required 
                    />
                  </div>
                </div>
              </div>

              <motion.button 
                type="submit" 
                disabled={loading || !password || !!error?.includes('MISSING')} 
                whileHover={{ scale: 1.02 }} 
                whileTap={{ scale: 0.98 }} 
                className="w-full py-5 bg-black border-4 border-black text-[var(--primary)] font-display font-bold text-xl flex items-center justify-center gap-3 shadow-[8px_8px_0px_var(--primary)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all disabled:opacity-60 uppercase tracking-[0.2em]"
              >
                {loading ? <Loader2 size={24} className="animate-spin" /> : <>COMMIT CHANGES <ArrowRight size={24} strokeWidth={4} /></>}
              </motion.button>
            </form>
          )}
        </div>
        
        <div className="text-center mt-8">
          <Link href="/login" className="text-[10px] font-black font-mono text-black/40 uppercase tracking-widest hover:text-black transition-colors border-b-2 border-black/10 hover:border-black">
            ABORT_OPERATION: RETURN_TO_HUB
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
