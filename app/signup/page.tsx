'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, User, ArrowRight, Check, AlertCircle } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';

export default function SignupPage() {
  const router = useRouter();
  const { signUp, signInWithOAuth } = useUser();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = password.length === 0 ? 0 : password.length < 6 ? 1 : password.length < 10 ? 2 : /[A-Z]/.test(password) && /[0-9]/.test(password) ? 4 : 3;
  const strengthLabels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
  const strengthColors = ['', 'bg-[#ff6b6b]', 'bg-[#ffda4d]', 'bg-[#b68cf2]', 'bg-[#d1ff4d]'];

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
    <div className="min-h-screen flex bg-[var(--bg-deep)] relative overflow-hidden">
      {/* Left panel - decorative brutalist blocks */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-black p-12 relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(#d1ff4d 1px, transparent 1px)', backgroundSize: '24px 24px' }} />
        
        {/* Decorative blocks */}
        <div className="absolute top-20 right-20 w-32 h-32 bg-[var(--primary)] border-4 border-black shadow-[8px_8px_0px_var(--secondary)]" />
        <div className="absolute bottom-32 left-16 w-20 h-20 bg-[var(--secondary)] border-4 border-black shadow-[6px_6px_0px_#ffffff]" />
        <div className="absolute top-1/2 right-8 w-12 h-48 bg-white/10 border-2 border-white/20" />

        <div className="relative z-10">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="w-12 h-12 bg-[var(--primary)] border-4 border-black shadow-[4px_4px_0px_#ffffff] flex items-center justify-center text-black font-bold text-xl">P</div>
            <span className="text-2xl font-display font-bold text-white">PrepQuest</span>
          </Link>
        </div>

        <div className="relative z-10 space-y-6">
          <h2 className="text-5xl font-display font-bold text-white leading-tight uppercase tracking-tighter">
            Join the elite<br />
            <span className="text-[var(--primary)] bg-white/10 px-2 transform -rotate-1 inline-block">prep arena.</span>
          </h2>
          <p className="text-white font-mono font-bold text-lg uppercase tracking-widest bg-[var(--secondary)] px-3 py-1 inline-block text-black shadow-[4px_4px_0px_#ffffff]">Gamified. Social. AI-Powered.</p>
          
          <div className="grid grid-cols-3 gap-4 pt-4">
            {[
              { label: '10k+', sub: 'Active Students' },
              { label: '500+', sub: 'Daily Battles' },
              { label: '92%', sub: 'Hire Rate' },
            ].map((stat, i) => (
              <div key={i} className="bg-black border-2 border-white p-4 shadow-[4px_4px_0px_var(--primary)]">
                <div className="text-3xl font-display font-bold text-[var(--primary)]">{stat.label}</div>
                <div className="text-[10px] font-black uppercase tracking-widest font-mono text-white mt-1">{stat.sub}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-white font-mono font-bold text-[10px] uppercase tracking-widest opacity-40">© 2026 PrepQuest · All rights reserved</p>
        </div>
      </div>

      {/* Right panel - signup form */}
      <div className="flex-1 flex items-center justify-center p-6 md:p-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-md"
        >
          {/* Mobile logo */}
          <div className="lg:hidden text-center mb-8">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="w-10 h-10 bg-black border-4 border-black shadow-[4px_4px_0px_var(--primary)] flex items-center justify-center text-[var(--primary)] font-bold text-lg">P</div>
              <span className="text-2xl font-display font-bold text-black">PrepQuest</span>
            </Link>
          </div>

          <div className="mb-8">
            <h2 className="text-4xl font-display font-bold text-black uppercase tracking-tighter">Get Started</h2>
            <p className="font-bold font-mono text-black/60 mt-2">Create your free account in seconds</p>
          </div>

          <div className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_#111111]">
            <form onSubmit={handleSignup} className="space-y-5">
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-3 bg-[#ff6b6b] border-2 border-black shadow-[2px_2px_0px_#111111] text-black text-xs font-bold flex items-center gap-2"
                >
                  <AlertCircle size={16} strokeWidth={3} />
                  {error}
                </motion.div>
              )}

              <div>
                <label className="block text-xs font-bold text-black/60 mb-2 uppercase tracking-widest font-mono">Full Name</label>
                <div className="relative">
                  <User size={18} strokeWidth={3} className="absolute left-4 top-1/2 -translate-y-1/2 text-black/40" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full bg-white border-2 border-black rounded-none pl-12 pr-4 py-3 text-sm font-bold text-black placeholder:text-black/30 outline-none focus:shadow-[4px_4px_0px_#111111] transition-all"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-black/60 mb-2 uppercase tracking-widest font-mono">Email Address</label>
                <div className="relative">
                  <Mail size={18} strokeWidth={3} className="absolute left-4 top-1/2 -translate-y-1/2 text-black/40" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-white border-2 border-black rounded-none pl-12 pr-4 py-3 text-sm font-bold text-black placeholder:text-black/30 outline-none focus:shadow-[4px_4px_0px_#111111] transition-all"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-black/60 mb-2 uppercase tracking-widest font-mono">Password</label>
                <div className="relative">
                  <Lock size={18} strokeWidth={3} className="absolute left-4 top-1/2 -translate-y-1/2 text-black/40" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-white border-2 border-black rounded-none pl-12 pr-14 py-3 text-sm font-bold text-black placeholder:text-black/30 outline-none focus:shadow-[4px_4px_0px_#111111] transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-black/40 hover:text-black transition-colors"
                  >
                    {showPass ? <EyeOff size={18} strokeWidth={3} /> : <Eye size={18} strokeWidth={3} />}
                  </button>
                </div>
                {password.length > 0 && (
                  <div className="mt-2">
                    <div className="flex gap-1 mb-1">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className={`h-1.5 flex-1 border border-black transition-colors duration-300 ${i <= strength ? strengthColors[strength] : 'bg-black/5'}`} />
                      ))}
                    </div>
                    <span className={`text-[9px] font-bold font-mono uppercase tracking-wider ${strength <= 1 ? 'text-[#ff6b6b]' : strength === 2 ? 'text-[#ffda4d]' : strength === 3 ? 'text-[#b68cf2]' : 'text-black'}`}>
                      Password Strength: {strengthLabels[strength]}
                    </span>
                  </div>
                )}
              </div>

              <label className="flex items-start gap-2.5 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={agreed}
                  onChange={() => setAgreed(!agreed)}
                  className="w-4 h-4 rounded-none border-2 border-black accent-black mt-0.5" 
                />
                <span className="text-[10px] font-bold font-mono text-black/60 leading-tight">
                  I AGREE TO THE <span className="text-black underline">TERMS OF SERVICE</span> AND <span className="text-black underline">PRIVACY POLICY</span>
                </span>
              </label>

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="w-full py-4 bg-black border-2 border-black rounded-none text-[var(--primary)] font-display font-bold text-lg flex items-center justify-center gap-2 hover:shadow-[4px_4px_0px_#111111] transition-all disabled:opacity-60 shadow-[4px_4px_0px_var(--primary)]"
              >
                {loading ? (
                  <div className="w-6 h-6 border-4 border-white/30 border-t-[var(--primary)] rounded-full animate-spin" />
                ) : (
                  <>Create Account <ArrowRight size={20} strokeWidth={3} /></>
                )}
              </motion.button>
            </form>

            <div className="flex items-center gap-4 my-6">
              <div className="flex-1 h-0.5 bg-black/10" />
              <span className="text-xs font-bold font-mono text-black/40 uppercase tracking-widest">or sign up with</span>
              <div className="flex-1 h-0.5 bg-black/10" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button 
                onClick={() => signInWithOAuth('google')}
                className="flex items-center justify-center gap-2 py-3 bg-white border-2 border-black rounded-none text-sm font-bold text-black hover:bg-[var(--primary)] transition-all group shadow-[2px_2px_0px_#111111] hover:shadow-[4px_4px_0px_#111111]"
              >
                <svg className="w-4 h-4 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M12 5.04c1.94 0 3.51.68 4.75 1.83l3.48-3.48C18.21 1.39 15.38 0 12 0 7.35 0 3.37 2.67 1.39 6.57l4.08 3.16C6.44 7.08 8.97 5.04 12 5.04z" />
                  <path fill="#4285F4" d="M23.49 12.27c0-.83-.07-1.63-.2-2.39H12v4.51h6.47c-.28 1.48-1.13 2.73-2.4 3.58l3.86 3c2.26-2.09 3.56-5.17 3.56-8.7z" />
                  <path fill="#FBBC05" d="M5.47 14.54c-.24-.71-.38-1.47-.38-2.27s.14-1.56.38-2.27L1.39 6.84C.5 8.39 0 10.14 0 12s.5 3.61 1.39 5.16l4.08-3.62z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.47 1.15-4.07 1.15-3.03 0-5.56-2.04-6.47-4.8l-4.1 3.17C3.37 21.33 7.35 24 12 24z" />
                </svg>
                Google
              </button>
              <button 
                onClick={() => signInWithOAuth('github')}
                className="flex items-center justify-center gap-2 py-3 bg-white border-2 border-black rounded-none text-sm font-bold text-black hover:bg-black hover:text-white transition-all group shadow-[2px_2px_0px_#111111] hover:shadow-[4px_4px_0px_#ffffff]"
              >
                <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
                GitHub
              </button>
            </div>
          </div>

          <p className="text-center text-sm font-bold font-mono text-black/60 mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-black font-bold underline underline-offset-4 hover:text-black/60 transition-colors">
              Log in free →
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
