'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Star, ChevronUp } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';
import { LEVEL_THRESHOLDS, LEVEL_TITLES } from '@/lib/constants';
import { xpHistory } from '@/lib/mock-data/dashboard';

export default function XPLevel() {
  const { profile } = useUser();
  const level = profile?.level ?? 1;
  const xp = profile?.xp ?? 0;

  const currentThreshold = LEVEL_THRESHOLDS[level - 1] || 0;
  const nextThreshold = LEVEL_THRESHOLDS[level] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
  const progress = nextThreshold > currentThreshold
    ? ((xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100
    : 100;
  const xpToNext = Math.max(0, nextThreshold - xp);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.5 }}
      className="glass-card p-5"
    >
      <h3 className="text-sm font-semibold mb-3">XP &amp; Level</h3>

      {/* Level Badge */}
      <div className="flex items-center gap-3 mb-4">
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-purple-500/20"
        >
          <div className="text-center">
            <div className="text-lg font-bold">{level}</div>
          </div>
        </motion.div>
        <div className="flex-1">
          <div className="text-sm font-semibold">{LEVEL_TITLES[level - 1] || 'Novice'}</div>
          <div className="text-[10px] text-slate-500 mb-1.5">{xpToNext} XP to Level {level + 1}</div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full progress-gradient"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(progress, 100)}%` }}
              transition={{ duration: 1, ease: 'easeOut', delay: 0.5 }}
            />
          </div>
        </div>
      </div>

      {/* Recent XP — uses mock until DB activity is wired */}
      <div className="space-y-2">
        <div className="text-[10px] text-slate-500 font-medium">Recent Activity</div>
        {xpHistory.slice(0, 4).map((item, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 + i * 0.05 }}
            className="flex items-center justify-between py-1.5"
          >
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-full bg-purple-500/10 flex items-center justify-center">
                <ChevronUp size={10} className="text-purple-400" />
              </div>
              <span className="text-[11px] text-slate-300 truncate max-w-[140px]">{item.action}</span>
            </div>
            <div className="flex items-center gap-1 text-purple-400">
              <Star size={10} />
              <span className="text-[11px] font-bold">+{item.xp}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
