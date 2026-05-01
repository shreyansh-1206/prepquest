'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { dailyQuests } from '@/lib/mock-data/game';
import { Check, ChevronRight, Clock } from 'lucide-react';

export default function DailyQuests() {
  const completed = dailyQuests.filter(q => q.completed).length;
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.5 }} className="glass-card p-5">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-sm font-semibold">Daily Quests</h3>
        <div className="flex items-center gap-1 text-[10px] text-slate-500">
          <Clock size={10} />
          <span>Resets in 8h</span>
        </div>
      </div>
      <p className="text-[10px] text-slate-500 mb-3">{completed}/{dailyQuests.length} completed</p>

      <div className="space-y-2.5">
        {dailyQuests.map((quest, i) => (
          <motion.div key={quest.id} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.04 }}
            className={`flex items-center gap-3 p-3 rounded-xl border transition-all ${quest.completed ? 'bg-emerald-500/5 border-emerald-500/15' : 'bg-white/[0.02] border-white/5 hover:bg-white/5'}`}>
            <div className="text-lg flex-shrink-0">{quest.icon}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium truncate">{quest.title}</span>
                {quest.completed && <Check size={12} className="text-emerald-400 flex-shrink-0" />}
              </div>
              <p className="text-[9px] text-slate-500 truncate">{quest.description}</p>
              {!quest.completed && (
                <div className="mt-1.5 flex items-center gap-2">
                  <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                    <motion.div className="h-full rounded-full bg-purple-500" initial={{ width: 0 }}
                      animate={{ width: `${(quest.progress / quest.target) * 100}%` }}
                      transition={{ duration: 0.8, delay: 0.3 + i * 0.04 }} />
                  </div>
                  <span className="text-[8px] text-slate-500">{quest.progress}/{quest.target}</span>
                </div>
              )}
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-[9px] font-bold text-purple-400">+{quest.xpReward} XP</div>
              <div className="text-[8px] text-yellow-400">+{quest.coinReward} 🪙</div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
