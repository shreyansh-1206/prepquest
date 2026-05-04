'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Mail, ArrowLeft, CheckCircle, AlertCircle, Loader2, ArrowRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const supabase = createClient();

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setError(null);

    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/reset-password`,
    });

    if (resetError) {
      setError(resetError.message);
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-deep)] relative overflow-hidden px-4">
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#d1ff4d 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
      
      {/* Decorative blocks */}
      <div className="absolute top-20 right-20 w-32 h-32 bg-[var(--primary)] border-4 border-black shadow-[8px_8px_0px_#000] opacity-40 -rotate-12" />
      <div className="absolute bottom-20 left-20 w-24 h-24 bg-[var(--secondary)] border-4 border-black shadow-[6px_6px_0px_#000] opacity-30 rotate-12" />

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative z-10">
        <div className="text-center mb-10">
          <Link href="/login" className="inline-flex items-center gap-2 text-xs font-bold font-mono text-black/60 hover:text-black transition-colors mb-6 uppercase tracking-widest border-b-2 border-transparent hover:border-black">
            <ArrowLeft size={14} strokeWidth={3} /> Back to Login
          </Link>
          <h1 className="text-4xl font-display font-bold text-black uppercase tracking-tighter">Reset Access</h1>
          <p className="font-bold font-mono text-black/40 mt-2 uppercase text-[10px] tracking-widest">Send recovery link to neural node</p>
        </div>

        <div className="bg-white border-4 border-black p-8 shadow-[12px_12px_0px_#111111]">
          {success ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-6">
              <div className="w-20 h-20 bg-[var(--primary)] border-4 border-black shadow-[6px_6px_0px_#000] flex items-center justify-center mx-auto rotate-3">
                <CheckCircle size={40} strokeWidth={4} className="text-black" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-display font-bold text-black uppercase">Transmission Sent</h3>
                <p className="text-xs font-mono font-bold text-black/60 uppercase tracking-tight">Recovery link dispatched to:<br/><span className="text-black bg-[var(--primary)] px-2">{email}</span></p>
              </div>
              <Link href="/login" className="flex items-center justify-center gap-3 w-full py-4 bg-black border-4 border-black text-[var(--primary)] font-display font-bold text-lg shadow-[6px_6px_0px_#ffffff] hover:shadow-none hover:translate-x-[3px] hover:translate-y-[3px] transition-all uppercase tracking-widest">
                Return to Hub
              </Link>
            </motion.div>
          ) : (
            <form onSubmit={handleReset} className="space-y-8">
              {error && (
                <div className="p-4 bg-[#ff6b6b] border-4 border-black shadow-[4px_4px_0px_#000] text-black text-[10px] font-black font-mono flex items-center gap-3 uppercase tracking-tight">
                  <AlertCircle size={18} strokeWidth={4} /> {error}
                </div>
              )}
              
              <div>
                <label className="block text-[10px] font-black text-black/40 mb-3 uppercase tracking-[0.2em] font-mono ml-1">Email Address [ID]</label>
                <div className="relative">
                  <Mail size={18} strokeWidth={4} className="absolute left-4 top-1/2 -translate-y-1/2 text-black/40" />
                  <input 
                    type="email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    placeholder="NAME@PLATFORM.COM" 
                    className="w-full bg-white border-4 border-black rounded-none pl-12 pr-4 py-4 text-xs font-black text-black uppercase tracking-widest placeholder:text-black/20 outline-none focus:shadow-[6px_6px_0px_#000] transition-all" 
                    required 
                  />
                </div>
              </div>

              <motion.button 
                type="submit" 
                disabled={loading || !email} 
                whileHover={{ scale: 1.02 }} 
                whileTap={{ scale: 0.98 }} 
                className="w-full py-5 bg-black border-4 border-black text-[var(--primary)] font-display font-bold text-xl flex items-center justify-center gap-3 shadow-[8px_8px_0px_var(--primary)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all disabled:opacity-60 uppercase tracking-[0.2em]"
              >
                {loading ? <Loader2 size={24} className="animate-spin" /> : <>DISPATCH LINK <ArrowRight size={24} strokeWidth={4} /></>}
              </motion.button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
