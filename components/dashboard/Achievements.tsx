'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { achievements } from '@/lib/mock-data/dashboard';
import { Lock, ChevronRight } from 'lucide-react';

export default function Achievements() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.8, duration: 0.5 }}
      className="glass-card p-5"
    >
      <div className="flex items-center justify-between mb-3">
        <div>
          <h3 className="text-sm font-semibold">Achievements</h3>
          <p className="text-[10px] text-slate-500">
            {achievements.filter(a => a.earned).length}/{achievements.length} unlocked
          </p>
        </div>
        <button className="text-[10px] text-purple-400 hover:text-purple-300 flex items-center gap-0.5 transition-colors">
          View All <ChevronRight size={12} />
        </button>
      </div>

      <div className="grid grid-cols-4 gap-2">
        {achievements.map((achievement, i) => (
          <motion.div
            key={achievement.id}
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.85 + i * 0.05, type: 'spring', stiffness: 200 }}
            whileHover={{ scale: 1.1 }}
            className={`relative flex flex-col items-center p-2 rounded-xl ${
              achievement.earned ? 'cursor-pointer' : 'opacity-40'
            }`}
            title={`${achievement.title}: ${achievement.description}`}
          >
            <div className={`text-2xl mb-1 ${achievement.earned ? '' : 'grayscale'}`}>
              {achievement.earned ? achievement.icon : '🔒'}
            </div>
            <span className="text-[8px] text-slate-400 text-center leading-tight truncate w-full">
              {achievement.title}
            </span>
            {achievement.earned && (
              <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full flex items-center justify-center">
                <span className="text-[6px] text-white">✓</span>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
