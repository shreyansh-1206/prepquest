'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Bot, Brain, Target, MessageCircle, Zap, Loader2 } from 'lucide-react';

const aiModules = [
  { name: 'Weak Area Detection', status: 'active', accuracy: '94%', queries: '12,400/day', icon: Target, color: '#EF4444' },
  { name: 'Adaptive Difficulty', status: 'active', accuracy: '89%', queries: '8,200/day', icon: Zap, color: '#F59E0B' },
  { name: 'Study Path Generation', status: 'beta', accuracy: '82%', queries: '3,100/day', icon: Brain, color: '#8B5CF6' },
  { name: 'Answer Feedback', status: 'active', accuracy: '91%', queries: '15,800/day', icon: MessageCircle, color: '#06B6D4' },
  { name: 'Mock Interview AI', status: 'beta', accuracy: '78%', queries: '1,200/day', icon: Bot, color: '#10B981' },
];

export default function AdminAICoachPage() {
  return (
    <AdminLayout role="admin">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <Bot size={24} style={{ color: 'var(--color-primary)' }} /> AI Coach Manager
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Monitor query metrics, accuracy statistics, and configure LLM agent behavior</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-full)', border: '1px solid rgba(109,93,252,0.15)', color: 'var(--color-primary)', fontSize: '12px', fontWeight: 600 }}>
            Syncing OK
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'AI Queries Today', value: '40,700', color: '#8B5CF6' },
            { label: 'Avg Response Time', value: '1.2s', color: '#06B6D4' },
            { label: 'Accuracy Rate', value: '89.4%', color: '#10B981' },
            { label: 'API Cost Today', value: '$12.40', color: '#F59E0B' },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }} className="p-4"
              style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
              <div className="text-[10px] uppercase font-bold" style={{ color: 'var(--color-text-muted)' }}>{s.label}</div>
              <div className="text-lg font-bold mt-1" style={{ color: s.color }}>{s.value}</div>
            </motion.div>
          ))}
        </div>

        {/* AI Modules List */}
        <div className="space-y-3">
          {aiModules.map((mod, i) => {
            const Icon = mod.icon;
            return (
              <motion.div key={mod.name} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 + i * 0.03 }}
                className="p-4 flex items-center gap-4 transition-colors"
                style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--color-surface)'}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${mod.color}12` }}>
                  <Icon size={20} style={{ color: mod.color }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>{mod.name}</div>
                  <div className="flex items-center gap-3 text-[10px] mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                    <span>Accuracy: <span className="font-bold text-emerald-500">{mod.accuracy}</span></span>
                    <span>Queries: {mod.queries}</span>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 capitalize" style={{
                  background: mod.status === 'active' ? 'rgba(34,197,94,0.1)' : 'rgba(139,92,246,0.1)',
                  color: mod.status === 'active' ? 'var(--color-success)' : '#8B5CF6',
                  borderRadius: 'var(--radius-full)'
                }}>{mod.status}</span>
                <button className="w-9 h-5 rounded-full p-0.5 transition-colors duration-200"
                  style={{ background: mod.status === 'active' ? 'var(--color-success)' : 'var(--color-border)' }}>
                  <motion.div 
                    layout
                    className="w-4 h-4 bg-white rounded-full shadow-sm"
                    animate={{ x: mod.status === 'active' ? 16 : 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </AdminLayout>
  );
}
