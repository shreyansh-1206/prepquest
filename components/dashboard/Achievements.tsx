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
      className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]"
    >
      <div className="flex items-center justify-between mb-5 border-b-4 border-black pb-3">
        <div>
          <h3 className="text-sm font-black uppercase tracking-widest text-black">Achievements</h3>
          <p className="text-[10px] font-black font-mono text-black/40 uppercase tracking-widest">
            {achievements.filter(a => a.earned).length}/{achievements.length} UNLOCKED
          </p>
        </div>
        <button className="bg-black text-white px-3 py-1 text-[9px] font-black uppercase tracking-widest shadow-[3px_3px_0px_var(--primary)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all flex items-center gap-1.5">
          GALLERY <ChevronRight size={12} strokeWidth={4} />
        </button>
      </div>

      <div className="grid grid-cols-4 gap-3">
        {achievements.map((achievement, i) => (
          <motion.div
            key={achievement.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.85 + i * 0.05 }}
            whileHover={{ y: -4, rotate: i % 2 === 0 ? 2 : -2 }}
            className={`relative flex flex-col items-center p-3 border-2 border-black bg-white shadow-[4px_4px_0px_#111111] hover:shadow-none transition-all group ${
              achievement.earned ? 'cursor-pointer' : 'opacity-40 grayscale'
            }`}
            title={`${achievement.title}: ${achievement.description}`}
          >
            <div className="text-3xl mb-2 group-hover:scale-125 transition-transform">
              {achievement.earned ? achievement.icon : '🔒'}
            </div>
            <span className="text-[7px] font-black uppercase tracking-tighter text-black text-center leading-tight truncate w-full font-mono">
              {achievement.title}
            </span>
            {achievement.earned && (
              <div className="absolute -top-2 -right-2 w-5 h-5 bg-[#d1ff4d] border-2 border-black flex items-center justify-center shadow-[1px_1px_0px_#000]">
                <span className="text-[10px] font-black">✓</span>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
