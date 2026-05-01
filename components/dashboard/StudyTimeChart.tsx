'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, ResponsiveContainer, Tooltip, Area, AreaChart } from 'recharts';
import { studyTimeData } from '@/lib/mock-data/dashboard';
import { Clock } from 'lucide-react';

export default function StudyTimeChart() {
  const totalMinutes = studyTimeData.reduce((s, d) => s + d.minutes, 0);
  const avgMinutes = Math.round(totalMinutes / studyTimeData.length);
  const totalHours = Math.round(totalMinutes / 60);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.7, duration: 0.5 }}
      className="glass-card p-5"
    >
      <div className="flex items-center justify-between mb-1">
        <h3 className="text-sm font-semibold">Study Time</h3>
        <div className="flex items-center gap-1 text-slate-400">
          <Clock size={12} />
          <span className="text-[10px]">{totalHours}h total</span>
        </div>
      </div>
      <p className="text-[10px] text-slate-500 mb-3">Daily study time · {avgMinutes} min avg</p>

      <div className="h-[160px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={studyTimeData.slice(-14)}>
            <defs>
              <linearGradient id="studyGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#06b6d4" stopOpacity={0.3} />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748b', fontSize: 9 }}
              interval={2}
              tickFormatter={(v) => v.split(' ')[1]}
            />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                background: '#1e2044',
                border: '1px solid rgba(139,92,246,0.2)',
                borderRadius: '8px',
                fontSize: '11px',
                color: '#f1f5f9',
              }}
              labelStyle={{ color: '#94a3b8' }}
              formatter={(value: unknown) => [`${value} min`, 'Study Time']}
            />
            <Area
              type="monotone"
              dataKey="minutes"
              stroke="#06b6d4"
              strokeWidth={2}
              fill="url(#studyGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
