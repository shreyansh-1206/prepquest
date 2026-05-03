'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { FileText, BarChart3, Upload, TrendingUp, BookOpen, HelpCircle, Wand2 } from 'lucide-react';
import Link from 'next/link';

const contentStats = [
  { label: 'Total Questions', value: '12,400', change: '+240 this week', color: '#8b5cf6' },
  { label: 'Total Quizzes', value: '186', change: '+8 this week', color: '#06b6d4' },
  { label: 'PDF Resources', value: '42', change: '+3 this month', color: '#10b981' },
  { label: 'Mock Interviews', value: '24', change: '+2 this month', color: '#f59e0b' },
];

const popularContent = [
  { title: 'TCS NQT 2026 Full Mock', type: 'Quiz', attempts: 3420, satisfaction: 92 },
  { title: 'Probability & Statistics Guide', type: 'PDF', attempts: 2800, satisfaction: 88 },
  { title: 'Amazon Coding Challenge', type: 'Quiz', attempts: 1280, satisfaction: 85 },
  { title: 'Verbal Ability Master Class', type: 'PDF', attempts: 1100, satisfaction: 91 },
  { title: 'System Design Interview Prep', type: 'PDF', attempts: 890, satisfaction: 94 },
];

export default function SuperAdminContentPage() {
  return (
    <AdminLayout role="super_admin">
      <div className="max-w-5xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2"><BookOpen size={20} className="text-amber-400" /> Content Performance</h1>
            <p className="text-sm text-slate-400">Track content metrics and identify top-performing materials</p>
          </div>
          <Link href="/super-admin/content/create-quiz" className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-xl text-white text-sm font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all">
            <Wand2 size={16} /> Create Live Quiz
          </Link>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {contentStats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }} className="glass-card p-4">
              <div className="text-lg font-bold" style={{ color: s.color }}>{s.value}</div>
              <div className="text-[10px] text-slate-400">{s.label}</div>
              <div className="text-[9px] text-emerald-400 mt-0.5 flex items-center gap-0.5"><TrendingUp size={8} /> {s.change}</div>
            </motion.div>
          ))}
        </div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="glass-card overflow-hidden">
          <div className="p-4 border-b border-white/5">
            <h3 className="text-sm font-semibold">Top Performing Content</h3>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium">TITLE</th>
                <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium">TYPE</th>
                <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium">ATTEMPTS</th>
                <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium">SATISFACTION</th>
              </tr>
            </thead>
            <tbody>
              {popularContent.map((c, i) => (
                <motion.tr key={c.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + i * 0.04 }}
                  className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                  <td className="px-4 py-3 text-xs font-medium">{c.title}</td>
                  <td className="px-4 py-3"><span className={`text-[9px] px-2 py-0.5 rounded-full ${
                    c.type === 'Quiz' ? 'bg-cyan-500/15 text-cyan-400' : 'bg-purple-500/15 text-purple-400'
                  }`}>{c.type}</span></td>
                  <td className="px-4 py-3 text-xs text-slate-400">{c.attempts.toLocaleString()}</td>
                  <td className="px-4 py-3"><span className={`text-xs font-medium ${c.satisfaction >= 90 ? 'text-emerald-400' : 'text-amber-400'}`}>{c.satisfaction}%</span></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
