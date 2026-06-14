'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { TrendingUp, BookOpen, Wand2, Plus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

const contentStats = [
  { label: 'Total Questions', value: '12,400', change: '+240 this week', color: '#8B5CF6' },
  { label: 'Total Quizzes', value: '186', change: '+8 this week', color: '#06B6D4' },
  { label: 'PDF Resources', value: '42', change: '+3 this month', color: '#10B981' },
  { label: 'Mock Interviews', value: '24', change: '+2 this month', color: '#F59E0B' },
];

export default function AdminContentPage() {
  return (
    <AdminLayout role="admin">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <BookOpen size={24} style={{ color: 'var(--color-primary)' }} /> Content Hub
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Configure test blueprints, add mock assessment entries, and manage question bank</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/admin/upload" className="px-4 py-2.5 text-xs font-semibold transition-colors flex items-center gap-1.5"
              style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-md)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--color-surface)'}>
              <Wand2 size={14} /> AI Ingest
            </Link>
            <Link href="/admin/questions" className="px-4 py-2.5 text-xs font-semibold transition-colors flex items-center gap-1.5"
              style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-md)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--color-surface)'}>
              <BookOpen size={14} /> Question Bank
            </Link>
            <Link href="/admin/test-builder" className="btn-primary px-5 py-2.5 text-xs gap-1.5">
              <Plus size={16} /> Test Builder
            </Link>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {contentStats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }} className="p-4"
              style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
              <div className="text-[10px] uppercase font-bold" style={{ color: 'var(--color-text-muted)' }}>{s.label}</div>
              <div className="text-lg font-bold mt-1" style={{ color: s.color }}>{s.value}</div>
              <div className="text-[9px] mt-2 flex items-center gap-0.5" style={{ color: 'var(--color-success)', fontWeight: 600 }}>
                <TrendingUp size={10} /> {s.change}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Recent Quizzes Table */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <div className="flex items-center justify-between mb-4 pb-3" style={{ borderBottom: '1px solid var(--color-border)' }}>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Recent Quizzes</h3>
            <Link href="/admin/quizzes" className="text-xs font-semibold hover:underline" style={{ color: 'var(--color-primary)' }}>
              View All Quizzes →
            </Link>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <th className="text-left px-4 py-2 text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>Title</th>
                  <th className="text-left px-4 py-2 text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>Company</th>
                  <th className="text-left px-4 py-2 text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>Code</th>
                  <th className="text-right px-4 py-2 text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                <QuizTable />
              </tbody>
            </table>
          </div>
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
    <tr><td colSpan={4} className="px-4 py-8 text-center text-xs" style={{ color: 'var(--color-text-muted)' }}>No quizzes found.</td></tr>
  );

  return (
    <>
      {quizzes.map((c, i) => (
        <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
          style={{ borderBottom: '1px solid var(--color-border)' }}
          className="hover:bg-slate-50 transition-colors">
          <td className="px-4 py-3 text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>{c.title}</td>
          <td className="px-4 py-3 text-xs capitalize" style={{ color: 'var(--color-text-secondary)' }}>{c.company || 'General'}</td>
          <td className="px-4 py-3 font-mono text-xs uppercase font-bold" style={{ color: 'var(--color-primary)' }}>{c.join_code || '---'}</td>
          <td className="px-4 py-3 text-right space-x-2">
            <button 
              onClick={() => router.push(`/admin/quizzes/${c.id}/analytics`)}
              className="px-3 py-1 text-[10px] font-semibold transition-colors"
              style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)', borderRadius: 'var(--radius-md)' }}
            >
              Analytics
            </button>
            <button 
              onClick={() => router.push(`/admin/test-builder?id=${c.id}`)}
              className="px-3 py-1 text-[10px] font-semibold transition-colors border"
              style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-md)' }}
            >
              Edit
            </button>
          </td>
        </motion.tr>
      ))}
    </>
  );
}
