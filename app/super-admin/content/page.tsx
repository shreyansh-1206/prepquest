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
      <div className="max-w-5xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold font-display text-black flex items-center gap-2">
              <BookOpen size={24} strokeWidth={3} className="text-black" /> Content Performance
            </h1>
            <p className="text-sm font-bold font-mono text-black/60 mt-1">Track content metrics and identify top-performing materials</p>
          </div>
          <Link href="/super-admin/content/create-quiz" className="flex items-center gap-2 px-6 py-3 bg-[var(--secondary)] border-2 border-black rounded-none text-black text-sm font-bold shadow-[4px_4px_0px_#111111] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all">
            <Wand2 size={18} strokeWidth={3} /> Create Live Quiz
          </Link>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {contentStats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }} 
              className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_#111111] hover:bg-[var(--primary)] transition-colors group">
              <div className="text-2xl font-display font-bold text-black mb-1">{s.value}</div>
              <div className="text-[11px] text-black font-bold uppercase tracking-wider font-mono">{s.label}</div>
              <div className="text-[10px] text-black/80 font-bold mt-2 flex items-center gap-1 bg-black/5 px-1.5 py-0.5 border border-black/10 inline-block">
                <TrendingUp size={10} strokeWidth={3} className="text-green-600" /> {s.change}
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="bg-white border-4 border-black shadow-[8px_8px_0px_#111111] overflow-hidden">
          <div className="p-4 border-b-4 border-black bg-[var(--primary)]/10">
            <h3 className="text-base font-bold text-black uppercase tracking-tight">Top Performing Content</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b-2 border-black bg-black/5">
                  <th className="text-left px-4 py-4 text-[11px] text-black font-black uppercase tracking-widest font-mono">TITLE</th>
                  <th className="text-left px-4 py-4 text-[11px] text-black font-black uppercase tracking-widest font-mono">TYPE</th>
                  <th className="text-left px-4 py-4 text-[11px] text-black font-black uppercase tracking-widest font-mono">ATTEMPTS</th>
                  <th className="text-left px-4 py-4 text-[11px] text-black font-black uppercase tracking-widest font-mono text-right">SATISFACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black/5">
                {popularContent.map((c, i) => (
                  <motion.tr key={c.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + i * 0.04 }}
                    className="hover:bg-[var(--primary)]/10 transition-colors">
                    <td className="px-4 py-4 text-sm font-bold text-black">{c.title}</td>
                    <td className="px-4 py-4">
                      <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-1 border-2 border-black shadow-[2px_2px_0px_#111111] ${
                        c.type === 'Quiz' ? 'bg-[var(--secondary)] text-black' : 'bg-[var(--primary)] text-black'
                      }`}>
                        {c.type}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm font-mono font-bold text-black/80">{c.attempts.toLocaleString()}</td>
                    <td className="px-4 py-4 text-right">
                      <span className={`text-sm font-black font-mono ${c.satisfaction >= 90 ? 'text-green-600' : 'text-orange-600'}`}>
                        {c.satisfaction}%
                      </span>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
