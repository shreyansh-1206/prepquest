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
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.5 }} 
      className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]">
      <div className="flex items-center justify-between mb-5 border-b-4 border-black pb-3">
        <h3 className="text-sm font-black uppercase tracking-widest text-black">Vitality Status</h3>
        {hearts < maxHearts && (
          <div className="flex items-center gap-2 bg-black text-white px-2 py-0.5 shadow-[2px_2px_0px_var(--primary)]">
            <Clock size={12} strokeWidth={3} />
            <span className="text-[9px] font-black uppercase tracking-widest font-mono">REGEN IN {timeToRegen}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-center gap-4 mb-6 border-2 border-black p-4 bg-black/5 shadow-[4px_4px_0px_#000]">
        {Array.from({ length: maxHearts }).map((_, i) => (
          <motion.div key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 + i * 0.08 }}>
            <Heart
              size={32}
              strokeWidth={3}
              className={i < hearts ? 'text-black fill-[#ff6b6b] drop-shadow-[2px_2px_0px_#000]' : 'text-black/20 fill-white border-2 border-black'}
            />
          </motion.div>
        ))}
      </div>

      <div className="text-center p-4 border-2 border-dashed border-black bg-white">
        <p className="text-[10px] font-bold text-black/60 font-mono uppercase tracking-tight mb-4">Wrong answers cost 1 heart. Run out and you must wait!</p>
        <motion.button whileHover={{ y: -2, x: 2 }} whileTap={{ y: 0, x: 0 }}
          className="inline-flex items-center gap-2 px-6 py-2 bg-[#ff6b6b] border-4 border-black text-black text-xs font-black uppercase tracking-widest shadow-[4px_4px_0px_#000] hover:shadow-none transition-all">
          <Plus size={16} strokeWidth={4} /> REFILL (50 🪙)
        </motion.button>
      </div>
    </motion.div>
  );
}
