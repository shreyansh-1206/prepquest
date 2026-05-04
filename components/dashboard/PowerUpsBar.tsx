'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { powerUps } from '@/lib/mock-data/game';
import { ShoppingBag } from 'lucide-react';

export default function PowerUpsBar() {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.5 }} 
      className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]">
      <div className="flex items-center justify-between mb-5 border-b-4 border-black pb-3">
        <h3 className="text-sm font-black uppercase tracking-widest text-black">Power-Ups</h3>
        <button className="bg-black text-white px-3 py-1 text-[9px] font-black uppercase tracking-widest shadow-[3px_3px_0px_var(--primary)] hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-none transition-all flex items-center gap-1.5">
          <ShoppingBag size={12} strokeWidth={3} /> STORE
        </button>
      </div>
      <div className="grid grid-cols-5 gap-3">
        {powerUps.map((pu, i) => (
          <motion.div key={pu.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 + i * 0.05 }}
            whileHover={{ y: -4, rotate: i % 2 === 0 ? 2 : -2 }}
            className="flex flex-col items-center gap-2 p-3 border-2 border-black bg-white cursor-pointer shadow-[4px_4px_0px_#111111] hover:shadow-none transition-all relative group"
            title={`${pu.name}: ${pu.description}`}>
            <span className="text-2xl group-hover:scale-125 transition-transform">{pu.icon}</span>
            <span className="text-[7px] font-black uppercase tracking-tighter text-black w-full text-center truncate font-mono">{pu.name.split(' ')[0]}</span>
            <div className="absolute -top-2 -right-2 w-5 h-5 border-2 border-black font-black text-[9px] flex items-center justify-center shadow-[1px_1px_0px_#000]"
              style={{ background: pu.owned > 0 ? pu.color : '#e2e8f0', color: 'black' }}>
              {pu.owned}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
