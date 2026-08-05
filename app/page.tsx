'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Target, ArrowRight, CheckCircle, Shield, FileText, Upload, Sparkles } from 'lucide-react';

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
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--color-bg)' }}>
      {/* Navbar */}
      <nav
        className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-12 h-16"
        style={{
          background: 'var(--color-surface)',
          borderBottom: '1px solid var(--color-border)',
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 flex items-center justify-center text-white font-bold text-sm"
            style={{
              background: 'var(--color-primary)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            P
          </div>
          <span className="text-base font-bold" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>PrepQuest</span>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/login">
            <button className="btn-ghost py-2 px-4 text-xs font-semibold">Log in</button>
          </Link>
          <Link href="/signup">
            <button className="btn-primary py-2 px-4 text-xs font-semibold">Get Started</button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 pt-16 pb-12 text-center flex-1 flex flex-col justify-center items-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 mb-6"
          style={{
            background: 'var(--color-primary-subtle)',
            borderRadius: 'var(--radius-full)',
            border: '1px solid rgba(37,99,235,0.2)',
          }}
        >
          <Sparkles size={13} style={{ color: 'var(--color-primary)' }} />
          <span className="text-xs font-semibold" style={{ color: 'var(--color-primary)' }}>
            Institutional Assessment Management Platform
          </span>
        </div>

        <h1 className="text-4xl md:text-5xl font-bold mb-5 leading-tight" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
          AI-Powered Assessments & <br /> Practice Management
        </h1>

        <p className="text-sm md:text-base mb-8 max-w-2xl leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>
          Create proctored tests, upload question papers for AI ingestion, practice with combinatorial library filters, and export full student evaluation analytics to Excel.
        </p>

        <div className="flex items-center gap-3">
          <Link href="/signup">
            <button className="btn-primary px-6 py-3 text-xs gap-2 font-semibold">
              Get Started Free <ArrowRight size={14} />
            </button>
          </Link>
          <Link href="/login">
            <button className="btn-ghost px-6 py-3 text-xs font-semibold">
              Sign In to Console
            </button>
          </Link>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-12 px-6" style={{ background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)' }}>
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-10">
            <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text-primary)' }}>
              Built for Institutional Excellence
            </h2>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              Streamlined tools for teachers to deliver assessments and students to practice.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="p-5 flex items-start gap-4"
                  style={{
                    background: 'var(--color-bg)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-border)',
                  }}
                >
                  <div
                    className="w-9 h-9 flex items-center justify-center flex-shrink-0"
                    style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-md)' }}
                  >
                    <Icon size={18} style={{ color: 'var(--color-primary)' }} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>{feature.title}</h3>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-secondary)' }}>{feature.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-6" style={{ background: 'var(--color-surface)' }}>
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <span className="font-bold text-xs" style={{ color: 'var(--color-text-primary)' }}>PrepQuest</span>
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>© 2026 PrepQuest Assessment Platform</p>
        </div>
      </footer>
    </div>
  );
}
