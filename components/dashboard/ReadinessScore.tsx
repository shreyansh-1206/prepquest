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

  const circumference = 2 * Math.PI * 50;
  const scoreColor = score >= 80 ? '#d1ff4d' : score >= 60 ? '#ffda4d' : '#ff6b6b';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 0.5 }}
      className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]"
    >
      <h3 className="text-sm font-black uppercase tracking-widest text-black mb-1">Interview Readiness</h3>
      <p className="text-[10px] font-black font-mono text-black/40 mb-6 uppercase tracking-widest">Global Preparedness Rating</p>

      <div className="flex items-center justify-center mb-8">
        <div className="relative w-36 h-36 border-4 border-black bg-black/5 flex items-center justify-center rotate-[-2deg] shadow-[4px_4px_0px_#111111]">
          <svg className="absolute inset-0 w-full h-full -rotate-90 p-2" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" fill="none" stroke="#000" strokeWidth="12" className="opacity-10" />
            <motion.circle
              cx="60" cy="60" r="50" fill="none" stroke="black" strokeWidth="12"
              strokeLinecap="butt"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: circumference * (1 - animatedScore / 100) }}
              transition={{ duration: 1.5, ease: 'easeOut', delay: 0.5 }}
            />
          </svg>
          <div className="relative flex flex-col items-center justify-center bg-white border-2 border-black w-24 h-24 shadow-[2px_2px_0px_#111111] rotate-[2deg]">
            <motion.span
              className="text-4xl font-black font-display text-black"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
            >
              {score}
            </motion.span>
            <span className="text-[8px] font-black text-black/50 uppercase tracking-widest font-mono mt-1">{label}</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {breakdown.map(item => (
          <div key={item.category} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-black uppercase tracking-tight">{item.category}</span>
              <span className="text-[10px] font-black font-mono text-black/60">{item.score}%</span>
            </div>
            <div className="h-3 bg-black/10 border-2 border-black relative overflow-hidden">
              <motion.div
                className="h-full border-r-2 border-black"
                style={{ backgroundColor: item.color }}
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
