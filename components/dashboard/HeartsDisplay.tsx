'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useUser } from '@/lib/context/UserContext';
import { Heart, Clock, Plus } from 'lucide-react';

export default function HeartsDisplay() {
  const { profile } = useUser();
  const timeToRegen = '18 min';
  const hearts = profile?.hearts ?? 5;
  const maxHearts = profile?.max_hearts ?? 5;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }} className="glass-card p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">Lives</h3>
        {hearts < maxHearts && (
          <div className="flex items-center gap-1 text-[10px] text-slate-500">
            <Clock size={10} />
            <span>+1 in {timeToRegen}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-2 mb-4">
        {Array.from({ length: maxHearts }).map((_, i) => (
          <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 + i * 0.08, type: 'spring', stiffness: 200 }}>
            <Heart
              size={28}
              className={i < hearts ? 'text-rose-500 fill-rose-500 drop-shadow-[0_0_6px_rgba(244,63,94,0.5)]' : 'text-slate-700 fill-slate-800'}
            />
          </motion.div>
        ))}
      </div>

      <div className="text-center">
        <p className="text-[10px] text-slate-500 mb-2">Wrong answers cost 1 heart. Run out and you must wait!</p>
        <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-[10px] font-medium hover:bg-rose-500/15 transition-all">
          <Plus size={12} /> Refill (50 🪙)
        </motion.button>
      </div>
    </motion.div>
  );
}
