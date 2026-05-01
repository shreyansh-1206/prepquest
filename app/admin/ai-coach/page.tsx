'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Bot, BarChart3, Settings, ToggleRight, Brain, Target, MessageCircle, Zap } from 'lucide-react';

const aiModules = [
  { name: 'Weak Area Detection', status: 'active', accuracy: '94%', queries: '12,400/day', icon: Target, color: '#f43f5e' },
  { name: 'Adaptive Difficulty', status: 'active', accuracy: '89%', queries: '8,200/day', icon: Zap, color: '#f59e0b' },
  { name: 'Study Path Generation', status: 'beta', accuracy: '82%', queries: '3,100/day', icon: Brain, color: '#8b5cf6' },
  { name: 'Answer Feedback', status: 'active', accuracy: '91%', queries: '15,800/day', icon: MessageCircle, color: '#06b6d4' },
  { name: 'Mock Interview AI', status: 'beta', accuracy: '78%', queries: '1,200/day', icon: Bot, color: '#10b981' },
];

export default function AdminAICoachPage() {
  return (
    <AdminLayout role="admin">
      <div className="max-w-5xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold flex items-center gap-2"><Bot size={20} className="text-purple-400" /> AI Coach Manager</h1>
          <p className="text-sm text-slate-400">Monitor and configure AI modules</p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'AI Queries Today', value: '40,700', color: 'text-purple-400' },
            { label: 'Avg Response Time', value: '1.2s', color: 'text-cyan-400' },
            { label: 'Accuracy Rate', value: '89.4%', color: 'text-emerald-400' },
            { label: 'API Cost Today', value: '$12.40', color: 'text-amber-400' },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }} className="glass-card p-4">
              <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
              <div className="text-[10px] text-slate-500">{s.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="space-y-3">
          {aiModules.map((mod, i) => {
            const Icon = mod.icon;
            return (
              <motion.div key={mod.name} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="glass-card p-4 flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${mod.color}15` }}>
                  <Icon size={20} style={{ color: mod.color }} />
                </div>
                <div className="flex-1">
                  <div className="text-sm font-medium">{mod.name}</div>
                  <div className="flex items-center gap-3 text-[9px] text-slate-500 mt-0.5">
                    <span>Accuracy: <span className="text-emerald-400">{mod.accuracy}</span></span>
                    <span>Queries: {mod.queries}</span>
                  </div>
                </div>
                <span className={`text-[9px] px-2 py-0.5 rounded-full ${
                  mod.status === 'active' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-purple-500/15 text-purple-400'
                }`}>{mod.status}</span>
                <ToggleRight size={24} className={mod.status === 'active' ? 'text-emerald-400' : 'text-purple-400'} />
              </motion.div>
            );
          })}
        </div>
      </div>
    </AdminLayout>
  );
}
