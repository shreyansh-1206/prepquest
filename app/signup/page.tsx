'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, User, ArrowRight, AlertCircle } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';
import { createClient } from '@/lib/supabase/client';

const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const strengthColors = ['', '#E8453C', '#F5C42E', '#E8453C', '#059669'];

const perks = [
  '🎯 Company-specific verbal question banks',
  '⚡ Interactive quizzes with XP & rewards',
  '🏆 Weekly leaderboards & badges',
];

export default function SignupPage() {
  const router = useRouter();
  const { signInWithOAuth, isAuthenticated, isLoading } = useUser();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      handleInitialRedirect();
    }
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
        if (!profile.onboarding_complete) window.location.href = '/onboarding';
        else if (profile.role === 'super_admin') window.location.href = '/super-admin';
        else if (profile.role === 'admin') window.location.href = '/admin';
        else window.location.href = '/dashboard';
      } else {
        window.location.href = '/dashboard';
      }
    }
  };

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : /[A-Z]/.test(password) && /[0-9]/.test(password) ? 4 : 3;

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) { setError('Please fill in all fields.'); return; }
    if (!email.toLowerCase().trim().endsWith('@kiet.edu')) {
      setError('Access restricted: Only @kiet.edu email addresses are allowed.');
      return;
    }
    if (!agreed) { setError('Please agree to the Terms of Service.'); return; }
    if (strength < 2) { setError('Please choose a stronger password.'); return; }

    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.toLowerCase().trim(),
      password,
      options: { data: { full_name: name } },
    });

    if (signUpError) {
      setError(signUpError.message.includes('already registered') ? 'This email is already registered.' : signUpError.message);
      setLoading(false);
      return;
    }

    if (data.session) {
      window.location.href = '/onboarding';
    } else {
      setSubmittedEmail(email.toLowerCase().trim());
      setLoading(false);
    }
  };

  if (submittedEmail) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--color-bg)' }}>
        <div className="saas-card max-w-md w-full p-8 text-center space-y-5">
          <div className="w-16 h-16 bg-[var(--color-primary-subtle)] rounded-full flex items-center justify-center mx-auto text-3xl">
            📧
          </div>
          <h2 className="text-2xl font-black tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            Check your email!
          </h2>
          <p className="text-xs text-muted leading-relaxed font-medium">
            We've sent a verification link to <strong className="text-[var(--color-text-primary)]">{submittedEmail}</strong>. Please check your inbox and click the confirmation link to activate your account.
          </p>
          <div className="p-3 bg-[var(--color-surface-secondary)] border-2 border-[var(--color-border)] text-xs font-mono font-bold text-left">
            🎓 Restricted: Only confirmed <strong>@kiet.edu</strong> email accounts can sign in.
          </div>
          <Link href="/login" className="btn-saas-primary w-full py-3.5 block text-xs font-bold uppercase tracking-wider">
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex" style={{ background: 'var(--color-bg)' }}>
      {/* Left panel */}
      <div
        className="hidden lg:flex flex-col justify-between w-5/12 p-12 relative border-r-2 border-[var(--color-border)]"
        style={{ background: 'var(--color-primary)' }}
      >
        <div className="relative">
          <Link href="/" className="flex items-center gap-3">
            <div className="w-8 h-8 flex items-center justify-center text-white font-black text-sm bg-black border border-white">P</div>
            <span className="text-base font-black text-white">PrepQuest</span>
          </Link>
        </div>

        <div className="relative">
          <h2 className="text-3xl font-black text-white mb-4 tracking-tight">
            Start your assessment & <span style={{ color: 'var(--color-secondary)' }}>practice journey.</span>
          </h2>
          <div className="space-y-3">
            {perks.map((perk, i) => (
              <div
                key={i}
                className="flex items-center gap-3"
              >
                <span className="text-xs text-white font-bold">{perk}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative text-white/60 text-xs font-mono">© 2026 PrepQuest Platform</p>
      </div>

      {/* Right panel — form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12 overflow-y-auto">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="flex items-center gap-2.5 mb-8 lg:hidden">
            <div className="w-8 h-8 flex items-center justify-center text-white font-black text-sm bg-[var(--color-primary)]">P</div>
            <span className="font-black tracking-tight" style={{ color: 'var(--color-text-primary)' }}>PrepQuest</span>
          </div>

          <h1 className="text-2xl font-black mb-1 tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            Create your account
          </h1>
          <p className="text-xs mb-6 font-medium text-muted">
            Free institutional access for students & educators
          </p>

          <div
            className="flex items-center gap-2 p-3 mb-6 text-xs font-mono font-bold border-2 border-[var(--color-border)]"
            style={{
              background: 'var(--color-secondary)',
              color: '#111111',
            }}
          >
            <span>🎓 Restricted: Official <strong>@kiet.edu</strong> emails only.</span>
          </div>

          {error && (
            <div className="flex items-center gap-2.5 p-3.5 mb-6 border-2 border-[var(--color-border)]" style={{ background: '#FEF2F2', color: '#991B1B' }}>
              <AlertCircle size={15} className="flex-shrink-0" />
              <span className="text-xs font-bold">{error}</span>
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--color-text-secondary)' }}>Full Name</label>
              <div className="relative">
                <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
                <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Jane Doe" className="saas-input" style={{ paddingLeft: '2.75rem' }} />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--color-text-secondary)' }}>Email Address</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="student@kiet.edu" className="saas-input" style={{ paddingLeft: '2.75rem' }} />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-mono font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--color-text-secondary)' }}>Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted pointer-events-none" />
                <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••••••" className="saas-input" style={{ paddingLeft: '2.75rem', paddingRight: '2.75rem' }} />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2 cursor-pointer text-muted">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              {password.length > 0 && (
                <div className="mt-2">
                  <div className="flex gap-1 mb-1">
                    {[1, 2, 3, 4].map(i => (
                      <div
                        key={i}
                        className="flex-1 h-1 transition-all duration-200"
                        style={{ background: i <= strength ? strengthColors[strength] : 'var(--color-border-subtle)' }}
                      />
                    ))}
                  </div>
                  <p className="text-xs font-mono font-bold uppercase tracking-wider" style={{ color: strengthColors[strength] }}>{strengthLabels[strength]}</p>
                </div>
              )}
            </div>

            {/* Terms */}
            <div className="flex items-start gap-3">
              <div
                className="w-5 h-5 flex-shrink-0 flex items-center justify-center mt-0.5 cursor-pointer border-2 border-[var(--color-border)]"
                style={{
                  background: agreed ? 'var(--color-primary)' : 'var(--color-surface)',
                }}
                onClick={() => setAgreed(!agreed)}
              >
                {agreed && <span className="text-white font-black text-xs">✓</span>}
              </div>
              <p className="text-xs font-medium text-muted">
                I agree to the{' '}
                <Link href="#"><span className="font-bold underline" style={{ color: 'var(--color-primary)' }}>Terms of Service</span></Link>
                {' '}and{' '}
                <Link href="#"><span className="font-bold underline" style={{ color: 'var(--color-primary)' }}>Privacy Policy</span></Link>
              </p>
            </div>

            <button type="submit" disabled={loading} className="btn-saas-primary w-full py-3 justify-center mt-3 text-xs font-black cursor-pointer">
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white animate-spin" />
                  Creating account...
                </span>
              ) : (
                <span className="flex items-center gap-2">Create Account <ArrowRight size={15} /></span>
              )}
            </button>
          </form>

          {/* Social Sign Up */}
          <div className="grid grid-cols-2 gap-3 my-6">
            <button
              type="button"
              onClick={() => signInWithOAuth('google')}
              className="btn-saas-secondary py-2.5 text-xs font-black cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path fill="#EA4335" d="M12 5.04c1.94 0 3.51.68 4.75 1.83l3.48-3.48C18.21 1.39 15.38 0 12 0 7.35 0 3.37 2.67 1.39 6.57l4.08 3.16C6.44 7.08 8.97 5.04 12 5.04z" />
                <path fill="#4285F4" d="M23.49 12.27c0-.83-.07-1.63-.2-2.39H12v4.51h6.47c-.28 1.48-1.13 2.73-2.4 3.58l3.86 3c2.26-2.09 3.56-5.17 3.56-8.7z" />
                <path fill="#FBBC05" d="M5.47 14.54c-.24-.71-.38-1.47-.38-2.27s.14-1.56.38-2.27L1.39 6.84C.5 8.39 0 10.14 0 12s.5 3.61 1.39 5.16l4.08-3.62z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.47 1.15-4.07 1.15-3.03 0-5.56-2.04-6.47-4.8l-4.1 3.17C3.37 21.33 7.35 24 12 24z" />
              </svg>
              Google
            </button>
            <button
              type="button"
              onClick={() => signInWithOAuth('github')}
              className="btn-saas-secondary py-2.5 text-xs font-black cursor-pointer"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
              </svg>
              GitHub
            </button>
          </div>

          <p className="text-center text-xs font-medium text-muted mt-6">
            Already have an account?{' '}
            <Link href="/login">
              <span className="font-bold underline" style={{ color: 'var(--color-primary)' }}>Sign in</span>
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
