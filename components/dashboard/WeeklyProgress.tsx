'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { weeklyProgressData } from '@/lib/mock-data/dashboard';
import { TrendingUp } from 'lucide-react';

export default function WeeklyProgress() {
  const total = weeklyProgressData.reduce((s, d) => s + d.questions, 0);
  const avg = Math.round(total / 7);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.5 }}
      className="glass-card p-5"
    >
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-sm font-semibold">Weekly Progress</h3>
        <div className="flex items-center gap-1 text-emerald-400">
          <TrendingUp size={12} />
          <span className="text-[10px] font-medium">+12% vs last week</span>
        </div>
      </div>
      <p className="text-[10px] text-slate-500 mb-3">{total} questions · {avg}/day avg</p>

      <div className="h-[180px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weeklyProgressData} barSize={24} barGap={4}>
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 11 }}
            />
            <YAxis hide />
            <ReferenceLine y={15} stroke="rgba(139,92,246,0.2)" strokeDasharray="4 4" />
            <Bar dataKey="questions" radius={[6, 6, 0, 0]}>
              {weeklyProgressData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.questions >= entry.target ? 'url(#barGradient)' : 'rgba(139,92,246,0.2)'}
                />
              ))}
            </Bar>
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#6366f1" />
              </linearGradient>
            </defs>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
