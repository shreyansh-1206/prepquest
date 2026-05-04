'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { dailyQuests } from '@/lib/mock-data/game';
import { Check, Clock } from 'lucide-react';

export default function DailyQuests() {
  const completed = dailyQuests.filter(q => q.completed).length;
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.5 }} 
      className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]">
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-sm font-black uppercase tracking-widest text-black">Daily Quests</h3>
        <div className="flex items-center gap-2 bg-black text-white px-2 py-1 shadow-[2px_2px_0px_var(--primary)]">
          <Clock size={12} strokeWidth={3} />
          <span className="text-[9px] font-black uppercase tracking-widest font-mono">8H REMAINING</span>
        </div>
      </div>
      <p className="text-[10px] font-black font-mono text-black/40 mb-5 uppercase tracking-widest">{completed}/{dailyQuests.length} TASKS FINISHED</p>

      <div className="space-y-4">
        {dailyQuests.map((quest, i) => (
          <motion.div key={quest.id} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.04 }}
            className={`flex items-start gap-4 p-4 border-2 border-black transition-all shadow-[4px_4px_0px_#111111] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] ${quest.completed ? 'bg-[#d1ff4d]' : 'bg-white'}`}>
            <div className="text-2xl border-2 border-black p-2 bg-white shadow-[2px_2px_0px_#111111] flex-shrink-0">{quest.icon}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 mb-1">
                <span className="text-xs font-black uppercase tracking-tight text-black truncate">{quest.title}</span>
                {quest.completed && <div className="bg-black p-0.5 shadow-[1px_1px_0px_white]"><Check size={12} strokeWidth={4} className="text-[#d1ff4d]" /></div>}
              </div>
              <p className="text-[10px] font-bold text-black/60 font-mono uppercase tracking-tight mb-2 leading-tight">{quest.description}</p>
              {!quest.completed && (
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-3 bg-black/5 border-2 border-black overflow-hidden relative">
                    <motion.div className="h-full bg-black" initial={{ width: 0 }}
                      animate={{ width: `${(quest.progress / quest.target) * 100}%` }}
                      transition={{ duration: 0.8, delay: 0.3 + i * 0.04 }} />
                  </div>
                  <span className="text-[9px] font-black font-mono text-black uppercase">{quest.progress}/{quest.target}</span>
                </div>
              )}
            </div>
            <div className="text-right flex-shrink-0 flex flex-col gap-1">
              <div className="text-[10px] font-black text-black bg-white border border-black px-1 shadow-[2px_2px_0px_#000]">+{quest.xpReward} XP</div>
              <div className="text-[10px] font-black text-black bg-[#ffda4d] border border-black px-1 shadow-[2px_2px_0px_#000]">+{quest.coinReward} 🪙</div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
