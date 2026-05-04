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
      className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]"
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-black uppercase tracking-widest text-black">Weekly Progress</h3>
        <div className="flex items-center gap-1.5 bg-[var(--secondary)] border-2 border-black px-2 py-0.5 shadow-[2px_2px_0px_#111111]">
          <TrendingUp size={12} strokeWidth={3} className="text-black" />
          <span className="text-[10px] font-black uppercase tracking-tighter text-black">+12% TREND</span>
        </div>
      </div>
      <p className="text-[10px] font-black font-mono text-black/50 mb-6 uppercase tracking-widest">{total} QUESTIONS SOLVED · {avg}/DAY AVG</p>

      <div className="h-[200px] border-2 border-black bg-black/5 p-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weeklyProgressData} barSize={28} barGap={4}>
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#000', fontSize: 10, fontWeight: 900 }}
            />
            <YAxis hide />
            <ReferenceLine y={15} stroke="#000" strokeDasharray="4 4" strokeWidth={2} opacity={0.2} />
            <Bar dataKey="questions">
              {weeklyProgressData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.questions >= entry.target ? 'var(--primary)' : '#000'}
                  fillOpacity={entry.questions >= entry.target ? 1 : 0.1}
                  stroke="#000"
                  strokeWidth={2}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
