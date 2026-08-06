'use client';

import React from 'react';
import Link from 'next/link';
import { Target, ArrowRight, Shield, FileText, Upload, ChevronRight } from 'lucide-react';

const features = [
  {
    icon: Target,
    title: 'Combinatorial Practice Bank',
    description: 'Targeted question library searchable by Domain, Topic, Difficulty, and Company requirements.',
    badgeColor: 'var(--color-secondary)',
  },
  {
    icon: Upload,
    title: 'AI Document Ingestion',
    description: 'Ingest syllabus documents and question papers with automated MCQ and metadata extraction.',
    badgeColor: 'var(--color-coral)',
  },
  {
    icon: FileText,
    title: 'Institutional Test Builder',
    description: 'Configure assessments with negative marking, question shuffling, and auto-submit timer rules.',
    badgeColor: 'var(--color-yellow)',
  },
  {
    icon: Shield,
    title: 'Proctored Assessment Execution',
    description: 'Conduct live assessments with window focus violation detection and anti-cheat tracking.',
    badgeColor: 'var(--color-mint)',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden" style={{ background: 'var(--color-bg)' }}>
      {/* Neo-Brutalist Clay Floating Pill Navbar */}
      <div className="pt-6 px-4 md:px-8 max-w-6xl mx-auto w-full sticky top-0 z-50">
        <nav className="clay-card flex items-center justify-between px-6 h-16 w-full">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 flex items-center justify-center text-white font-black text-sm flex-shrink-0 shadow-[2px_2px_0px_#0F172A]"
              style={{
                background: 'var(--color-primary)',
                border: '2px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              P
            </div>
            <span className="text-base font-black tracking-tight" style={{ color: 'var(--color-text-primary)' }}>PrepQuest</span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-xs font-black" style={{ color: 'var(--color-text-primary)' }}>
            <Link href="#features" className="hover:text-[var(--color-primary)] transition-colors">Features</Link>
            <Link href="#solutions" className="hover:text-[var(--color-primary)] transition-colors">Institutional AI</Link>
            <Link href="#about" className="hover:text-[var(--color-primary)] transition-colors">Security</Link>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <button className="px-4 py-2 text-xs font-black hover:underline cursor-pointer" style={{ color: 'var(--color-text-primary)' }}>Log in</button>
            </Link>
            <Link href="/signup">
              <button className="clay-btn-yellow py-2 px-5 text-xs font-black">
                <span>Try for free</span>
                <ChevronRight size={13} />
              </button>
            </Link>
          </div>
        </nav>
      </div>

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-6 pt-16 pb-20 text-center flex-1 flex flex-col justify-center items-center relative z-10">
        {/* Mint Clay Pill Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 clay-badge clay-badge-mint">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-700 animate-pulse" />
          <span>AI-Powered Assessment SaaS Platform</span>
        </div>

        {/* PrepQuest Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black mb-6 leading-[1.15] max-w-4xl tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
          Supercharge your <span style={{ color: 'var(--color-primary)' }}>assessment workflow</span> with PrepQuest
        </h1>

        <p className="text-sm sm:text-base md:text-lg mb-10 max-w-2xl leading-relaxed font-bold" style={{ color: 'var(--color-text-secondary)' }}>
          An all-in-one institutional AI SaaS platform for paper ingestion, proctored test execution, and live analytics built for educators and students.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
          <Link href="/signup">
            <button className="clay-btn-primary px-7 py-3.5 text-xs font-black gap-2">
              <span>Start Free Assessment</span>
              <ArrowRight size={14} />
            </button>
          </Link>
          <Link href="/login">
            <button className="clay-btn-secondary px-7 py-3.5 text-xs font-black">
              Sign In to Console
            </button>
          </Link>
        </div>

        {/* Floating Pill Stat Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-4xl">
          {[
            { metric: '300%', label: 'Evaluation Speedup', icon: '⚡', bg: 'var(--color-mint)' },
            { metric: '100+', label: 'Paper Ingestions', icon: '📄', bg: 'var(--color-secondary)' },
            { metric: '99.9%', label: 'Proctoring Accuracy', icon: '🛡️', bg: 'var(--color-coral)' },
            { metric: '5K+', label: 'Active Students', icon: '👥', bg: 'var(--color-yellow)' },
          ].map((pill, idx) => (
            <div
              key={idx}
              className="clay-card p-3 flex items-center justify-start gap-3 transition-transform hover:-translate-y-1"
            >
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black shadow-[2px_2px_0px_#0F172A]" style={{ background: pill.bg, border: '2px solid var(--color-border)' }}>
                {pill.icon}
              </div>
              <div className="text-left">
                <div className="text-sm font-black mono-chip" style={{ color: 'var(--color-text-primary)' }}>{pill.metric}</div>
                <div className="text-[10px] font-bold" style={{ color: 'var(--color-text-muted)' }}>{pill.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 px-6 relative z-10" style={{ background: 'var(--color-surface)', borderTop: '2.5px solid var(--color-border)' }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="clay-badge clay-badge-coral mb-3">
              Core Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-black mt-2 mb-3" style={{ color: 'var(--color-text-primary)' }}>
              Engineered for Institutional Precision
            </h2>
            <p className="text-xs sm:text-sm font-bold max-w-lg mx-auto" style={{ color: 'var(--color-text-muted)' }}>
              High-utility tools built to minimize educator effort while delivering deep student evaluation insights.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="clay-card-interactive p-6 flex items-start gap-4"
                >
                  <div
                    className="w-12 h-12 flex items-center justify-center flex-shrink-0 shadow-[2px_2px_0px_#0F172A]"
                    style={{ background: feature.badgeColor, border: '2px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}
                  >
                    <Icon size={20} className="text-slate-900" />
                  </div>
                  <div>
                    <h3 className="text-base font-black mb-1.5" style={{ color: 'var(--color-text-primary)' }}>{feature.title}</h3>
                    <p className="text-xs font-bold leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8" style={{ background: 'var(--color-bg)', borderTop: '2.5px solid var(--color-border)' }}>
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-white text-xs font-black shadow-[2px_2px_0px_#0F172A]" style={{ background: 'var(--color-primary)', border: '2px solid var(--color-border)' }}>P</div>
            <span className="font-black text-xs" style={{ color: 'var(--color-text-primary)' }}>PrepQuest SaaS Platform</span>
          </div>
          <p className="text-xs font-bold mono-chip" style={{ color: 'var(--color-text-muted)' }}>© 2026 PrepQuest. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
