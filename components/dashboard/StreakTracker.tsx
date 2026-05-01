'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Calendar } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';

export default function StreakTracker() {
  const { profile } = useUser();

  // Last 14 days mock streak data
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    return {
      date: d,
      active: i >= 2, // streak started 12 days ago
      label: d.toLocaleDateString('en', { weekday: 'short' }).slice(0, 2),
    };
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.45, duration: 0.5 }}
      className="glass-card p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold">Streak</h3>
          <p className="text-[10px] text-slate-500">Keep the fire burning!</p>
        </div>
        <motion.div
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="text-3xl"
        >
          🔥
        </motion.div>
      </div>

      <div className="flex items-center gap-4 mb-5">
        <div className="text-center">
          <div className="text-3xl font-bold text-amber-400">{profile?.streak ?? 0}</div>
          <div className="text-[10px] text-slate-500">Current</div>
        </div>
        <div className="w-px h-10 bg-white/10" />
        <div className="text-center">
          <div className="text-3xl font-bold text-slate-400">{profile?.longest_streak ?? 0}</div>
          <div className="text-[10px] text-slate-500">Best</div>
        </div>
      </div>

      {/* Calendar Dots */}
      <div className="grid grid-cols-7 gap-2">
        {days.map((day, i) => (
          <div key={i} className="flex flex-col items-center gap-1">
            <span className="text-[8px] text-slate-600">{day.label}</span>
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.5 + i * 0.03 }}
              className={`w-5 h-5 rounded-full flex items-center justify-center ${
                day.active
                  ? 'bg-amber-500/20 border border-amber-500/40'
                  : 'bg-white/5 border border-white/10'
              }`}
            >
              {day.active && <Flame size={9} className="text-amber-400" />}
            </motion.div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
