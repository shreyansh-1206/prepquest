'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, Sparkles, BookOpen, Zap, Trophy } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';
import { createClient } from '@/lib/supabase/client';

const highlights = [
  { icon: BookOpen, text: 'Company-specific practice questions' },
  { icon: Zap, text: 'Gamified quizzes with XP & rewards' },
  { icon: Trophy, text: 'Leaderboards & achievement badges' },
];

export default function LoginPage() {
  const router = useRouter();
  const { signIn, isAuthenticated, isLoading } = useUser();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated && !isLoading) handleInitialRedirect();
  }, [isAuthenticated, isLoading]);

  const handleInitialRedirect = async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      const { data: profile } = await supabase
        .from('profiles')
        .select('role, onboarding_complete')
        .eq('id', user.id)
        .single();

      if (profile) {
        if (!profile.onboarding_complete) router.push('/onboarding');
        else if (profile.role === 'super_admin') router.push('/super-admin');
        else if (profile.role === 'admin') router.push('/admin');
        else router.push('/dashboard');
      } else {
        router.push('/dashboard');
      }
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError('Please fill in all fields.'); return; }
    setLoading(true);
    setError(null);
    const { error: loginError } = await signIn(email, password);
    if (loginError) { setError(loginError); setLoading(false); return; }
    await handleInitialRedirect();
    router.refresh();
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--color-bg)' }}>
      {/* Left panel — decorative */}
      <div
        className="hidden lg:flex flex-col justify-between w-5/12 p-12 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, var(--color-primary) 0%, #8B5CF6 60%, #A78BFA 100%)',
        }}
      >
        <div className="absolute inset-0 bg-dots-pattern opacity-15 pointer-events-none" />
        <div className="absolute -bottom-20 -right-20 w-64 h-64 rounded-full opacity-10" style={{ background: 'white' }} />
        <div className="absolute top-20 -left-10 w-40 h-40 rounded-full opacity-10" style={{ background: 'white' }} />

        <div className="relative">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center text-white font-bold" style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 'var(--radius-sm)', backdropFilter: 'blur(8px)' }}>
              P
            </div>
            <span className="text-lg font-bold text-white">PrepQuest</span>
          </Link>
        </div>

        <div className="relative">
          <h2 className="text-3xl font-bold text-white mb-4" style={{ letterSpacing: '-0.03em', lineHeight: 1.2 }}>
            Your placement success <br />starts here.
          </h2>
          <p className="text-white/75 text-sm mb-8 leading-relaxed">
            Join thousands of students mastering verbal ability for top company placements.
          </p>
          <div className="space-y-4">
            {highlights.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <div className="w-8 h-8 flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 'var(--radius-sm)' }}>
                    <Icon size={15} className="text-white" />
                  </div>
                  <span className="text-sm text-white/80">{item.text}</span>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="relative">
          <p className="text-white/40 text-xs">© 2026 PrepQuest</p>
        </div>
      </div>

      {/* Right panel — login form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm"
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div
              className="w-8 h-8 flex items-center justify-center text-white font-bold text-sm"
              style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-sm)' }}
            >
              P
            </div>
            <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>PrepQuest</span>
          </div>

          <h1 className="text-xl font-bold mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>
            Welcome back 👋
          </h1>
          <p className="text-sm mb-8" style={{ color: 'var(--color-text-muted)' }}>
            Sign in to continue your preparation
          </p>

          {/* Error */}
          {error && (
            <div
              className="flex items-center gap-2.5 p-3.5 mb-6"
              style={{
                background: 'rgba(239,68,68,0.08)',
                borderRadius: 'var(--radius-md)',
                border: '1px solid rgba(239,68,68,0.2)',
              }}
            >
              <AlertCircle size={15} style={{ color: 'var(--color-danger)', flexShrink: 0 }} />
              <span className="text-xs font-medium" style={{ color: 'var(--color-danger)' }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                Email address
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="clay-input pl-10"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--color-text-secondary)' }}>
                Password
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="clay-input pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2"
                  style={{ color: 'var(--color-text-muted)' }}
                >
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 justify-center mt-2"
              style={{ fontSize: '14px' }}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : (
                <span className="flex items-center gap-2">Sign in <ArrowRight size={15} /></span>
              )}
            </button>
          </form>

          {/* Footer links */}
          <div className="mt-6 text-center space-y-3">
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
              Don't have an account?{' '}
              <Link href="/signup">
                <span className="font-semibold" style={{ color: 'var(--color-primary)' }}>Sign up free</span>
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
