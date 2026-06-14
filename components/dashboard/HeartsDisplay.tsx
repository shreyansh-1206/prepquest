'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useUser } from '@/lib/context/UserContext';
import { Heart, Clock, Plus } from 'lucide-react';

export default function HeartsDisplay() {
  const { profile } = useUser();
  const hearts = profile?.hearts ?? 5;
  const maxHearts = profile?.max_hearts ?? 5;
  const isFull = hearts >= maxHearts;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.5 }}
      style={{
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-2)',
        padding: '24px',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 flex items-center justify-center" style={{ background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-sm)' }}>
            <Heart size={15} style={{ color: 'var(--color-danger)', fill: 'var(--color-danger)' }} />
          </div>
          <div>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Hearts</h3>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{hearts}/{maxHearts} remaining</p>
          </div>
        </div>
        {!isFull && (
          <div
            className="flex items-center gap-1.5 px-2.5 py-1"
            style={{
              background: 'rgba(245,158,11,0.08)',
              borderRadius: 'var(--radius-full)',
              border: '1px solid rgba(245,158,11,0.2)',
            }}
          >
            <Clock size={11} style={{ color: '#F59E0B' }} />
            <span className="text-xs font-medium" style={{ color: '#B45309' }}>18m regen</span>
          </div>
        )}
      </div>

      {/* Hearts row */}
      <div className="flex items-center justify-center gap-3 py-4 mb-5" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)' }}>
        {Array.from({ length: maxHearts }).map((_, i) => (
          <motion.div
            key={i}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3 + i * 0.08 }}
          >
            <Heart
              size={28}
              strokeWidth={2}
              style={{
                color: i < hearts ? 'var(--color-danger)' : 'var(--color-border)',
                fill: i < hearts ? 'var(--color-danger)' : 'transparent',
                filter: i < hearts ? '0 2px 8px rgba(239,68,68,0.4)' : 'none',
              }}
            />
          </motion.div>
        ))}
      </div>

      {/* Description */}
      <p className="text-xs text-center mb-4" style={{ color: 'var(--color-text-muted)' }}>
        Wrong answers cost 1 heart. Run out and you must wait to regenerate.
      </p>

      {/* Refill button */}
      <button
        className="w-full flex items-center justify-center gap-2 py-2.5 font-medium text-sm transition-all duration-150"
        style={{
          background: 'rgba(239,68,68,0.08)',
          color: 'var(--color-danger)',
          border: '1px solid rgba(239,68,68,0.2)',
          borderRadius: 'var(--radius-md)',
        }}
        onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.14)'}
        onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
      >
        <Plus size={15} />
        Refill Hearts — 50 🪙
      </button>
    </motion.div>
  );
}
