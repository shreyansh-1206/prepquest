'use client';

import React from 'react';
import Link from 'next/link';
import { Target, ArrowRight, Shield, FileText, Upload, Sparkles, ChevronRight, Zap, Check } from 'lucide-react';

const features = [
  {
    icon: Target,
    title: 'Combinatorial Practice Bank',
    description: 'Targeted question library searchable by Domain, Topic, Difficulty, and Company requirements.',
  },
  {
    icon: Upload,
    title: 'AI Document Ingestion',
    description: 'Ingest syllabus documents and question papers with automated MCQ and metadata extraction.',
  },
  {
    icon: FileText,
    title: 'Institutional Test Builder',
    description: 'Configure assessments with negative marking, question shuffling, and auto-submit timer rules.',
  },
  {
    icon: Shield,
    title: 'Proctored Assessment Execution',
    description: 'Conduct live assessments with window focus violation detection and anti-cheat tracking.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col relative bg-saas-mesh overflow-hidden" style={{ background: 'var(--color-bg)' }}>
      {/* Nexsas Floating Pill Navbar */}
      <div className="pt-6 px-4 md:px-8 max-w-6xl mx-auto w-full sticky top-0 z-50">
        <nav className="glass-pill-header flex items-center justify-between px-6 h-14 w-full shadow-lg">
          <div className="flex items-center gap-3">
            <div
              className="w-7 h-7 flex items-center justify-center text-white font-bold text-xs shadow-sm"
              style={{
                background: 'var(--color-primary)',
                borderRadius: 'var(--radius-pill)',
              }}
            >
              P
            </div>
            <span className="text-sm font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>PrepQuest</span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
            <Link href="#features" className="hover:text-[var(--color-text-primary)] transition-colors">Features</Link>
            <Link href="#solutions" className="hover:text-[var(--color-text-primary)] transition-colors">Institutional AI</Link>
            <Link href="#about" className="hover:text-[var(--color-text-primary)] transition-colors">Security</Link>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <button className="btn-ghost py-1.5 px-4 text-xs font-semibold">Log in</button>
            </Link>
            <Link href="/signup">
              <button className="btn-accent-volt py-1.5 px-4 text-xs">
                <span>Try for free</span>
                <ChevronRight size={13} />
              </button>
            </Link>
          </div>
        </nav>
      </div>

      {/* Hero Section */}
      <section className="max-w-5xl mx-auto px-6 pt-16 pb-20 text-center flex-1 flex flex-col justify-center items-center relative z-10">
        {/* Monospace Pill Badge */}
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 mb-8 border shadow-sm"
          style={{
            background: 'var(--color-surface)',
            borderRadius: 'var(--radius-pill)',
            borderColor: 'var(--color-border)',
          }}
        >
          <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--color-accent-lime)' }} />
          <span className="text-xs font-semibold mono-chip" style={{ color: 'var(--color-text-secondary)' }}>
            AI-Powered Assessment SaaS Platform
          </span>
        </div>

        {/* Nexsas Style Headline with Serif Italic Accent */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold mb-6 leading-[1.15] max-w-4xl tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
          Supercharge your <span className="serif-italic font-normal underline decoration-1 underline-offset-8" style={{ color: 'var(--color-primary)' }}>assessment workflow</span> with PrepQuest
        </h1>

        <p className="text-sm sm:text-base md:text-lg mb-10 max-w-2xl leading-relaxed font-medium" style={{ color: 'var(--color-text-secondary)' }}>
          An all-in-one institutional AI SaaS platform for paper ingestion, proctored test execution, and live analytics built for educators and students.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-4 mb-16">
          <Link href="/signup">
            <button className="btn-saas-primary px-7 py-3 text-xs font-bold gap-2">
              <span>Start Free Assessment</span>
              <ArrowRight size={14} />
            </button>
          </Link>
          <Link href="/login">
            <button className="btn-saas-secondary px-7 py-3 text-xs font-bold">
              Sign In to Console
            </button>
          </Link>
        </div>

        {/* Floating Pill Stat Badges (Inspired directly by Nexsas visual references) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full max-w-4xl">
          {[
            { metric: '300%', label: 'Evaluation Speedup', icon: '⚡' },
            { metric: '100+', label: 'Paper Ingestions', icon: '📄' },
            { metric: '99.9%', label: 'Proctoring Accuracy', icon: '🛡️' },
            { metric: '5K+', label: 'Active Students', icon: '👥' },
          ].map((pill, idx) => (
            <div
              key={idx}
              className="glass-pill-header p-3 flex items-center justify-center gap-3 transition-transform hover:-translate-y-1"
              style={{ borderRadius: 'var(--radius-pill)', background: 'var(--color-surface)' }}
            >
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm shadow-sm" style={{ background: 'var(--color-surface-secondary)' }}>
                {pill.icon}
              </div>
              <div className="text-left">
                <div className="text-sm font-extrabold mono-chip" style={{ color: 'var(--color-text-primary)' }}>{pill.metric}</div>
                <div className="text-[10px] font-medium leading-tight" style={{ color: 'var(--color-text-muted)' }}>{pill.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 px-6 relative z-10" style={{ background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)' }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs font-bold uppercase tracking-widest mono-chip px-3 py-1 rounded-full" style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)' }}>
              Core Capabilities
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-3 mb-3" style={{ color: 'var(--color-text-primary)' }}>
              Engineered for <span className="serif-italic font-normal">Institutional Precision</span>
            </h2>
            <p className="text-xs sm:text-sm max-w-lg mx-auto" style={{ color: 'var(--color-text-muted)' }}>
              High-utility tools built to minimize educator effort while delivering deep student evaluation insights.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="saas-card-interactive p-6 flex items-start gap-4"
                >
                  <div
                    className="w-10 h-10 flex items-center justify-center flex-shrink-0 shadow-sm"
                    style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-pill)', border: '1px solid var(--color-border)' }}
                  >
                    <Icon size={18} style={{ color: 'var(--color-primary)' }} />
                  </div>
                  <div>
                    <h3 className="text-base font-bold mb-1.5" style={{ color: 'var(--color-text-primary)' }}>{feature.title}</h3>
                    <p className="text-xs leading-relaxed font-medium" style={{ color: 'var(--color-text-secondary)' }}>{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 border-t" style={{ background: 'var(--color-bg)', borderColor: 'var(--color-border)' }}>
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: 'var(--color-primary)' }}>P</div>
            <span className="font-bold text-xs" style={{ color: 'var(--color-text-primary)' }}>PrepQuest SaaS</span>
          </div>
          <p className="text-xs font-medium mono-chip" style={{ color: 'var(--color-text-muted)' }}>© 2026 PrepQuest Platform. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
