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
      <div className="max-w-5xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-black uppercase tracking-tighter text-black flex items-center gap-3">
              <Trophy size={32} strokeWidth={4} /> Treasury Control
            </h1>
            <p className="text-xs font-black font-mono text-black/40 mt-1 uppercase tracking-widest bg-black/5 inline-block px-3 py-1 border-2 border-black">Economic Engine Configuration [ACTIVE]</p>
          </div>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            className="flex items-center gap-2 px-6 py-4 bg-black text-white border-4 border-black text-xs font-black uppercase tracking-widest shadow-[6px_6px_0px_var(--primary)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all">
            <Plus size={18} strokeWidth={4} /> Inject Asset
          </motion.button>
        </motion.div>

        {/* Economy Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {economy.map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.04 }} 
              className="bg-white border-4 border-black p-6 shadow-[6px_6px_0px_#000] flex flex-col justify-between">
              <div className="text-3xl font-black text-black tracking-tighter leading-none mb-4">{stat.value}</div>
              <div>
                <div className="text-[9px] font-black uppercase tracking-widest text-black/40 mb-1">{stat.label}</div>
                <div className="text-[8px] font-black font-mono text-[var(--secondary)] uppercase px-2 py-0.5 bg-black/5 inline-block border border-black/10">{stat.change}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Rewards Table */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="bg-white border-4 border-black p-8 shadow-[12px_12px_0px_#000]">
          <div className="flex items-center justify-between mb-8 border-b-4 border-black pb-6">
            <h3 className="text-xl font-black uppercase tracking-widest">Active Incentives</h3>
            <div className="flex gap-2 text-[10px] font-black font-mono text-black/40 uppercase">
               SYSTEM_UPTIME: 99.9% | ASSETS_DECODED: {rewards.length}
            </div>
          </div>
          <div className="space-y-4">
            {rewards.map((reward, i) => (
              <motion.div key={reward.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.04 }}
                className="flex items-center gap-6 p-5 border-4 border-black bg-white hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all shadow-[6px_6px_0px_#000]">
                <div className="w-14 h-14 border-4 border-black flex items-center justify-center text-3xl shadow-[4px_4px_0px_#000]" style={{ backgroundColor: `${reward.color}30` }}>
                  {reward.icon}
                </div>
                <div className="flex-1">
                  <div className="text-lg font-black uppercase tracking-tight text-black leading-none mb-1">{reward.name}</div>
                  <div className="text-[10px] font-black font-mono text-black/40 uppercase tracking-widest">TYPE: {reward.type}</div>
                </div>
                <div className="hidden md:block text-right px-6 border-r-4 border-black/5">
                  <div className="text-xl font-black uppercase" style={{ color: reward.color }}>{reward.claimRate}</div>
                  <div className="text-[8px] font-black text-black/40 uppercase tracking-widest">CLAIM RATE</div>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 border-2 border-black shadow-[3px_3px_0px_#000] ${
                    reward.status === 'active' ? 'bg-[#d1ff4d] text-black' : 'bg-amber-400 text-black'
                  }`}>{reward.status}</span>
                  <button className="w-10 h-10 border-4 border-black flex items-center justify-center hover:bg-black hover:text-white transition-all">
                    <Edit size={18} strokeWidth={4} />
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
