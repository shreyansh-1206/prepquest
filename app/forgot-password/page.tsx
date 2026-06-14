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
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden px-4"
      style={{ background: 'linear-gradient(135deg, #f8fafc, #f1f5f9)' }}>
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(var(--color-primary) 1px, transparent 1px)', backgroundSize: '24px 24px' }} />

      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <Link href="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold mb-4 transition-colors"
            style={{ color: 'var(--color-text-secondary)' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--color-primary)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-secondary)'}>
            <ArrowLeft size={14} /> Back to Login
          </Link>
          <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>Reset Password</h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Enter your registered email address to receive a reset link</p>
        </div>

        <div className="p-8"
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-2xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-3)' }}>
          {success ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-6">
              <div className="w-16 h-16 flex items-center justify-center mx-auto text-white shadow-md"
                style={{ background: 'linear-gradient(135deg, var(--color-success), #4ade80)', borderRadius: 'var(--radius-xl)' }}>
                <CheckCircle size={28} />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>Email Dispatched</h3>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>We have sent a secure password recovery link to:</p>
                <div className="text-xs font-semibold px-2 py-1 inline-block mt-1" style={{ background: 'var(--color-surface-secondary)', color: 'var(--color-text-primary)', borderRadius: 'var(--radius-md)' }}>{email}</div>
              </div>
              <Link href="/login" className="btn-primary w-full py-3 text-sm flex items-center justify-center gap-2">
                Return to Login
              </Link>
            </motion.div>
          ) : (
            <form onSubmit={handleReset} className="space-y-6">
              {error && (
                <div className="flex items-center gap-2.5 p-3.5 text-xs font-semibold" style={{ background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--color-danger)' }}>
                  <AlertCircle size={15} /> {error}
                </div>
              )}
              
              <div className="space-y-1.5">
                <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2" size={16} style={{ color: 'var(--color-text-muted)' }} />
                  <input 
                    type="email" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    placeholder="you@domain.com" 
                    className="w-full pl-9 pr-4 py-2 text-sm clay-input"
                    required 
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading || !email} 
                className="btn-primary w-full py-3 text-sm flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 size={16} className="animate-spin" /> : <>Send Reset Link <ArrowRight size={16} /></>}
              </button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
