'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useUser } from '@/lib/context/UserContext';
import { Bot, Target, Lightbulb, Brain, Clock } from 'lucide-react';

const comingSoonFeatures = [
  { title: 'Answer Coach', description: 'Get instant feedback on your verbal answers with improvement tips', icon: Target, color: '#8B5CF6' },
  { title: 'Weakness Analyzer', description: 'Deep analysis of your weak areas with personalized drill suggestions', icon: Brain, color: '#EF4444' },
  { title: 'Smart Hints', description: 'Contextual hints while taking quizzes that teach the concept', icon: Lightbulb, color: '#F59E0B' },
];

export default function AICoachPage() {
  const { profile } = useUser();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
          <Bot size={24} style={{ color: 'var(--color-primary)' }} /> AI Coach
        </h1>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Personalized verbal ability insights — coming soon</p>
      </motion.div>

      {/* Coming soon card */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        className="p-8 text-center"
        style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-3)' }}>
        <motion.div
          animate={{ scale: [1, 1.04, 1] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="w-16 h-16 flex items-center justify-center text-3xl mx-auto mb-5"
          style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-primary)' }}
        >
          🤖
        </motion.div>
        <h2 className="text-lg font-bold mb-2" style={{ color: 'var(--color-text-primary)' }}>
          Hey {profile?.full_name?.split(' ')[0] || 'there'}!
        </h2>
        <p className="text-sm leading-relaxed mb-6 max-w-md mx-auto" style={{ color: 'var(--color-text-muted)' }}>
          AI coaching features are currently in development. Complete quizzes in the{' '}
          <strong style={{ color: 'var(--color-text-primary)' }}>Quiz Arena</strong>{' '}
          to build your score history, which will power your personalized insights once AI Coach launches.
        </p>
        <div className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold"
          style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)', borderRadius: 'var(--radius-full)', border: '1px solid rgba(109,93,252,0.2)' }}>
          <Clock size={14} />
          Coming Soon
        </div>
      </motion.div>

      {/* Planned features */}
      <div>
        <p className="text-xs font-semibold mb-3" style={{ color: 'var(--color-text-muted)' }}>PLANNED FEATURES</p>
        <div className="space-y-3">
          {comingSoonFeatures.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <motion.div key={feat.title}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }}
                className="flex items-center gap-4 p-4"
                style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-1)', opacity: 0.7 }}>
                <div className="w-10 h-10 flex items-center justify-center flex-shrink-0"
                  style={{ background: `${feat.color}12`, borderRadius: 'var(--radius-md)', border: `1px solid ${feat.color}20` }}>
                  <Icon size={18} style={{ color: feat.color }} />
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-semibold mb-0.5" style={{ color: 'var(--color-text-primary)' }}>{feat.title}</h3>
                  <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{feat.description}</p>
                </div>
                <span className="text-xs font-medium px-2.5 py-1 flex-shrink-0"
                  style={{ background: 'var(--color-surface-secondary)', color: 'var(--color-text-muted)', borderRadius: 'var(--radius-full)', border: '1px solid var(--color-border)' }}>
                  Soon
                </span>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
