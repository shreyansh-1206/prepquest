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

  const circumference = 2 * Math.PI * 52;
  const scoreColor = score >= 80 ? '#10b981' : score >= 60 ? '#f59e0b' : '#f43f5e';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 0.5 }}
      className="glass-card p-5"
    >
      <h3 className="text-sm font-semibold mb-1">Interview Readiness</h3>
      <p className="text-[10px] text-slate-500 mb-4">Your overall preparedness</p>

      <div className="flex items-center justify-center mb-4">
        <div className="relative w-32 h-32">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(139,92,246,0.08)" strokeWidth="8" />
            <motion.circle
              cx="60" cy="60" r="52" fill="none" stroke={scoreColor} strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: circumference * (1 - animatedScore / 100) }}
              transition={{ duration: 1.5, ease: 'easeOut', delay: 0.5 }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              className="text-3xl font-bold"
              style={{ color: scoreColor }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              {score}
            </motion.span>
            <span className="text-[10px] text-slate-500">{label}</span>
          </div>
        </div>
      </div>

      <div className="space-y-2">
        {breakdown.map(item => (
          <div key={item.category} className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400 w-16 text-right">{item.category}</span>
            <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: item.color }}
                initial={{ width: 0 }}
                animate={{ width: `${item.score}%` }}
                transition={{ duration: 1, delay: 0.6, ease: 'easeOut' }}
              />
            </div>
            <span className="text-[10px] font-medium w-7 text-right" style={{ color: item.color }}>
              {item.score}
            </span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
