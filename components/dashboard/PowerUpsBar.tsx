'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { powerUps } from '@/lib/mock-data/game';
import { ShoppingBag } from 'lucide-react';
import Link from 'next/link';

export default function PowerUpsBar() {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ delay: 0.3, duration: 0.5 }} 
      className="clay-card p-6"
    >
      <div className="flex items-center justify-between mb-5 border-b border-[var(--color-border)] pb-3">
        <h3 className="text-sm font-bold text-[var(--color-text-primary)]">Power-Ups</h3>
        <Link href="/store" className="btn-primary px-3 py-1.5 text-xs gap-1.5">
          <ShoppingBag size={12} /> Store
        </Link>
      </div>
      <div className="grid grid-cols-5 gap-3">
        {powerUps.map((pu, i) => (
          <motion.div 
            key={pu.id} 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 + i * 0.05 }}
            whileHover={{ y: -4, rotate: i % 2 === 0 ? 1 : -1 }}
            className="flex flex-col items-center gap-2 p-3.5 border border-[var(--color-border)] bg-[var(--color-surface)] rounded-2xl cursor-pointer shadow-sm hover:shadow-md hover:border-[var(--color-primary-muted)] transition-all relative group"
            title={`${pu.name}: ${pu.description}`}
          >
            <span className="text-2xl group-hover:scale-110 transition-transform">{pu.icon}</span>
            <span className="text-[10px] font-semibold text-[var(--color-text-secondary)] w-full text-center truncate">{pu.name.split(' ')[0]}</span>
            <div 
              className="absolute -top-2 -right-2 w-5 h-5 border border-[var(--color-border)] rounded-full font-bold text-[10px] flex items-center justify-center shadow-sm"
              style={{ 
                background: pu.owned > 0 ? 'var(--color-primary-subtle)' : 'var(--color-surface-secondary)', 
                color: pu.owned > 0 ? 'var(--color-primary)' : 'var(--color-text-muted)' 
              }}
            >
              {pu.owned}
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
