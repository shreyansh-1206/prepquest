'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Trophy, Plus, Edit } from 'lucide-react';

const rewards = [
  { id: 'r1', name: 'Daily Spin', type: 'daily', status: 'active', claimRate: '62%', icon: '🎰', color: '#F59E0B' },
  { id: 'r2', name: 'Streak Bonus', type: 'streak', status: 'active', claimRate: '78%', icon: '🔥', color: '#EF4444' },
  { id: 'r3', name: 'Level Up Reward', type: 'milestone', status: 'active', claimRate: '100%', icon: '⬆️', color: '#8B5CF6' },
  { id: 'r4', name: 'Quiz Master Badge', type: 'achievement', status: 'active', claimRate: '12%', icon: '🏅', color: '#06B6D4' },
  { id: 'r5', name: 'Weekly Champion', type: 'weekly', status: 'active', claimRate: '5%', icon: '👑', color: '#F59E0B' },
  { id: 'r6', name: 'Referral Bonus', type: 'referral', status: 'draft', claimRate: '0%', icon: '🤝', color: '#10B981' },
];

const economy = [
  { label: 'Total Coins in Circulation', value: '2.4M', change: '+180K this week' },
  { label: 'Coins Earned Today', value: '12,500', change: '+8% vs yesterday' },
  { label: 'Coins Spent Today', value: '4,200', change: 'Store purchases' },
  { label: 'Avg Coins per User', value: '45.4', change: 'per session' },
];

export default function AdminRewardsPage() {
  return (
    <AdminLayout role="admin">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <Trophy size={24} style={{ color: 'var(--color-primary)' }} /> Treasury Control
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Configure gamification items, coins in circulation, store items, and reward metrics</p>
          </div>
          <button className="btn-primary px-5 py-2.5 text-xs gap-1.5">
            <Plus size={16} /> Create Asset
          </button>
        </motion.div>

        {/* Economy Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {economy.map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }} 
              className="p-5 flex flex-col justify-between"
              style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
              <div>
                <div className="text-[10px] uppercase font-bold" style={{ color: 'var(--color-text-muted)' }}>{stat.label}</div>
                <div className="text-2xl font-bold mt-1" style={{ color: 'var(--color-text-primary)' }}>{stat.value}</div>
              </div>
              <div className="mt-4">
                <span className="text-[9px] font-bold px-2 py-0.5" style={{ background: 'var(--color-surface-secondary)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-full)' }}>{stat.change}</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Rewards Table */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <div className="flex items-center justify-between mb-6 pb-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Active Incentives & Badges</h3>
            <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Total: {rewards.length}</span>
          </div>
          
          <div className="space-y-3">
            {rewards.map((reward, i) => (
              <motion.div key={reward.id} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.03 }}
                className="flex items-center gap-4 p-4 transition-colors"
                style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-border)'}
                onMouseLeave={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}>
                <div className="w-12 h-12 flex items-center justify-center text-2xl rounded-full" style={{ backgroundColor: `${reward.color}12` }}>
                  {reward.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>{reward.name}</div>
                  <div className="text-[10px] uppercase font-semibold mt-0.5" style={{ color: 'var(--color-text-muted)' }}>Type: {reward.type}</div>
                </div>
                <div className="hidden sm:block text-right pr-6" style={{ borderRight: '1px solid var(--color-border)' }}>
                  <div className="text-sm font-bold" style={{ color: reward.color }}>{reward.claimRate}</div>
                  <div className="text-[9px]" style={{ color: 'var(--color-text-muted)' }}>Claim Rate</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold px-2 py-0.5 capitalize" style={{
                    background: reward.status === 'active' ? 'rgba(34,197,94,0.1)' : 'var(--color-surface-secondary)',
                    color: reward.status === 'active' ? 'var(--color-success)' : 'var(--color-text-muted)',
                    borderRadius: 'var(--radius-full)'
                  }}>{reward.status}</span>
                  <button className="p-2 transition-colors" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-text-muted)' }}>
                    <Edit size={14} />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
