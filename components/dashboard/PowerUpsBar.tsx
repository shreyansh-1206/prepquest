'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { powerUps } from '@/lib/mock-data/game';
import { ShoppingBag } from 'lucide-react';

export default function PowerUpsBar() {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }} className="glass-card p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">Power-Ups</h3>
        <button className="text-[10px] text-purple-400 hover:text-purple-300 flex items-center gap-0.5 transition-colors">
          <ShoppingBag size={10} /> Get More
        </button>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {powerUps.map((pu, i) => (
          <motion.div key={pu.id} initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.35 + i * 0.05, type: 'spring', stiffness: 200 }}
            whileHover={{ scale: 1.1, y: -3 }}
            className="flex flex-col items-center gap-1 p-2 rounded-xl bg-white/[0.02] border border-white/5 cursor-pointer hover:border-purple-500/20 transition-all relative"
            title={`${pu.name}: ${pu.description}`}>
            <span className="text-xl">{pu.icon}</span>
            <span className="text-[8px] text-slate-400 text-center truncate w-full">{pu.name.split(' ')[0]}</span>
            <div className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full text-[8px] font-bold flex items-center justify-center"
              style={{ background: pu.owned > 0 ? pu.color : '#334155', color: pu.owned > 0 ? 'white' : '#64748b' }}>
              {pu.owned}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
