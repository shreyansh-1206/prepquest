'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis,
  ResponsiveContainer
} from 'recharts';
import { skillRadarData } from '@/lib/mock-data/dashboard';

export default function SkillRadar() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.5 }}
      className="glass-card p-5"
    >
      <h3 className="text-sm font-semibold mb-1">Skill Radar</h3>
      <p className="text-[10px] text-slate-500 mb-3">Your proficiency across areas</p>
      <div className="h-[220px]">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={skillRadarData} cx="50%" cy="50%" outerRadius="72%">
            <PolarGrid stroke="rgba(139,92,246,0.12)" />
            <PolarAngleAxis
              dataKey="skill"
              tick={{ fill: '#94a3b8', fontSize: 10 }}
            />
            <Radar
              name="Skills"
              dataKey="score"
              stroke="#8b5cf6"
              fill="url(#radarGradient)"
              fillOpacity={0.3}
              strokeWidth={2}
            />
            <defs>
              <linearGradient id="radarGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8b5cf6" stopOpacity={0.6} />
                <stop offset="100%" stopColor="#06b6d4" stopOpacity={0.2} />
              </linearGradient>
            </defs>
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
