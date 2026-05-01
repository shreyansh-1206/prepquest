'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Trophy, Gift, Coins, Star, Plus, Edit, Settings } from 'lucide-react';

const rewards = [
  { id: 'r1', name: 'Daily Spin', type: 'daily', status: 'active', claimRate: '62%', icon: '🎰', color: '#f59e0b' },
  { id: 'r2', name: 'Streak Bonus', type: 'streak', status: 'active', claimRate: '78%', icon: '🔥', color: '#f43f5e' },
  { id: 'r3', name: 'Level Up Reward', type: 'milestone', status: 'active', claimRate: '100%', icon: '⬆️', color: '#8b5cf6' },
  { id: 'r4', name: 'Quiz Master Badge', type: 'achievement', status: 'active', claimRate: '12%', icon: '🏅', color: '#06b6d4' },
  { id: 'r5', name: 'Weekly Champion', type: 'weekly', status: 'active', claimRate: '5%', icon: '👑', color: '#f59e0b' },
  { id: 'r6', name: 'Referral Bonus', type: 'referral', status: 'draft', claimRate: '0%', icon: '🤝', color: '#10b981' },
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
      <div className="max-w-5xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold flex items-center gap-2"><Trophy size={20} className="text-amber-400" /> Rewards Manager</h1>
          <p className="text-sm text-slate-400">Configure rewards, manage economy, and track engagement</p>
        </motion.div>

        {/* Economy Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {economy.map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.04 }} className="glass-card p-4">
              <div className="text-lg font-bold text-amber-400">{stat.value}</div>
              <div className="text-[10px] text-slate-400">{stat.label}</div>
              <div className="text-[9px] text-slate-500 mt-0.5">{stat.change}</div>
            </motion.div>
          ))}
        </div>

        {/* Rewards Table */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold">Active Rewards</h3>
            <button className="flex items-center gap-1 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-rose-500 rounded-lg text-[10px] font-medium text-white">
              <Plus size={10} /> Add Reward
            </button>
          </div>
          <div className="space-y-2">
            {rewards.map((reward, i) => (
              <motion.div key={reward.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.04 }}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.04] transition-all">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ background: `${reward.color}15` }}>
                  {reward.icon}
                </div>
                <div className="flex-1">
                  <div className="text-xs font-medium">{reward.name}</div>
                  <div className="text-[9px] text-slate-500 capitalize">{reward.type} reward</div>
                </div>
                <div className="text-right">
                  <div className="text-xs font-medium" style={{ color: reward.color }}>{reward.claimRate}</div>
                  <div className="text-[8px] text-slate-500">claim rate</div>
                </div>
                <span className={`text-[9px] px-2 py-0.5 rounded-full ${
                  reward.status === 'active' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'
                }`}>{reward.status}</span>
                <button className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500"><Edit size={12} /></button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
