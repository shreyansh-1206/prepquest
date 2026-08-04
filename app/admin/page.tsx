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
        supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student'),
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
    { label: 'Students',        value: stats.totalUsers.toLocaleString(),       icon: Users,       color: '#6D5DFC', href: '/admin/users' },
    { label: 'Active Quizzes',  value: stats.activeQuizzes.toLocaleString(),    icon: FileText,    color: '#22C55E', href: '/admin/quizzes' },
    { label: 'Questions',       value: stats.totalQuestions.toLocaleString(),   icon: HelpCircle,  color: '#F59E0B', href: '/admin/questions' },
    { label: 'Analytics',       value: 'View →',                                icon: BarChart3,   color: '#3B82F6', href: '/admin/users' },
  ];

  return (
    <AdminLayout role="admin">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>Admin Dashboard</h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Manage quizzes, track student performance, and upload content</p>
        </motion.div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi, i) => {
            const Icon = kpi.icon;
            return (
              <motion.div key={kpi.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
                <Link href={kpi.href}>
                  <div
                    className="p-5 transition-all duration-150"
                    style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}
                    onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-3)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
                    onMouseLeave={e => { e.currentTarget.style.boxShadow = 'var(--shadow-2)'; e.currentTarget.style.transform = 'none'; }}
                  >
                    <div className="w-9 h-9 flex items-center justify-center mb-3" style={{ background: `${kpi.color}12`, borderRadius: 'var(--radius-md)', border: `1px solid ${kpi.color}25` }}>
                      <Icon size={16} style={{ color: kpi.color }} />
                    </div>
                    <div className="text-2xl font-bold mb-0.5" style={{ color: 'var(--color-text-primary)' }}>{loading ? '—' : kpi.value}</div>
                    <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{kpi.label}</div>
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
            className="p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
            <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--color-text-primary)' }}>Quick Actions</h3>
            <div className="space-y-2">
              {[
                { label: 'AI Upload & Extract',  icon: Upload,     href: '/admin/upload',    desc: 'Extract MCQs from documents',  color: '#6D5DFC' },
                { label: 'Manage Quizzes',        icon: Zap,        href: '/admin/quizzes',   desc: `${stats.activeQuizzes} active quizzes`,  color: '#22C55E' },
                { label: 'Question Bank',         icon: HelpCircle, href: '/admin/questions', desc: `${stats.totalQuestions} questions total`, color: '#F59E0B' },
                { label: 'Student Performance',   icon: Users,      href: '/admin/users',     desc: `${stats.totalUsers} students enrolled`,   color: '#3B82F6' },
              ].map(item => {
                const Icon = item.icon;
                return (
                  <Link key={item.label} href={item.href}>
                    <div className="flex items-center gap-3 p-3 group transition-all duration-150" style={{ borderRadius: 'var(--radius-lg)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <div className="w-8 h-8 flex items-center justify-center" style={{ background: `${item.color}12`, borderRadius: 'var(--radius-sm)' }}>
                        <Icon size={15} style={{ color: item.color }} />
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{item.label}</div>
                        <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{loading ? '—' : item.desc}</div>
                      </div>
                      <ChevronRight size={14} style={{ color: 'var(--color-text-muted)' }} className="transition-transform duration-150 group-hover:translate-x-1" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.div>

          {/* Recent Quiz Attempts */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Recent Attempts</h3>
              <Link href="/admin/users"><span className="text-xs font-medium" style={{ color: 'var(--color-primary)' }}>View all →</span></Link>
            </div>
            <div className="space-y-3">
              {loading ? (
                [...Array(3)].map((_, i) => <div key={i} className="skeleton h-12 rounded-lg" />)
              ) : recentAttempts.length === 0 ? (
                <div className="text-center py-6">
                  <Clock size={22} className="mx-auto mb-2" style={{ color: 'var(--color-text-muted)' }} />
                  <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>No quiz attempts yet</p>
                </div>
              ) : recentAttempts.map((a: any) => (
                <div key={a.id} className="flex items-center gap-3 p-3" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                  <div className="w-8 h-8 flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                    style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-full)' }}>
                    {(a.profiles?.full_name || '?')[0].toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>{a.profiles?.full_name || 'Student'}</p>
                    <p className="text-xs truncate" style={{ color: 'var(--color-text-muted)' }}>{(a.quizzes as any)?.title || 'Quiz'}</p>
                  </div>
                  <span className="text-sm font-bold flex-shrink-0" style={{ color: a.score >= 70 ? 'var(--color-success)' : a.score >= 50 ? '#F59E0B' : 'var(--color-danger)' }}>
                    {a.score}%
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Recent Questions */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Recent Questions</h3>
              <Link href="/admin/questions"><span className="text-xs font-medium" style={{ color: 'var(--color-primary)' }}>View all →</span></Link>
            </div>
            <div className="space-y-3">
              {loading ? (
                [...Array(3)].map((_, i) => <div key={i} className="skeleton h-12 rounded-lg" />)
              ) : recentQuestions.length === 0 ? (
                <div className="text-center py-6">
                  <HelpCircle size={22} className="mx-auto mb-2" style={{ color: 'var(--color-text-muted)' }} />
                  <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>No questions yet — upload content to get started</p>
                </div>
              ) : recentQuestions.map(q => (
                <div key={q.id} className="p-3" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                  <p className="text-xs font-medium truncate mb-1.5" style={{ color: 'var(--color-text-primary)' }}>{q.text}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 capitalize" style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)', borderRadius: 'var(--radius-full)' }}>{q.category}</span>
                    <span className="text-xs px-2 py-0.5 capitalize" style={{ background: q.status === 'active' ? 'rgba(34,197,94,0.1)' : 'rgba(245,158,11,0.1)', color: q.status === 'active' ? 'var(--color-success)' : '#B45309', borderRadius: 'var(--radius-full)' }}>{q.status}</span>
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
