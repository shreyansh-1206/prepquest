'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { FileSearch, BarChart3, Upload, Users, TrendingUp } from 'lucide-react';

export default function AdminResumePage() {
  return (
    <AdminLayout role="admin">
      <div className="max-w-5xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold flex items-center gap-2"><FileSearch size={20} className="text-cyan-400" /> Resume Analyzer Admin</h1>
          <p className="text-sm text-slate-400">Monitor resume analysis metrics and configure templates</p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Resumes Analyzed', value: '4,820', color: 'text-cyan-400' },
            { label: 'Avg Score', value: '68/100', color: 'text-amber-400' },
            { label: 'Today', value: '142', color: 'text-emerald-400' },
            { label: 'Top Issue', value: 'ATS Format', color: 'text-rose-400' },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }} className="glass-card p-4">
              <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
              <div className="text-[10px] text-slate-500">{s.label}</div>
            </motion.div>
          ))}
        </div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-3">Common Issues</h3>
          <div className="space-y-2.5">
            {[
              { issue: 'Poor ATS compatibility', pct: 45, color: '#f43f5e' },
              { issue: 'Missing quantified achievements', pct: 38, color: '#f59e0b' },
              { issue: 'No project links', pct: 32, color: '#8b5cf6' },
              { issue: 'Weak summary/objective', pct: 28, color: '#06b6d4' },
              { issue: 'Inconsistent formatting', pct: 22, color: '#10b981' },
            ].map((item, i) => (
              <div key={item.issue}>
                <div className="flex justify-between text-xs mb-0.5">
                  <span className="text-slate-300">{item.issue}</span>
                  <span className="text-slate-500">{item.pct}% of resumes</span>
                </div>
                <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div className="h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${item.pct}%` }}
                    transition={{ duration: 0.7, delay: 0.2 + i * 0.05 }} style={{ background: item.color }} />
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
