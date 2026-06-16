'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { interviewReadiness } from '@/lib/mock-data/dashboard';

export default function ReadinessScore() {
  const { score, label, breakdown } = interviewReadiness;
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 300);
    return () => clearTimeout(timer);
  }, [score]);

  const circumference = 2 * Math.PI * 48;

  const getSoftColor = (cat: string) => {
    const name = cat.toLowerCase();
    if (name.includes('verbal')) return 'var(--color-primary)';
    if (name.includes('quant') || name.includes('aptitude')) return '#3B82F6';
    if (name.includes('logical') || name.includes('reasoning')) return '#10B981';
    return '#8B5CF6';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 0.5 }}
      className="clay-card p-6"
    >
      <h3 className="text-sm font-bold text-[var(--color-text-primary)] mb-1">Interview Readiness</h3>
      <p className="text-xs text-[var(--color-text-muted)] font-medium mb-6">Global Preparedness Rating</p>

      <div className="flex items-center justify-center mb-8">
        <div className="relative w-36 h-36 flex items-center justify-center">
          <svg className="absolute inset-0 w-full h-full -rotate-90 p-1" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="48" fill="none" stroke="var(--color-surface-secondary)" strokeWidth="8" />
            <motion.circle
              cx="60" cy="60" r="48" fill="none" stroke="var(--color-primary)" strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: circumference * (1 - animatedScore / 100) }}
              transition={{ duration: 1.5, ease: 'easeOut', delay: 0.5 }}
            />
          </svg>
          <div className="relative flex flex-col items-center justify-center bg-[var(--color-surface)] border border-[var(--color-border)] w-24 h-24 rounded-full shadow-sm">
            <motion.span
              className="text-3xl font-bold text-[var(--color-text-primary)]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              {score}
            </motion.span>
            <span className="text-[10px] font-bold text-[var(--color-text-muted)] uppercase tracking-wider mt-0.5">{label}</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {breakdown.map(item => (
          <div key={item.category} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--color-text-secondary)]">{item.category}</span>
              <span className="text-xs font-bold text-[var(--color-text-primary)]">{item.score}%</span>
            </div>
            <div className="h-2 bg-[var(--color-surface-secondary)] border border-[var(--color-border)] rounded-full overflow-hidden relative">
              <motion.div
                className="h-full rounded-full"
                style={{ backgroundColor: getSoftColor(item.category) }}
                initial={{ width: 0 }}
                animate={{ width: `${item.score}%` }}
                transition={{ duration: 1, delay: 0.6, ease: 'easeOut' }}
              />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
