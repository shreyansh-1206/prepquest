'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { FileText, BarChart3, Upload, TrendingUp, BookOpen, HelpCircle, Wand2, Plus } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/cn';

const contentStats = [
  { label: 'Total Questions', value: '12,400', change: '+240 this week', color: '#8b5cf6' },
  { label: 'Total Quizzes', value: '186', change: '+8 this week', color: '#06b6d4' },
  { label: 'PDF Resources', value: '42', change: '+3 this month', color: '#10b981' },
  { label: 'Mock Interviews', value: '24', change: '+2 this month', color: '#f59e0b' },
];

const popularContent = [
  { id: '1', title: 'TCS NQT 2026 Full Mock', type: 'Quiz', attempts: 3420, satisfaction: 92 },
  { id: '2', title: 'Probability & Statistics Guide', type: 'PDF', attempts: 2800, satisfaction: 88 },
  { id: '3', title: 'Amazon Coding Challenge', type: 'Quiz', attempts: 1280, satisfaction: 85 },
  { id: '4', title: 'Verbal Ability Master Class', type: 'PDF', attempts: 1100, satisfaction: 91 },
  { id: '5', title: 'System Design Interview Prep', type: 'PDF', attempts: 890, satisfaction: 94 },
];

export default function SuperAdminContentPage() {
  return (
    <AdminLayout role="super_admin">
      <div className="max-w-5xl mx-auto space-y-10">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border-b-8 border-black pb-8">
          <div>
            <h1 className="text-5xl font-black font-display text-black flex items-center gap-4 uppercase tracking-tighter leading-none">
              <BookOpen size={48} strokeWidth={4} className="text-black" /> Content Management
            </h1>
            <p className="text-xs font-black font-mono text-black/40 mt-3 uppercase tracking-[0.2em] bg-black/5 inline-block px-4 py-2 border-4 border-black">Manage Quizzes, Questions, and PDF Resources</p>
          </div>
          <Link href="/super-admin/content/create-quiz" className="flex items-center gap-3 px-8 py-5 bg-[var(--secondary)] border-4 border-black text-black text-sm font-black shadow-[8px_8px_0px_#000] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all uppercase tracking-widest">
            <Plus size={20} strokeWidth={4} /> Create New Quiz
          </Link>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {contentStats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }} 
              className="bg-white border-4 border-black p-8 shadow-[10px_10px_0px_#111111] hover:bg-black group transition-all hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none">
              <div className="text-4xl font-display font-black text-black group-hover:text-white mb-2 leading-none tracking-tighter">{s.value}</div>
              <div className="text-[11px] text-black/60 group-hover:text-white/40 font-black uppercase tracking-[0.15em] font-mono leading-none">{s.label}</div>
              <div className="mt-6 flex items-center gap-2">
                 <div className="text-[9px] text-black font-black uppercase tracking-widest bg-[var(--primary)] px-2 py-1 border-2 border-black shadow-[3px_3px_0px_#000] group-hover:bg-white transition-colors">
                    {s.change}
                 </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="bg-white border-4 border-black shadow-[16px_16px_0px_#111111] overflow-hidden">
          <div className="p-6 border-b-4 border-black bg-black text-white flex items-center justify-between">
            <h3 className="text-xl font-black uppercase tracking-widest">Popular Content</h3>
            <div className="text-[10px] font-black font-mono text-white/40 uppercase">Filter: Highest Engagement</div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b-4 border-black bg-black/5">
                  <th className="text-left px-8 py-6 text-[12px] text-black font-black uppercase tracking-[0.2em] font-mono border-r-4 border-black">Content Title</th>
                  <th className="text-left px-6 py-6 text-[12px] text-black font-black uppercase tracking-[0.2em] font-mono border-r-4 border-black">Category</th>
                  <th className="text-left px-6 py-6 text-[12px] text-black font-black uppercase tracking-[0.2em] font-mono border-r-4 border-black text-center">Total Attempts</th>
                  <th className="text-left px-6 py-6 text-[12px] text-black font-black uppercase tracking-[0.2em] font-mono border-r-4 border-black text-center">Success Rate</th>
                  <th className="text-center px-8 py-6 text-[12px] text-black font-black uppercase tracking-[0.2em] font-mono">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y-4 divide-black">
                {popularContent.map((c, i) => (
                  <motion.tr key={c.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + i * 0.04 }}
                    className="hover:bg-black hover:text-white transition-colors group">
                    <td className="px-8 py-5 text-sm font-black uppercase tracking-tight border-r-4 border-black group-hover:border-white transition-colors">{c.title}</td>
                    <td className="px-6 py-5 border-r-4 border-black group-hover:border-white transition-colors">
                      <span className={cn(
                        "text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 border-2 border-black shadow-[3px_3px_0px_#000] group-hover:bg-white group-hover:text-black",
                        c.type === 'Quiz' ? 'bg-[var(--secondary)]' : 'bg-[var(--primary)]'
                      )}>
                        {c.type}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-lg font-black font-mono text-black group-hover:text-white text-center border-r-4 border-black group-hover:border-white transition-colors">
                      {c.attempts.toLocaleString()}
                    </td>
                    <td className="px-6 py-5 text-center border-r-4 border-black group-hover:border-white transition-colors">
                       <span className={`text-xl font-black font-mono ${c.satisfaction >= 90 ? 'text-emerald-500' : 'text-amber-500'}`}>
                         {c.satisfaction}%
                       </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center gap-3">
                        {c.type === 'Quiz' && (
                          <Link href={`/quiz/${c.id}/leaderboard`} className="text-[10px] font-black uppercase bg-[var(--primary)] border-4 border-black px-4 py-2 shadow-[4px_4px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all text-black">
                            Leaderboard
                          </Link>
                        )}
                        <button className="text-[10px] font-black uppercase bg-white border-4 border-black px-4 py-2 shadow-[4px_4px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all text-black">
                          Edit
                        </button>
                      </div>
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
