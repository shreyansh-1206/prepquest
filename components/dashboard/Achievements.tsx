'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { achievements } from '@/lib/mock-data/dashboard';
import { Trophy, ChevronRight } from 'lucide-react';

export default function Achievements() {
  const earned = achievements.filter(a => a.earned).length;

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
          <div className="w-8 h-8 flex items-center justify-center" style={{ background: 'rgba(245,158,11,0.1)', borderRadius: 'var(--radius-sm)' }}>
            <Trophy size={16} style={{ color: '#F59E0B' }} />
          </div>
          <div>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Achievements</h3>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{earned} of {achievements.length} unlocked</p>
          </div>
        </div>
        <button
          className="flex items-center gap-1 text-xs font-medium"
          style={{ color: 'var(--color-primary)' }}
        >
          View all <ChevronRight size={13} />
        </button>
      </div>

      {/* Achievement Grid */}
      <div className="grid grid-cols-4 gap-3">
        {achievements.slice(0, 8).map((achievement, i) => (
          <motion.div
            key={achievement.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25 + i * 0.04, duration: 0.3 }}
            whileHover={achievement.earned ? { scale: 1.08, y: -2 } : {}}
            className="flex flex-col items-center gap-2 p-3 cursor-default"
            style={{
              background: achievement.earned ? 'var(--color-surface-secondary)' : 'var(--color-surface-secondary)',
              borderRadius: 'var(--radius-lg)',
              border: `1px solid ${achievement.earned ? 'rgba(109,93,252,0.15)' : 'var(--color-border)'}`,
              opacity: achievement.earned ? 1 : 0.45,
              filter: achievement.earned ? 'none' : 'grayscale(100%)',
            }}
            title={`${achievement.title}: ${achievement.description}`}
          >
            <div className="text-2xl">{achievement.earned ? achievement.icon : '🔒'}</div>
            <span
              className="text-center leading-tight"
              style={{
                color: achievement.earned ? 'var(--color-text-secondary)' : 'var(--color-text-muted)',
                fontSize: '9px',
                fontWeight: 500,
              }}
            >
              {achievement.title}
            </span>
            {achievement.earned && (
              <div
                className="w-4 h-4 flex items-center justify-center"
                style={{
                  background: 'var(--color-success)',
                  borderRadius: 'var(--radius-full)',
                  marginTop: '-2px',
                }}
              >
                <span style={{ color: 'white', fontSize: '8px', fontWeight: 700 }}>✓</span>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
