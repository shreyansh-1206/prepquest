'use client';

import React from 'react';
import Link from 'next/link';
import { Target, ArrowRight, Shield, FileText, Upload, ChevronRight } from 'lucide-react';

const features = [
  {
    icon: Target,
    title: 'Combinatorial Practice Bank',
    description: 'Targeted question library searchable by Domain, Topic, Difficulty, and Company requirements.',
    accent: 'var(--color-primary)',
  },
  {
    icon: Upload,
    title: 'AI Document Ingestion',
    description: 'Ingest syllabus documents and question papers with automated MCQ and metadata extraction.',
    accent: 'var(--color-secondary)',
  },
  {
    icon: FileText,
    title: 'Institutional Test Builder',
    description: 'Configure assessments with negative marking, question shuffling, and auto-submit timer rules.',
    accent: 'var(--color-ink)',
  },
  {
    icon: Shield,
    title: 'Proctored Assessment Execution',
    description: 'Conduct live assessments with window focus violation detection and anti-cheat tracking.',
    accent: 'var(--color-primary)',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col relative" style={{ background: 'var(--color-bg)' }}>
      {/* Focus Editorial Top Navbar */}
      <div className="w-full border-b-2 border-[var(--color-border)] sticky top-0 z-50 bg-white">
        <nav className="max-w-6xl mx-auto flex items-center justify-between px-6 h-16 w-full">
          <div className="flex items-center gap-3">
            <div
              className="w-8 h-8 flex items-center justify-center text-white font-black text-sm flex-shrink-0"
              style={{
                background: 'var(--color-primary)',
              }}
            >
              P
            </div>
            <span className="text-base font-black tracking-tight" style={{ color: 'var(--color-text-primary)' }}>PrepQuest</span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-xs font-mono font-bold uppercase tracking-wider" style={{ color: 'var(--color-text-primary)' }}>
            <Link href="#features" className="hover:text-[var(--color-primary)] transition-colors">Features</Link>
            <Link href="#solutions" className="hover:text-[var(--color-primary)] transition-colors">Institutional AI</Link>
            <Link href="#about" className="hover:text-[var(--color-primary)] transition-colors">Security</Link>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <button className="px-4 py-2 text-xs font-bold uppercase tracking-wider hover:underline cursor-pointer" style={{ color: 'var(--color-text-primary)' }}>Log in</button>
            </Link>
            <Link href="/signup">
              <button className="btn-accent-volt py-2 px-4 text-xs font-black">
                <span>Try for free</span>
                <ChevronRight size={13} />
              </button>
            </Link>
          </div>
        </nav>
      </div>

      {/* Hero Red Banner Section */}
      <section className="w-full bg-[var(--color-primary)] border-b-2 border-[var(--color-border)] text-white py-16 md:py-20 px-6 text-center flex flex-col items-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 mb-6 bg-black text-white font-mono text-[10px] uppercase tracking-widest font-bold border border-white">
          <span className="w-2 h-2 rounded-full bg-[var(--color-secondary)]" />
          <span>AI-Powered Assessment SaaS Platform</span>
        </div>

        <h1 className="text-4xl sm:text-5xl md:text-6xl font-black mb-6 leading-[1.1] max-w-4xl tracking-tight text-white">
          Supercharge your <span style={{ color: 'var(--color-secondary)' }}>assessment workflow</span> with PrepQuest
        </h1>

        <p className="text-sm sm:text-base md:text-lg mb-10 max-w-2xl leading-relaxed font-medium text-white/90">
          An all-in-one institutional AI SaaS platform for paper ingestion, proctored test execution, and live analytics built for educators and students.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/signup">
            <button className="btn-saas-secondary px-7 py-3 text-xs font-black gap-2">
              <span>Start Free Assessment</span>
              <ArrowRight size={14} />
            </button>
          </Link>
          <Link href="/login">
            <button className="px-7 py-3 text-xs font-black bg-black text-white border-2 border-white uppercase tracking-wider hover:bg-neutral-900">
              Sign In to Console
            </button>
          </Link>
        </div>
      </section>

      {/* Stats Bar Section */}
      <section className="max-w-5xl mx-auto px-6 py-12 w-full">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 w-full">
          {[
            { metric: '300%', label: 'Evaluation Speedup', icon: '⚡', accent: 'var(--color-primary)' },
            { metric: '100+', label: 'Paper Ingestions', icon: '📄', accent: 'var(--color-secondary)' },
            { metric: '99.9%', label: 'Proctoring Accuracy', icon: '🛡️', accent: 'var(--color-ink)' },
            { metric: '5K+', label: 'Active Students', icon: '👥', accent: 'var(--color-primary)' },
          ].map((pill, idx) => (
            <div
              key={idx}
              className="saas-card p-4 flex items-center justify-start gap-3"
            >
              <div className="w-8 h-8 flex items-center justify-center text-sm font-black border border-[var(--color-border)]" style={{ background: pill.accent, color: pill.accent === 'var(--color-secondary)' ? '#111111' : '#FFFFFF' }}>
                {pill.icon}
              </div>
              <div className="text-left">
                <div className="text-base font-black font-mono" style={{ color: 'var(--color-text-primary)' }}>{pill.metric}</div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-muted">{pill.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 px-6 border-t-2 border-[var(--color-border)]" style={{ background: 'var(--color-surface)' }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <span className="badge badge-coral mb-3">
              Core Capabilities
            </span>
            <h2 className="text-2xl sm:text-4xl font-black mt-2 mb-3" style={{ color: 'var(--color-text-primary)' }}>
              Engineered for Institutional Precision
            </h2>
            <p className="text-xs sm:text-sm font-medium max-w-lg mx-auto text-muted">
              High-utility tools built to minimize educator effort while delivering deep student evaluation insights.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="saas-card p-6 flex items-start gap-4"
                >
                  <div
                    className="w-10 h-10 flex items-center justify-center flex-shrink-0 border-2 border-[var(--color-border)] text-white"
                    style={{ background: feature.accent }}
                  >
                    <Icon size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-black mb-1.5" style={{ color: 'var(--color-text-primary)' }}>{feature.title}</h3>
                    <p className="text-xs font-medium leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 border-t-2 border-[var(--color-border)]" style={{ background: 'var(--color-surface-dark)' }}>
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 flex items-center justify-center text-white text-xs font-black bg-[var(--color-primary)]">P</div>
            <span className="font-bold text-xs text-white">PrepQuest SaaS Platform</span>
          </div>
          <p className="text-xs font-mono text-white/50">© 2026 PrepQuest. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
