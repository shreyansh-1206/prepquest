'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { FileText, Users, HelpCircle, BarChart3, Clock, ChevronRight, Upload, Zap } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({ totalUsers: 0, activeQuizzes: 0, totalQuestions: 0 });
  const [recentQuestions, setRecentQuestions] = useState<any[]>([]);
  const [recentAttempts, setRecentAttempts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function loadData() {
      const [{ count: usersCount }, { count: quizzesCount }, { count: questionsCount }, { data: questions }, { data: attempts }] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student').eq('onboarding_complete', true),
        supabase.from('quizzes').select('*', { count: 'exact', head: true }).eq('status', 'active'),
        supabase.from('questions').select('*', { count: 'exact', head: true }),
        supabase.from('questions').select('id, text, category, difficulty, status').order('created_at', { ascending: false }).limit(5),
        supabase.from('quiz_attempts').select('id, score, completed_at, student_id, quiz_id, quizzes(title), profiles(full_name)').order('completed_at', { ascending: false }).limit(5),
      ]);
      setStats({ totalUsers: usersCount || 0, activeQuizzes: quizzesCount || 0, totalQuestions: questionsCount || 0 });
      if (questions) setRecentQuestions(questions);
      if (attempts) setRecentAttempts(attempts);
      setLoading(false);
    }
    loadData();
  }, []);

  const kpis = [
    { label: 'Enrolled Students',  value: stats.totalUsers.toLocaleString(),       icon: Users,       color: 'var(--color-primary)', href: '/admin/users' },
    { label: 'Active Quizzes',     value: stats.activeQuizzes.toLocaleString(),    icon: FileText,    color: 'var(--color-success)', href: '/admin/quizzes' },
    { label: 'Question Ingested',  value: stats.totalQuestions.toLocaleString(),   icon: HelpCircle,  color: 'var(--color-warning)', href: '/admin/questions' },
    { label: 'Platform Analytics', value: 'View →',                                icon: BarChart3,   color: 'var(--color-info)', href: '/admin/users' },
  ];

  return (
    <AdminLayout role="admin">
      <div className="max-w-7xl mx-auto space-y-6 pb-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-extrabold mb-1 tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            Admin <span className="serif-italic font-normal">Management Console</span>
          </h1>
          <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>Configure proctored tests, ingest paper documents, and track student outcomes</p>
        </motion.div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi, i) => {
            const Icon = kpi.icon;
            return (
              <motion.div key={kpi.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
                <Link href={kpi.href}>
                  <div className="p-5 saas-card-interactive">
                    <div className="w-8 h-8 flex items-center justify-center mb-3 shadow-sm" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-pill)' }}>
                      <Icon size={16} style={{ color: kpi.color }} />
                    </div>
                    <div className="text-2xl font-bold mb-0.5 mono-chip" style={{ color: 'var(--color-text-primary)' }}>{loading ? '—' : kpi.value}</div>
                    <div className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>{kpi.label}</div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Quick Actions */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="p-6 saas-card">
            <h3 className="text-sm font-bold tracking-tight mb-4" style={{ color: 'var(--color-text-primary)' }}>Administrative Actions</h3>
            <div className="space-y-2">
              {[
                { label: 'AI Upload & Extract',  icon: Upload,     href: '/admin/upload',    desc: 'Extract MCQs from paper PDFs',  color: 'var(--color-primary)' },
                { label: 'Manage Quizzes',        icon: Zap,        href: '/admin/quizzes',   desc: `${stats.activeQuizzes} active test modules`,  color: 'var(--color-success)' },
                { label: 'Question Bank',         icon: HelpCircle, href: '/admin/questions', desc: `${stats.totalQuestions} questions cataloged`, color: 'var(--color-warning)' },
                { label: 'Student Performance',   icon: Users,      href: '/admin/users',     desc: `${stats.totalUsers} students active`,   color: 'var(--color-info)' },
              ].map(item => {
                const Icon = item.icon;
                return (
                  <Link key={item.label} href={item.href}>
                    <div className="flex items-center gap-3 p-3 rounded-full transition-all duration-150 cursor-pointer hover:bg-[var(--color-surface-secondary)]">
                      <div className="w-8 h-8 flex items-center justify-center shadow-sm" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-pill)' }}>
                        <Icon size={15} style={{ color: item.color }} />
                      </div>
                      <div className="flex-1">
                        <div className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>{item.label}</div>
                        <div className="text-[11px] font-medium" style={{ color: 'var(--color-text-muted)' }}>{loading ? '—' : item.desc}</div>
                      </div>
                      <ChevronRight size={14} style={{ color: 'var(--color-text-muted)' }} />
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.div>

          {/* Recent Quiz Attempts */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="p-6 saas-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>Recent Attempts</h3>
              <Link href="/admin/users"><span className="text-xs font-bold mono-chip" style={{ color: 'var(--color-primary)' }}>View all →</span></Link>
            </div>
            <div className="space-y-2.5">
              {loading ? (
                [...Array(3)].map((_, i) => <div key={i} className="skeleton h-12 rounded-2xl" />)
              ) : recentAttempts.length === 0 ? (
                <div className="text-center py-6">
                  <Clock size={22} className="mx-auto mb-2" style={{ color: 'var(--color-text-muted)' }} />
                  <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>No student attempts recorded</p>
                </div>
              ) : recentAttempts.map((a: any) => (
                <div key={a.id} className="flex items-center gap-3 p-3" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                  <div className="w-7 h-7 flex items-center justify-center text-xs font-bold text-white flex-shrink-0 shadow-sm"
                    style={{ background: 'var(--color-primary)', borderRadius: 'var(--radius-pill)' }}>
                    {(a.profiles?.full_name || '?')[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold truncate" style={{ color: 'var(--color-text-primary)' }}>{a.profiles?.full_name || 'Student'}</p>
                    <p className="text-[11px] font-medium truncate" style={{ color: 'var(--color-text-muted)' }}>{(a.quizzes as any)?.title || 'Quiz'}</p>
                  </div>
                  <span className="text-xs font-extrabold mono-chip flex-shrink-0" style={{ color: a.score >= 70 ? 'var(--color-success)' : a.score >= 50 ? 'var(--color-warning)' : 'var(--color-danger)' }}>
                    {a.score}%
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Recent Questions */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="p-6 saas-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>Question Feed</h3>
              <Link href="/admin/questions"><span className="text-xs font-bold mono-chip" style={{ color: 'var(--color-primary)' }}>View all →</span></Link>
            </div>
            <div className="space-y-2.5">
              {loading ? (
                [...Array(3)].map((_, i) => <div key={i} className="skeleton h-12 rounded-2xl" />)
              ) : recentQuestions.length === 0 ? (
                <div className="text-center py-6">
                  <HelpCircle size={22} className="mx-auto mb-2" style={{ color: 'var(--color-text-muted)' }} />
                  <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>No questions in bank</p>
                </div>
              ) : recentQuestions.map(q => (
                <div key={q.id} className="p-3" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                  <p className="text-xs font-bold truncate mb-1.5" style={{ color: 'var(--color-text-primary)' }}>{q.text}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] px-2 py-0.5 font-bold capitalize mono-chip" style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)', borderRadius: 'var(--radius-pill)' }}>{q.category}</span>
                    <span className="text-[10px] px-2 py-0.5 font-bold capitalize mono-chip" style={{ background: q.status === 'active' ? 'var(--color-success-subtle)' : 'var(--color-warning-subtle)', color: q.status === 'active' ? 'var(--color-success)' : 'var(--color-warning)', borderRadius: 'var(--radius-pill)' }}>{q.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </AdminLayout>
  );
}
