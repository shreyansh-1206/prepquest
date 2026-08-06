'use client';

import React from 'react';
import Link from 'next/link';
import { Target, ArrowRight, Shield, FileText, Upload, Sparkles, ChevronRight, Check, Star, PlayCircle, BookOpen, Users, Award } from 'lucide-react';

const features = [
  {
    icon: Target,
    title: 'Combinatorial Practice Bank',
    description: 'Targeted question library searchable by Domain, Topic, Difficulty, and Target Company.',
    color: 'var(--color-secondary)',
  },
  {
    icon: Upload,
    title: 'AI Document Ingestion',
    description: 'Upload PDF & DOCX test papers to automatically extract MCQs, options, and rationale.',
    color: 'var(--color-coral)',
  },
  {
    icon: FileText,
    title: 'Institutional Test Builder',
    description: 'Build quizzes with negative marking, custom timers, shuffling, and auto-submit rules.',
    color: 'var(--color-yellow)',
  },
  {
    icon: Shield,
    title: 'Proctored Test Execution',
    description: 'Conduct real-time live assessments with automated window focus violation tracking.',
    color: 'var(--color-mint)',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col relative overflow-hidden" style={{ background: 'var(--color-bg)' }}>
      {/* Neo-Brutalist Floating Pill Navbar */}
      <div className="pt-6 px-4 md:px-8 max-w-6xl mx-auto w-full sticky top-0 z-50">
        <nav className="clay-card flex items-center justify-between px-6 h-16 w-full">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 flex items-center justify-center text-white font-black text-sm shadow-[2px_2px_0px_#0F172A]"
              style={{
                background: 'var(--color-primary)',
                border: '2px solid var(--color-border)',
                borderRadius: 'var(--radius-md)',
              }}
            >
              P
            </div>
            <span className="text-lg font-black tracking-tight" style={{ color: 'var(--color-text-primary)' }}>PrepQuest</span>
          </div>

          <div className="hidden md:flex items-center gap-8 text-xs font-extrabold" style={{ color: 'var(--color-text-primary)' }}>
            <Link href="#features" className="hover:text-[var(--color-primary)] transition-colors">Features</Link>
            <Link href="#solutions" className="hover:text-[var(--color-primary)] transition-colors">AI Ingestion</Link>
            <Link href="#proctoring" className="hover:text-[var(--color-primary)] transition-colors">Proctoring</Link>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login">
              <button className="px-4 py-2 text-xs font-black hover:underline cursor-pointer" style={{ color: 'var(--color-text-primary)' }}>Log In</button>
            </Link>
            <Link href="/signup">
              <button className="clay-btn-primary py-2 px-5 text-xs font-black">
                <span>Start Free</span>
                <ChevronRight size={14} />
              </button>
            </Link>
          </div>
        </nav>
      </div>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 pt-12 pb-16 flex-1 flex flex-col lg:flex-row items-center justify-between gap-12 relative z-10">
        {/* Left Column: Headline & Action */}
        <div className="flex-1 text-left">
          {/* Mint Pill Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 mb-6 clay-badge clay-badge-mint">
            <span className="w-2 h-2 rounded-full bg-emerald-700 animate-pulse" />
            <span>New: AI-Powered Assessment Platform</span>
          </div>

          {/* Super Bold Playful Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black mb-6 leading-[1.1] tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            Master Assessments,<br />
            <span style={{ color: 'var(--color-primary)' }}>Anytime,</span><br />
            Anywhere!
          </h1>

          <p className="text-sm sm:text-base mb-8 max-w-lg leading-relaxed font-bold" style={{ color: 'var(--color-text-secondary)' }}>
            Join educators and students nationwide. Ingest paper documents, execute proctored live tests, and analyze performance with zero effort.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-4 mb-10">
            <Link href="/signup">
              <button className="clay-btn-primary px-7 py-3.5 text-xs font-black">
                <span>Start Learning Free</span>
                <ArrowRight size={16} />
              </button>
            </Link>
            <Link href="/practice">
              <button className="clay-btn-secondary px-7 py-3.5 text-xs font-black">
                Browse Practice Bank
              </button>
            </Link>
          </div>

          {/* Stats Bar */}
          <div className="flex items-center gap-8 pt-4 border-t-2" style={{ borderColor: 'var(--color-border)' }}>
            <div>
              <div className="text-2xl font-black mono-chip" style={{ color: 'var(--color-text-primary)' }}>10K+</div>
              <div className="text-xs font-bold" style={{ color: 'var(--color-text-muted)' }}>Questions</div>
            </div>
            <div>
              <div className="text-2xl font-black mono-chip" style={{ color: 'var(--color-text-primary)' }}>5K+</div>
              <div className="text-xs font-bold" style={{ color: 'var(--color-text-muted)' }}>Students</div>
            </div>
            <div>
              <div className="text-2xl font-black mono-chip" style={{ color: 'var(--color-text-primary)' }}>99.9%</div>
              <div className="text-xs font-bold" style={{ color: 'var(--color-text-muted)' }}>Accuracy</div>
            </div>
          </div>
        </div>

        {/* Right Column: Hero Visual Card (Directly inspired by LearnHub Reference) */}
        <div className="flex-1 w-full max-w-md relative">
          {/* Main Card */}
          <div className="clay-card p-6 bg-white dark:bg-slate-800 space-y-5 relative">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 flex items-center justify-center text-white" style={{ background: 'var(--color-secondary)', border: '2px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
                <BookOpen size={22} className="text-slate-900" />
              </div>
              <div>
                <h3 className="text-base font-black" style={{ color: 'var(--color-text-primary)' }}>Verbal & Quantitative Aptitude</h3>
                <p className="text-xs font-bold" style={{ color: 'var(--color-text-muted)' }}>24 Modules · Placement Ready</p>
              </div>
            </div>

            {/* Progress Section */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-extrabold">
                <span style={{ color: 'var(--color-text-muted)' }}>Progress</span>
                <span className="mono-chip" style={{ color: 'var(--color-primary)' }}>78%</span>
              </div>
              <div className="h-4 progress-track">
                <div className="progress-bar-fill" style={{ width: '78%' }} />
              </div>
            </div>

            {/* Active Quiz Button */}
            <Link href="/quiz">
              <button className="w-full clay-btn-primary py-3 text-xs font-black">
                Continue Practice Session →
              </button>
            </Link>

            {/* Floating Decorative Badges */}
            <div className="absolute -top-4 -right-4 clay-badge clay-badge-coral p-3 shadow-[4px_4px_0px_#0F172A] rounded-2xl">
              <Target size={20} className="text-slate-900" />
            </div>

            <div className="absolute -bottom-4 -left-4 clay-badge clay-badge-yellow p-3 shadow-[4px_4px_0px_#0F172A] rounded-2xl">
              <Star size={20} className="text-slate-900 fill-yellow-400" />
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-6 relative z-10" style={{ background: 'var(--color-surface)', borderTop: '2.5px solid var(--color-border)' }}>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <span className="clay-badge clay-badge-coral mb-3">
              Why Choose PrepQuest
            </span>
            <h2 className="text-3xl sm:text-4xl font-black mt-2 mb-3" style={{ color: 'var(--color-text-primary)' }}>
              Everything You Need To Succeed
            </h2>
            <p className="text-xs sm:text-sm font-bold max-w-lg mx-auto" style={{ color: 'var(--color-text-muted)' }}>
              High-utility tools built to minimize educator effort while delivering deep student evaluation insights.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="clay-card-interactive p-6 flex flex-col justify-between">
                  <div>
                    <div
                      className="w-12 h-12 flex items-center justify-center mb-4 shadow-[2px_2px_0px_#0F172A]"
                      style={{ background: feature.color, border: '2px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}
                    >
                      <Icon size={22} className="text-slate-900" />
                    </div>
                    <h3 className="text-base font-black mb-2" style={{ color: 'var(--color-text-primary)' }}>{feature.title}</h3>
                    <p className="text-xs font-bold leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Bottom Banner (Inspired directly by LearnHub 3rd screenshot) */}
      <section className="py-20 px-6 relative z-10" style={{ background: 'var(--color-secondary)', borderTop: '2.5px solid var(--color-border)' }}>
        <div className="max-w-4xl mx-auto text-center clay-card p-10 bg-white dark:bg-slate-900">
          <h2 className="text-3xl sm:text-4xl font-black mb-4" style={{ color: 'var(--color-text-primary)' }}>
            Ready to Start Learning?
          </h2>
          <p className="text-sm font-bold mb-8 max-w-xl mx-auto" style={{ color: 'var(--color-text-secondary)' }}>
            Join students nationwide and supercharge your placement readiness today!
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link href="/signup">
              <button className="clay-btn-primary px-8 py-3.5 text-xs font-black">
                Start Free Trial →
              </button>
            </Link>
            <Link href="/login">
              <button className="clay-btn-secondary px-8 py-3.5 text-xs font-black">
                Log In to Console
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
