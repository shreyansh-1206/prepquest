'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AppShell from '@/components/layout/AppShell';
import { Bot, Sparkles, MessageCircle, Target, Lightbulb, Mic, Video, Brain } from 'lucide-react';

const features = [
  { title: 'Mock Interview', description: 'AI-powered interview simulation with real-time feedback', icon: Video, color: '#6D5DFC', status: 'beta' },
  { title: 'Answer Coach', description: 'Get instant feedback on your answers with improvement tips', icon: MessageCircle, color: '#8B5CF6', status: 'coming' },
  { title: 'Weakness Analyzer', description: 'Deep analysis of your weak areas with personalized drills', icon: Target, color: '#EF4444', status: 'active' },
  { title: 'Smart Hints', description: 'Contextual hints that teach you the concept, not just the answer', icon: Lightbulb, color: '#F59E0B', status: 'active' },
  { title: 'Voice Practice', description: 'Practice verbal answers with speech-to-text evaluation', icon: Mic, color: '#10B981', status: 'coming' },
  { title: 'Study Path AI', description: 'Dynamically adjusts your roadmap based on real progress', icon: Brain, color: '#3B82F6', status: 'beta' },
];

export default function AICoachPage() {
  return (
    <AppShell>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
            <Bot size={24} style={{ color: 'var(--color-primary)' }} /> AI Interview Coach
          </h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Your personal AI-powered verbal ability preparation assistant</p>
        </motion.div>

        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="p-6 md:p-8"
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-3)' }}>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <motion.div animate={{ scale: [1, 1.03, 1] }} transition={{ duration: 3, repeat: Infinity }}
                className="w-14 h-14 flex items-center justify-center text-2xl text-white shadow-md"
                style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-xl)' }}>
                🤖
              </motion.div>
              <div>
                <h2 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>PrepBot AI</h2>
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Trained on 50,000+ verbal test papers</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="btn-primary px-5 py-2.5 text-xs gap-1.5">
                <Sparkles size={14} /> Start AI Session
              </button>
              <button className="px-5 py-2.5 text-xs font-semibold transition-colors"
                style={{ background: 'var(--color-surface-secondary)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-md)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-border)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}>
                Ask Question
              </button>
            </div>
          </div>

          <div className="mt-6 p-4 text-xs font-medium leading-relaxed italic"
            style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)' }}>
            "Hi Shreyansh! Based on your recent performance, I recommend focusing on <span className="px-1.5 py-0.5 rounded" style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)' }}>Subject-Verb Agreement</span> and <span className="px-1.5 py-0.5 rounded" style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)' }}>Vocabulary</span> today. Your grammar scores are strong — consider attempting the Amazon Verbal challenge!"
          </div>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {features.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <motion.div key={feat.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.03 }}
                className="p-5 flex flex-col justify-between"
                style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}
                whileHover={{ y: -2 }}>
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 flex items-center justify-center" style={{ background: `${feat.color}12`, borderRadius: 'var(--radius-md)' }}>
                      <Icon size={20} style={{ color: feat.color }} />
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 capitalize" style={{
                      background: feat.status === 'active' ? 'rgba(34,197,94,0.1)' : feat.status === 'beta' ? 'rgba(109,93,252,0.1)' : 'var(--color-surface-secondary)',
                      color: feat.status === 'active' ? 'var(--color-success)' : feat.status === 'beta' ? 'var(--color-primary)' : 'var(--color-text-muted)',
                      borderRadius: 'var(--radius-full)'
                    }}>{feat.status}</span>
                  </div>
                  <h3 className="text-sm font-bold mb-1" style={{ color: 'var(--color-text-primary)' }}>{feat.title}</h3>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>{feat.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
