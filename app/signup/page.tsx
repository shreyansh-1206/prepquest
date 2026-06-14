'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, User, ArrowRight, AlertCircle, Star, Sparkles } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';

const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const strengthColors = ['', '#EF4444', '#F59E0B', '#8B5CF6', '#22C55E'];

const perks = [
  '🎯 Company-specific verbal question banks',
  '⚡ Gamified quizzes with XP & coins',
  '🏆 Weekly leaderboards & badges',
  '🤖 AI Coach for personalized learning',
];

export default function SignupPage() {
  const router = useRouter();
  const { signUp } = useUser();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : /[A-Z]/.test(password) && /[0-9]/.test(password) ? 4 : 3;

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) { setError('Please fill in all fields.'); return; }
    if (!agreed) { setError('Please agree to the Terms of Service.'); return; }
    if (strength < 2) { setError('Please choose a stronger password.'); return; }

    setLoading(true);
    setError(null);

    const { error: signUpError } = await signUp(email, password, name);

    if (signUpError) {
      setError(signUpError.includes('already registered') ? 'This email is already registered.' : signUpError);
      setLoading(false);
      return;
    }

    router.push('/onboarding');
    router.refresh();
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--color-bg)' }}>
      {/* Left panel */}
      <div
        className="hidden lg:flex flex-col justify-between w-5/12 p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #8B5CF6 0%, var(--color-primary) 50%, #3B82F6 100%)' }}
      >
        <div className="absolute inset-0 bg-dots-pattern opacity-15 pointer-events-none" />
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full opacity-10" style={{ background: 'white' }} />

        <div className="relative">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-9 h-9 flex items-center justify-center text-white font-bold" style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 'var(--radius-sm)' }}>P</div>
            <span className="text-lg font-bold text-white">PrepQuest</span>
          </Link>
        </div>

        <div className="relative">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles size={16} className="text-white/80" />
            <span className="text-xs font-semibold text-white/60 uppercase tracking-wider">Join 10,000+ students</span>
          </div>
          <h2 className="text-3xl font-bold text-white mb-5" style={{ letterSpacing: '-0.03em', lineHeight: 1.2 }}>
            Start your journey to placement success.
          </h2>
          <div className="space-y-3">
            {perks.map((perk, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="flex items-center gap-3"
              >
                <span className="text-sm text-white/80">{perk}</span>
              </motion.div>
            ))}
          </div>
        </div>

        <p className="relative text-white/40 text-xs">© 2026 PrepQuest</p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm"
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-8 h-8 flex items-center justify-center text-white font-bold text-sm" style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-sm)' }}>P</div>
            <span className="font-semibold" style={{ color: 'var(--color-text-primary)' }}>PrepQuest</span>
          </div>

          <h1 className="text-xl font-bold mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>
            Create your account ✨
          </h1>
          <p className="text-sm mb-8" style={{ color: 'var(--color-text-muted)' }}>
            Free forever. No credit card required.
          </p>

          {error && (
            <div className="flex items-center gap-2.5 p-3.5 mb-6" style={{ background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(239,68,68,0.2)' }}>
              <AlertCircle size={15} style={{ color: 'var(--color-danger)', flexShrink: 0 }} />
              <span className="text-xs font-medium" style={{ color: 'var(--color-danger)' }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--color-text-secondary)' }}>Full Name</label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Your name" className="clay-input pl-10" />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--color-text-secondary)' }}>Email address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@email.com" className="clay-input pl-10" />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--color-text-secondary)' }}>Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
                <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Create a password" className="clay-input pl-10 pr-10" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }}>
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1, 2, 3, 4].map(i => (
                      <div
                        key={i}
                        className="flex-1 h-1 rounded-full transition-all duration-200"
                        style={{ background: i <= strength ? strengthColors[strength] : 'var(--color-border)' }}
                      />
                    ))}
                  </div>
                  <p className="text-xs" style={{ color: strengthColors[strength] }}>{strengthLabels[strength]}</p>
                </div>
              )}
            </div>

            {/* Terms */}
            <div className="flex items-start gap-3">
              <div
                className="w-5 h-5 flex-shrink-0 flex items-center justify-center mt-0.5 cursor-pointer transition-all duration-150"
                style={{
                  background: agreed ? 'var(--color-primary)' : 'var(--color-surface)',
                  borderRadius: 'var(--radius-xs)',
                  border: `1.5px solid ${agreed ? 'var(--color-primary)' : 'var(--color-border)'}`,
                }}
                onClick={() => setAgreed(!agreed)}
              >
                {agreed && <span className="text-white" style={{ fontSize: '10px' }}>✓</span>}
              </div>
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                I agree to the{' '}
                <Link href="#"><span style={{ color: 'var(--color-primary)' }}>Terms of Service</span></Link>
                {' '}and{' '}
                <Link href="#"><span style={{ color: 'var(--color-primary)' }}>Privacy Policy</span></Link>
              </p>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 justify-center mt-2" style={{ fontSize: '14px' }}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Creating account...
                </span>
              ) : (
                <span className="flex items-center gap-2">Create Account <ArrowRight size={15} /></span>
              )}
            </button>
          </form>

          <p className="text-center text-sm mt-6" style={{ color: 'var(--color-text-muted)' }}>
            Already have an account?{' '}
            <Link href="/login">
              <span className="font-semibold" style={{ color: 'var(--color-primary)' }}>Sign in</span>
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
