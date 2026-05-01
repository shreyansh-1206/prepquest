'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { leaderboardData } from '@/lib/mock-data/dashboard';
import { Crown, Medal, Award } from 'lucide-react';

export default function Leaderboard() {
  const rankIcons = [Crown, Medal, Award];
  const rankColors = ['text-amber-400', 'text-slate-300', 'text-amber-600'];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5, duration: 0.5 }}
      className="glass-card p-5"
    >
      <h3 className="text-sm font-semibold mb-1">Leaderboard</h3>
      <p className="text-[10px] text-slate-500 mb-3">Top performers this week</p>

      <div className="space-y-1.5">
        {leaderboardData.map((entry, i) => {
          const isTop3 = i < 3;
          const RankIcon = rankIcons[i];
          const isMe = 'isCurrentUser' in entry && entry.isCurrentUser;

          return (
            <motion.div
              key={entry.rank}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 + i * 0.04, duration: 0.3 }}
              className={`flex items-center gap-2.5 py-2 px-3 rounded-xl transition-all ${
                isMe
                  ? 'bg-purple-500/10 border border-purple-500/20'
                  : 'hover:bg-white/[0.03]'
              }`}
            >
              <div className="w-6 text-center flex-shrink-0">
                {isTop3 ? (
                  <RankIcon size={16} className={rankColors[i]} />
                ) : (
                  <span className="text-xs text-slate-500 font-medium">#{entry.rank}</span>
                )}
              </div>
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center text-sm flex-shrink-0">
                {entry.avatar}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium truncate">
                  {entry.name} {isMe && <span className="text-purple-400">(You)</span>}
                </div>
                <div className="text-[9px] text-slate-600">Level {entry.level}</div>
              </div>
              <div className="text-right flex-shrink-0">
                <div className="text-xs font-bold text-purple-400">{entry.xp.toLocaleString()}</div>
                <div className="text-[9px] text-slate-600">XP</div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
