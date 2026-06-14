'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { aiRecommendations } from '@/lib/mock-data/game';
import { Sparkles, ArrowRight } from 'lucide-react';
import Link from 'next/link';

const priorityConfig = {
  high:   { bg: 'rgba(239,68,68,0.08)',  color: 'var(--color-danger)', label: 'High' },
  medium: { bg: 'rgba(245,158,11,0.08)', color: '#B45309',             label: 'Medium' },
  low:    { bg: 'rgba(34,197,94,0.08)',  color: '#16A34A',             label: 'Low' },
};

export default function AIRecommendations() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 0.5 }}
      style={{
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-2)',
        padding: '24px',
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-8 h-8 flex items-center justify-center" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-sm)' }}>
          <Sparkles size={16} style={{ color: 'var(--color-primary)' }} />
        </div>
        <div>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>AI Coach</h3>
          <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Personalized recommendations</p>
        </div>
      </div>

      {/* Recommendations */}
      <div className="space-y-3">
        {aiRecommendations.map((rec, i) => {
          const priority = priorityConfig[rec.priority as keyof typeof priorityConfig] ?? priorityConfig.low;
          return (
            <motion.div key={rec.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.05 }}>
              <Link href={rec.href}>
                <div
                  className="flex items-start gap-3 p-3 group cursor-pointer transition-all duration-150"
                  style={{
                    background: 'var(--color-surface-secondary)',
                    borderRadius: 'var(--radius-lg)',
                    border: '1px solid var(--color-border)',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = 'var(--color-primary-subtle)';
                    e.currentTarget.style.borderColor = 'rgba(109,93,252,0.2)';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = 'var(--color-surface-secondary)';
                    e.currentTarget.style.borderColor = 'var(--color-border)';
                  }}
                >
                  <div className="text-xl flex-shrink-0 mt-0.5">{rec.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>{rec.title}</span>
                      <span
                        className="text-xs font-medium px-1.5 py-0.5"
                        style={{
                          background: priority.bg,
                          color: priority.color,
                          borderRadius: 'var(--radius-full)',
                          fontSize: '10px',
                        }}
                      >
                        {priority.label}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>{rec.description}</p>
                  </div>
                  <ArrowRight
                    size={15}
                    className="flex-shrink-0 mt-1 transition-transform duration-150 group-hover:translate-x-1"
                    style={{ color: 'var(--color-text-muted)' }}
                  />
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
