'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { TrendingUp, BookOpen, Wand2, Plus, FileText, CheckCircle, Database } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function AdminContentPage() {
  const [stats, setStats] = useState({
    totalQuestions: 0,
    totalQuizzes: 0,
    pdfResources: 0,
    activeQuizzes: 0,
  });
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function loadContentStats() {
      try {
        const [
          { count: questionsCount },
          { count: quizzesCount },
          { count: pdfsCount },
          { count: activeCount }
        ] = await Promise.all([
          supabase.from('questions').select('*', { count: 'exact', head: true }),
          supabase.from('quizzes').select('*', { count: 'exact', head: true }),
          supabase.from('uploaded_files').select('*', { count: 'exact', head: true }),
          supabase.from('quizzes').select('*', { count: 'exact', head: true }).eq('status', 'active'),
        ]);

        setStats({
          totalQuestions: questionsCount || 0,
          totalQuizzes: quizzesCount || 0,
          pdfResources: pdfsCount || 0,
          activeQuizzes: activeCount || 0,
        });
      } catch (err) {
        console.error('Error fetching content stats:', err);
      } finally {
        setLoading(false);
      }
    }

    loadContentStats();
  }, [supabase]);

  const contentStats = [
    { label: 'Total Questions', value: loading ? '—' : stats.totalQuestions.toLocaleString(), icon: Database, color: 'var(--color-primary)' },
    { label: 'Total Quizzes', value: loading ? '—' : stats.totalQuizzes.toLocaleString(), icon: FileText, color: 'var(--color-warning)' },
    { label: 'PDF Ingested', value: loading ? '—' : stats.pdfResources.toLocaleString(), icon: Wand2, color: 'var(--color-success)' },
    { label: 'Active Assessments', value: loading ? '—' : stats.activeQuizzes.toLocaleString(), icon: CheckCircle, color: 'var(--color-ink)' },
  ];

  return (
    <AdminLayout role="admin">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <BookOpen size={24} style={{ color: 'var(--color-primary)' }} /> Content Hub
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Configure test blueprints, manage question banks, and review uploaded resources</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link href="/admin/upload" className="px-4 py-2.5 text-xs font-bold uppercase transition-colors flex items-center gap-1.5 border-2 border-[var(--color-border)]"
              style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)' }}>
              <Wand2 size={14} /> AI Ingest
            </Link>
            <Link href="/admin/questions" className="px-4 py-2.5 text-xs font-bold uppercase transition-colors flex items-center gap-1.5 border-2 border-[var(--color-border)]"
              style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)' }}>
              <BookOpen size={14} /> Question Bank
            </Link>
            <Link href="/admin/test-builder" className="btn-saas-primary px-5 py-2.5 text-xs gap-1.5">
              <Plus size={16} /> Test Builder
            </Link>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {contentStats.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }} className="p-5 saas-card">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-[10px] uppercase font-mono font-bold" style={{ color: 'var(--color-text-muted)' }}>{s.label}</div>
                  <Icon size={16} style={{ color: s.color }} />
                </div>
                <div className="text-2xl font-black font-mono" style={{ color: 'var(--color-text-primary)' }}>{s.value}</div>
              </motion.div>
            );
          })}
        </div>

        {/* Recent Quizzes Table */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="p-6 saas-card">
          <div className="flex items-center justify-between mb-4 pb-3 border-b-2 border-[var(--color-border)]">
            <h3 className="text-sm font-bold uppercase font-mono" style={{ color: 'var(--color-text-primary)' }}>Recent Quizzes</h3>
            <Link href="/admin/quizzes" className="text-xs font-bold hover:underline" style={{ color: 'var(--color-primary)' }}>
              View All Quizzes →
            </Link>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b-2 border-[var(--color-border)]">
                  <th className="text-left px-4 py-2 text-xs font-bold uppercase font-mono" style={{ color: 'var(--color-text-muted)' }}>Title</th>
                  <th className="text-left px-4 py-2 text-xs font-bold uppercase font-mono" style={{ color: 'var(--color-text-muted)' }}>Company</th>
                  <th className="text-left px-4 py-2 text-xs font-bold uppercase font-mono" style={{ color: 'var(--color-text-muted)' }}>Code</th>
                  <th className="text-right px-4 py-2 text-xs font-bold uppercase font-mono" style={{ color: 'var(--color-text-muted)' }}>Actions</th>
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
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    supabase.from('quizzes').select('*').order('created_at', { ascending: false }).limit(5)
      .then(({ data }) => {
        if (data) setQuizzes(data);
        setLoading(false);
      });
  }, [supabase]);

  if (loading) {
    return (
      <tr><td colSpan={4} className="px-4 py-8 text-center text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>Loading quizzes...</td></tr>
    );
  }

  if (quizzes.length === 0) return (
    <tr><td colSpan={4} className="px-4 py-8 text-center text-xs font-mono" style={{ color: 'var(--color-text-muted)' }}>No quizzes created yet. Use Test Builder to create one.</td></tr>
  );

  return (
    <>
      {quizzes.map((c, i) => (
        <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
          className="border-b border-[var(--color-border-subtle)] hover:bg-[var(--color-surface-secondary)]">
          <td className="px-4 py-3 text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>{c.title}</td>
          <td className="px-4 py-3 text-xs font-medium capitalize" style={{ color: 'var(--color-text-secondary)' }}>{c.company || 'General'}</td>
          <td className="px-4 py-3 font-mono text-xs uppercase font-bold" style={{ color: 'var(--color-primary)' }}>{c.join_code || '---'}</td>
          <td className="px-4 py-3 text-right space-x-2">
            <button 
              onClick={() => router.push(`/admin/quizzes/${c.id}/analytics`)}
              className="px-3 py-1 text-[10px] font-bold uppercase border border-[var(--color-border)] cursor-pointer"
              style={{ background: 'var(--color-secondary)', color: '#111111' }}
            >
              Analytics
            </button>
            <button 
              onClick={() => router.push(`/admin/test-builder?id=${c.id}`)}
              className="px-3 py-1 text-[10px] font-bold uppercase border border-[var(--color-border)] cursor-pointer"
              style={{ background: 'var(--color-surface)', color: 'var(--color-text-primary)' }}
            >
              Edit
            </button>
          </td>
        </motion.tr>
      ))}
    </>
  );
}
