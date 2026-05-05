'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Zap,
  Target,
  Trophy,
  BookOpen,
  Users,
  ArrowRight,
  Star,
  Flame,
  TrendingUp,
  ChevronRight,
  Sparkles,
} from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.1, duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as [number, number, number, number] },
  }),
};

const features = [
  { icon: Target, title: 'Smart Practice', description: 'Company-specific papers from TCS, Amazon, Infosys & more with adaptive difficulty', color: '#8b5cf6' },
  { icon: Zap, title: 'Gamified Quizzes', description: 'Earn XP and coins with every correct answer. Build streaks and climb leaderboards', color: '#06b6d4' },
  { icon: TrendingUp, title: 'Analytics Dashboard', description: 'Track skill radar, readiness score, study time, and weak topic detection', color: '#10b981' },
  { icon: Trophy, title: 'Rewards Store', description: 'Redeem earned coins for premium mock tests, courses, and exclusive content', color: '#f59e0b' },
];

const stats = [
  { value: '50K+', label: 'Active Students' },
  { value: '2M+', label: 'Questions Solved' },
  { value: '200+', label: 'Company Papers' },
  { value: '95%', label: 'Success Rate' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--bg-deep)] overflow-hidden font-sans">
      {/* Background Pattern */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03]" 
        style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '32px 32px' }} />

      {/* Nav */}
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex items-center justify-between px-6 md:px-12 py-6 border-b-4 border-black bg-white"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black border-4 border-black shadow-[4px_4px_0px_var(--primary)] flex items-center justify-center text-[var(--primary)] font-bold text-xl">
            P
          </div>
          <span className="text-2xl font-display font-black text-black tracking-tighter uppercase">PrepQuest</span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="px-6 py-2.5 text-sm font-bold text-black border-2 border-black hover:bg-black hover:text-white transition-all shadow-[2px_2px_0px_#111111]"
          >
            LOG IN
          </Link>
          <Link
            href="/signup"
            className="px-6 py-2.5 text-sm font-bold bg-[var(--primary)] border-2 border-black text-black hover:shadow-[4px_4px_0px_#111111] transition-all"
          >
            GET STARTED
          </Link>
        </div>
      </motion.nav>

      {/* Hero */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 pt-20 md:pt-32 pb-24 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="inline-flex items-center gap-2 bg-black border-2 border-black text-[var(--primary)] font-bold font-mono px-4 py-2 mb-8 shadow-[4px_4px_0px_var(--secondary)]"
        >
          <Sparkles size={16} strokeWidth={3} />
          <span className="text-xs uppercase tracking-widest">TRUSTED BY 50,000+ STUDENTS</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl md:text-8xl font-black leading-[0.9] mb-8 text-black uppercase tracking-tighter"
        >
          Level Up Your<br />
          <span className="bg-black text-[var(--primary)] px-4 py-1 inline-block transform -rotate-1 shadow-[8px_8px_0px_var(--secondary)]">Recruitment Game</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-lg md:text-2xl text-black/70 max-w-3xl mx-auto mb-12 font-bold font-mono leading-relaxed bg-white/50 p-4 border-2 border-dashed border-black/20"
        >
          Practice company papers, take gamified quizzes, earn rewards, and track readiness — all in one brutalist platform designed to get you hired.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-6"
        >
          <Link
            href="/signup"
            className="group flex items-center gap-3 px-10 py-5 bg-black border-4 border-black text-[var(--primary)] font-black text-2xl hover:shadow-[8px_8px_0px_var(--secondary)] transition-all hover:-translate-y-1 active:translate-y-0"
          >
            START FREE PREP
            <ArrowRight size={24} strokeWidth={3} className="group-hover:translate-x-2 transition-transform" />
          </Link>
          <Link
            href="/dashboard"
            className="flex items-center gap-3 px-10 py-5 bg-white border-4 border-black text-black font-black text-2xl hover:shadow-[8px_8px_0px_#111111] transition-all hover:-translate-y-1"
          >
            VIEW DEMO
            <ChevronRight size={24} strokeWidth={3} />
          </Link>
        </motion.div>

        {/* Floating Stats */}
        <div className="mt-24 grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className="bg-white border-4 border-black p-6 text-center shadow-[6px_6px_0px_#111111] hover:bg-[var(--primary)] transition-colors group"
            >
              <div className="text-3xl md:text-4xl font-black text-black mb-1 group-hover:scale-110 transition-transform">{stat.value}</div>
              <div className="text-[10px] font-black uppercase tracking-widest text-black/60 font-mono">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-6xl mx-auto px-6 py-24">
        <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-6">
          <div className="max-w-2xl">
            <h2 className="text-4xl md:text-6xl font-black text-black uppercase leading-none mb-4">
              Everything to <span className="text-[var(--secondary)] underline decoration-black decoration-8 underline-offset-8">Ace</span> Your Recruitment
            </h2>
            <p className="text-lg font-bold font-mono text-black/60">
              From practice to placement, PrepQuest has every tool you need built into one state-of-the-art platform.
            </p>
          </div>
          <div className="bg-black text-[var(--primary)] px-6 py-3 border-4 border-black font-black uppercase tracking-widest text-sm shadow-[4px_4px_0px_var(--secondary)]">
            Explore Features →
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                whileHover={{ scale: 1.02 }}
                className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_#111111] hover:shadow-[12px_12px_0px_#111111] transition-all group"
              >
                <div
                  className="w-16 h-16 border-4 border-black flex items-center justify-center mb-6 shadow-[4px_4px_0px_#111111] group-hover:bg-[var(--primary)] transition-colors"
                  style={{ background: `${feature.color}20` }}
                >
                  <Icon size={32} strokeWidth={3} className="text-black" />
                </div>
                <h3 className="text-2xl font-black mb-3 uppercase tracking-tight text-black">{feature.title}</h3>
                <p className="text-black/70 font-bold font-mono text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Testimonial */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 py-24">
        <div className="bg-[var(--secondary)] border-8 border-black p-10 md:p-16 relative shadow-[16px_16px_0px_#111111]">
          <div className="absolute -top-10 -right-10 w-20 h-20 bg-[var(--primary)] border-4 border-black flex items-center justify-center text-4xl shadow-[4px_4px_0px_#111111]">
            "
          </div>
          <div className="flex gap-1 mb-8">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={24} strokeWidth={3} className="text-black fill-black" />
            ))}
          </div>
          <blockquote className="text-2xl md:text-4xl font-black text-black mb-10 leading-tight">
            &ldquo;PrepQuest helped me land my dream offer at Amazon. The gamified approach kept me motivated throughout my 3-month prep journey.&rdquo;
          </blockquote>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 border-4 border-black bg-white flex items-center justify-center text-4xl shadow-[4px_4px_0px_#111111]">
              👩‍💻
            </div>
            <div>
              <p className="font-black text-xl text-black uppercase tracking-tight">Priya Sharma</p>
              <p className="text-sm font-bold font-mono text-black/60 uppercase">SDE at Amazon • Batch 2025</p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 py-32 text-center">
        <h2 className="text-5xl md:text-8xl font-black text-black uppercase mb-8 leading-none">
          Ready to <br /><span className="bg-black text-[var(--primary)] px-6 py-2 shadow-[12px_12px_0px_var(--secondary)]">Start Winning?</span>
        </h2>
        <p className="text-xl font-bold font-mono text-black/60 mb-12">
          Join 50,000+ students already preparing smarter with PrepQuest.
        </p>
        <Link
          href="/signup"
          className="inline-flex items-center gap-3 px-12 py-6 bg-black border-4 border-black text-[var(--primary)] font-black text-3xl hover:shadow-[12px_12px_0px_var(--secondary)] transition-all hover:-translate-y-1"
        >
          CREATE ACCOUNT
          <ArrowRight size={28} strokeWidth={4} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t-8 border-black bg-white px-6 py-12">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-black border-2 border-black flex items-center justify-center text-[var(--primary)] font-bold text-sm">
              P
            </div>
            <span className="text-xl font-black text-black uppercase tracking-tighter">PrepQuest</span>
          </div>
          <p className="text-xs font-black font-mono text-black/40 uppercase">© 2026 PrepQuest · Built for the ambitious</p>
          <div className="flex items-center gap-6">
            {['Privacy', 'Terms', 'Contact'].map(item => (
              <span key={item} className="text-xs font-black uppercase tracking-widest text-black hover:bg-[var(--primary)] px-2 py-1 border-2 border-transparent hover:border-black transition-all cursor-pointer">
                {item}
              </span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
