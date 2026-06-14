'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Zap, Target, Trophy, BookOpen, TrendingUp, ArrowRight,
  Star, Flame, Sparkles, CheckCircle, Users, Brain,
} from 'lucide-react';

const features = [
  {
    icon: Target,
    title: 'Smart Practice',
    description: 'Company-specific question banks from TCS, Amazon, Infosys & more with adaptive difficulty.',
    color: '#6D5DFC',
  },
  {
    icon: Zap,
    title: 'Gamified Quizzes',
    description: 'Earn XP and coins with every correct answer. Build streaks and climb leaderboards.',
    color: '#F59E0B',
  },
  {
    icon: TrendingUp,
    title: 'Progress Analytics',
    description: 'Track skill radar, readiness score, study time, and get weak topic insights.',
    color: '#22C55E',
  },
  {
    icon: Trophy,
    title: 'Rewards System',
    description: 'Redeem earned coins for premium content, mock tests, and exclusive courses.',
    color: '#3B82F6',
  },
];

const stats = [
  { value: '10K+', label: 'Active Students' },
  { value: '500+', label: 'Practice Questions' },
  { value: '15+', label: 'Companies Covered' },
  { value: '92%', label: 'Placement Rate' },
];

const testimonials = [
  { name: 'Priya S.', role: 'TCS Placement', text: 'PrepQuest helped me score 96% on verbal. The gamification kept me motivated!', avatar: '👩‍💻' },
  { name: 'Arjun K.', role: 'Amazon Hire', text: 'The company-specific practice is amazing. Got exactly what I needed for the assessment.', avatar: '👨‍💼' },
  { name: 'Neha M.', role: 'Infosys', text: 'The AI coach recommendations were spot on. Went from 60% to 90% accuracy in 2 weeks!', avatar: '👩‍🎓' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>
      {/* Navbar */}
      <motion.nav
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-12 h-16"
        style={{
          background: 'rgba(255,255,255,0.9)',
          borderBottom: '1px solid var(--color-border)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 flex items-center justify-center text-white font-bold text-sm"
            style={{
              background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
              borderRadius: 'var(--radius-sm)',
              boxShadow: 'var(--shadow-primary)',
            }}
          >
            P
          </div>
          <span className="text-base font-bold" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>PrepQuest</span>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/login">
            <button className="btn-ghost py-2 px-4 text-sm">Log in</button>
          </Link>
          <Link href="/signup">
            <button className="btn-primary py-2 px-5 text-sm">Get started free</button>
          </Link>
        </div>
      </motion.nav>

      {/* Hero */}
      <section className="relative max-w-6xl mx-auto px-6 pt-20 pb-16 text-center overflow-hidden">
        {/* Dot pattern background */}
        <div className="absolute inset-0 bg-dots-pattern pointer-events-none" />

        {/* Glow orb */}
        <div
          className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[300px] pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse, rgba(109,93,252,0.12) 0%, transparent 70%)',
            filter: 'blur(40px)',
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative"
        >
          {/* Badge */}
          <div
            className="inline-flex items-center gap-2 px-4 py-2 mb-8"
            style={{
              background: 'var(--color-primary-subtle)',
              borderRadius: 'var(--radius-full)',
              border: '1px solid rgba(109,93,252,0.2)',
            }}
          >
            <Sparkles size={13} style={{ color: 'var(--color-primary)' }} />
            <span className="text-xs font-semibold" style={{ color: 'var(--color-primary)' }}>
              The Modern Verbal Ability Platform
            </span>
          </div>

          {/* Headline */}
          <h1
            className="text-4xl sm:text-5xl md:text-6xl font-bold mb-6 leading-tight"
            style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.04em', lineHeight: 1.1 }}
          >
            Master Verbal Ability <br />
            <span className="gradient-text">for Top Placements</span>
          </h1>

          <p
            className="text-base md:text-lg mb-10 max-w-2xl mx-auto leading-relaxed"
            style={{ color: 'var(--color-text-secondary)' }}
          >
            Practice company-specific verbal papers, take timed mock quizzes, earn XP, and track your progress — all in one gamified platform built for campus placement success.
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/signup">
              <button className="btn-primary px-8 py-3.5 text-base gap-2">
                Start Preparing Free <ArrowRight size={16} />
              </button>
            </Link>
            <Link href="/login">
              <button className="btn-ghost px-8 py-3.5 text-base">
                Sign in
              </button>
            </Link>
          </div>

          {/* Trust indicators */}
          <div className="flex flex-wrap items-center justify-center gap-6 mt-10">
            {['No credit card', 'Free forever tier', 'Instant access'].map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <CheckCircle size={14} style={{ color: 'var(--color-success)' }} />
                <span className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{item}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Hero Preview Card */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="relative mt-16 mx-auto max-w-3xl"
        >
          <div
            className="overflow-hidden"
            style={{
              background: 'var(--color-surface)',
              borderRadius: 'var(--radius-2xl)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-4)',
            }}
          >
            {/* Mock dashboard preview */}
            <div
              className="p-4 flex items-center gap-3"
              style={{ borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface-secondary)' }}
            >
              {['#EF4444', '#F59E0B', '#22C55E'].map((c, i) => (
                <div key={i} className="w-3 h-3 rounded-full" style={{ background: c }} />
              ))}
              <div
                className="flex-1 h-5 mx-4"
                style={{ background: 'var(--color-border)', borderRadius: 'var(--radius-full)' }}
              />
            </div>
            <div className="p-6 grid grid-cols-3 gap-4">
              {[
                { label: 'XP Earned', value: '2,450', color: 'var(--color-primary)', icon: Star },
                { label: 'Day Streak', value: '12', color: '#F59E0B', icon: Flame },
                { label: 'Accuracy', value: '87%', color: '#22C55E', icon: Target },
              ].map((stat, i) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={i}
                    className="p-4"
                    style={{
                      background: 'var(--color-surface-secondary)',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <Icon size={18} style={{ color: stat.color, marginBottom: '8px' }} />
                    <p className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>{stat.value}</p>
                    <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{stat.label}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6">
        <div
          className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6"
        >
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="text-center p-5"
              style={{
                background: 'var(--color-surface)',
                borderRadius: 'var(--radius-xl)',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-1)',
              }}
            >
              <p className="text-2xl md:text-3xl font-bold mb-1 gradient-text">{stat.value}</p>
              <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-2xl md:text-3xl font-bold mb-4" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              Everything you need to ace placements
            </h2>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
              One platform for practice, quizzes, analytics, and rewards.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-5">
            {features.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="p-6 group cursor-default transition-all duration-200"
                  style={{
                    background: 'var(--color-surface)',
                    borderRadius: 'var(--radius-xl)',
                    border: '1px solid var(--color-border)',
                    boxShadow: 'var(--shadow-2)',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.boxShadow = 'var(--shadow-3)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.borderColor = feature.color;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.boxShadow = 'var(--shadow-2)';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = 'var(--color-border)';
                  }}
                >
                  <div
                    className="w-11 h-11 flex items-center justify-center mb-4"
                    style={{ background: `${feature.color}12`, borderRadius: 'var(--radius-md)', border: `1px solid ${feature.color}25` }}
                  >
                    <Icon size={20} style={{ color: feature.color }} />
                  </div>
                  <h3 className="text-base font-semibold mb-2" style={{ color: 'var(--color-text-primary)' }}>{feature.title}</h3>
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{feature.description}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center text-2xl font-bold mb-12"
            style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}
          >
            Students already winning
          </motion.h2>
          <div className="grid md:grid-cols-3 gap-5">
            {testimonials.map((t, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="p-6"
                style={{
                  background: 'var(--color-surface)',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-2)',
                }}
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, j) => (
                    <Star key={j} size={13} style={{ color: '#F59E0B', fill: '#F59E0B' }} />
                  ))}
                </div>
                <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--color-text-secondary)' }}>"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div
                    className="w-9 h-9 flex items-center justify-center text-lg flex-shrink-0"
                    style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-full)' }}
                  >
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>{t.name}</p>
                    <p className="text-xs" style={{ color: 'var(--color-success)' }}>{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center relative overflow-hidden p-12"
          style={{
            background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent) 100%)',
            borderRadius: 'var(--radius-2xl)',
            boxShadow: 'var(--shadow-primary-lg)',
          }}
        >
          <div className="absolute inset-0 bg-dots-pattern opacity-10 pointer-events-none" />
          <div className="relative">
            <h2 className="text-2xl md:text-3xl font-bold text-white mb-4" style={{ letterSpacing: '-0.03em' }}>
              Ready to start winning?
            </h2>
            <p className="text-white/75 mb-8 text-sm">
              Join thousands of students preparing smarter for campus placements.
            </p>
            <Link href="/signup">
              <button
                className="inline-flex items-center gap-2 px-8 py-3.5 text-sm font-semibold"
                style={{
                  background: 'white',
                  color: 'var(--color-primary)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: '0 4px 16px rgba(0,0,0,0.2)',
                }}
              >
                Create Free Account <ArrowRight size={15} />
              </button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-10" style={{ borderTop: '1px solid var(--color-border)' }}>
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 flex items-center justify-center text-white text-xs font-bold"
              style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-xs)' }}
            >
              P
            </div>
            <span className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>PrepQuest</span>
          </div>
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>© 2026 PrepQuest · Built for ambitious students</p>
          <div className="flex items-center gap-6">
            {['Privacy', 'Terms', 'Contact'].map(item => (
              <span
                key={item}
                className="text-xs cursor-pointer transition-colors duration-150"
                style={{ color: 'var(--color-text-muted)' }}
                onMouseEnter={e => e.currentTarget.style.color = 'var(--color-text-primary)'}
                onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-muted)'}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
