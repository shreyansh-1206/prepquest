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
      className="clay-card p-6"
    >
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-bold text-[var(--color-text-primary)]">Weekly Progress</h3>
        <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full shadow-sm">
          <TrendingUp size={12} className="text-emerald-600" />
          <span className="text-[10px] font-bold text-emerald-600">+12% Trend</span>
        </div>
      </div>
      <p className="text-xs text-[var(--color-text-muted)] font-medium mb-6">{total} questions solved • {avg}/day avg</p>

      <div className="h-[200px] border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4 rounded-2xl">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={weeklyProgressData} barSize={28} barGap={4}>
            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--color-text-secondary)', fontSize: 10, fontWeight: 600 }}
            />
            <YAxis hide />
            <ReferenceLine y={15} stroke="var(--color-border)" strokeDasharray="4 4" strokeWidth={1.5} opacity={0.6} />
            <Bar dataKey="questions" radius={[6, 6, 0, 0]}>
              {weeklyProgressData.map((entry, i) => (
                <Cell
                  key={i}
                  fill={entry.questions >= entry.target ? 'var(--color-primary)' : 'var(--color-text-muted)'}
                  fillOpacity={entry.questions >= entry.target ? 1 : 0.25}
                  stroke="transparent"
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
