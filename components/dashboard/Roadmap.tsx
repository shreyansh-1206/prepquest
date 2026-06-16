'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { roadmapMilestones } from '@/lib/mock-data/dashboard';
import { Check, Circle, Lock, Star } from 'lucide-react';

export default function Roadmap() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.65, duration: 0.5 }}
      className="clay-card p-6"
    >
      <h3 className="text-sm font-bold text-[var(--color-text-primary)] mb-1">Your Roadmap</h3>
      <p className="text-xs text-[var(--color-text-muted)] font-medium mb-6">Mastery Journey Path</p>

      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[14px] top-2 bottom-2 w-[3px] bg-[var(--color-border)] rounded-full pointer-events-none" />

        <div className="space-y-6">
          {roadmapMilestones.slice(0, 7).map((milestone, i) => {
            const isCompleted = milestone.status === 'completed';
            const isCurrent = milestone.status === 'current';
            const isUpcoming = milestone.status === 'upcoming';

            return (
              <motion.div
                key={milestone.id}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + i * 0.05 }}
                className="flex gap-5 relative group"
              >
                {/* Dot */}
                <div className={`w-8 h-8 rounded-full border flex items-center justify-center flex-shrink-0 z-10 transition-transform group-hover:scale-110 shadow-sm ${
                  isCompleted
                    ? 'bg-emerald-100 border-emerald-200 text-emerald-600'
                    : isCurrent
                    ? 'bg-amber-100 border-amber-200 text-amber-600 animate-pulse'
                    : 'bg-slate-50 border-[var(--color-border)] text-[var(--color-text-muted)]'
                }`}>
                  {isCompleted ? (
                    <Check size={14} strokeWidth={3} />
                  ) : isCurrent ? (
                    <Circle size={8} className="fill-current" />
                  ) : (
                    <Lock size={12} />
                  )}
                </div>

                {/* Content */}
                <div className={`flex-1 border border-[var(--color-border)] p-3.5 bg-[var(--color-surface)] rounded-2xl transition-all duration-200 ${
                  isCurrent ? 'shadow-3 border-[var(--color-primary-muted)]' : 'shadow-sm'
                } ${isUpcoming ? 'opacity-50 grayscale' : ''}`}>
                  <div className="flex items-center gap-3 mb-1">
                    <span className="text-xs font-bold text-[var(--color-text-primary)]">
                      {milestone.title}
                    </span>
                    {isCurrent && (
                      <span className="text-[9px] bg-amber-50 border border-amber-200 text-amber-700 px-2 py-0.5 rounded-full font-bold">
                        Live Now
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-[var(--color-text-secondary)] leading-tight mb-2">{milestone.description}</p>
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-1 bg-[var(--color-primary-subtle)] border border-[var(--color-primary-muted)] px-2 py-0.5 rounded-full shadow-sm">
                      <Star size={10} fill="currentColor" className="text-[var(--color-primary)]" />
                      <span className="text-[10px] font-bold text-[var(--color-primary)]">+{milestone.xpReward} XP</span>
                    </div>
                    {isCompleted && milestone.date && (
                      <span className="text-[10px] font-medium text-[var(--color-text-muted)]">{milestone.date}</span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
