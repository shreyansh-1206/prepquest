'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { TrendingUp, BookOpen, Wand2 } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const contentStats = [
  { label: 'Total Questions', value: '12,400', change: '+240 this week', color: '#8b5cf6' },
  { label: 'Total Quizzes', value: '186', change: '+8 this week', color: '#06b6d4' },
  { label: 'PDF Resources', value: '42', change: '+3 this month', color: '#10b981' },
  { label: 'Mock Interviews', value: '24', change: '+2 this month', color: '#f59e0b' },
];

export default function AdminContentPage() {
  return (
    <AdminLayout role="admin">
      <div className="max-w-5xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2"><BookOpen size={20} className="text-amber-400" /> Content Management</h1>
            <p className="text-sm text-slate-400">Manage quizzes, questions, and track content engagement</p>
          </div>
          <div className="flex gap-2">
            <Link href="/admin/upload" className="flex items-center gap-2 px-4 py-2.5 bg-black border-2 border-black rounded-none text-white text-sm font-black hover:shadow-[4px_4px_0px_#111111] transition-all uppercase tracking-widest">
              <Wand2 size={16} /> AI Upload
            </Link>
            <Link href="/admin/content/question-bank" className="flex items-center gap-2 px-4 py-2.5 bg-[#d1ff4d] border-2 border-black rounded-none text-black text-sm font-black hover:shadow-[4px_4px_0px_#111111] transition-all uppercase tracking-widest">
              <BookOpen size={16} /> Question Bank
            </Link>
            <Link href="/admin/test-builder" className="flex items-center gap-2 px-4 py-2.5 bg-[#b68cf2] border-2 border-black rounded-none text-black text-sm font-black hover:shadow-[4px_4px_0px_#111111] transition-all uppercase tracking-widest">
              <Wand2 size={16} /> Test Builder
            </Link>
          </div>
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
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Recent Quizzes</h3>
            <Link href="/admin/quizzes" className="text-[10px] text-cyan-400 hover:underline">
              View All Quizzes →
            </Link>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium uppercase">Title</th>
                <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium uppercase">Company</th>
                <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium uppercase">Code</th>
                <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium uppercase">Actions</th>
              </tr>
            </thead>
            <tbody>
              <QuizTable />
            </tbody>
          </table>
        </motion.div>
      </div>
    </AdminLayout>
  );
}

function QuizTable() {
  const [quizzes, setQuizzes] = React.useState<any[]>([]);
  const supabase = createClient();
  const router = useRouter();

  React.useEffect(() => {
    supabase.from('quizzes').select('*').order('created_at', { ascending: false }).limit(5)
      .then(({ data }) => data && setQuizzes(data));
  }, [supabase]);

  if (quizzes.length === 0) return (
    <tr><td colSpan={4} className="px-4 py-8 text-center text-xs text-slate-500">No quizzes found.</td></tr>
  );

  return (
    <>
      {quizzes.map((c, i) => (
        <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
          className="border-b border-white/[0.03] hover:bg-white/[0.02]">
          <td className="px-4 py-3 text-xs font-medium">{c.title}</td>
          <td className="px-4 py-3 text-xs text-slate-400 capitalize">{c.company || 'General'}</td>
          <td className="px-4 py-3 font-mono text-[10px] text-cyan-400">{c.join_code || '---'}</td>
          <td className="px-4 py-3 text-right space-x-2">
            <button 
              onClick={() => router.push(`/admin/quizzes/${c.id}/analytics`)}
              className="px-3 py-1 bg-cyan-500/10 hover:bg-cyan-500/20 rounded-lg text-[10px] text-cyan-400 transition-all border border-cyan-500/10"
            >
              Analytics
            </button>
            <button 
              onClick={() => router.push(`/admin/quizzes/${c.id}`)}
              className="px-3 py-1 bg-white/5 hover:bg-white/10 rounded-lg text-[10px] text-slate-300 transition-all border border-white/5"
            >
              Edit
            </button>
          </td>
        </motion.tr>
      ))}
    </>
  );
}
