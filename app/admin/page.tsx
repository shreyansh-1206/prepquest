'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts';
import { TrendingUp, TrendingDown, FileText, Users, HelpCircle, BarChart3, Clock, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({ totalUsers: 0, activeQuizzes: 0, totalQuestions: 0 });
  const [recentQuestions, setRecentQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const categoryPerformance = [
    { category: 'Reading', avgScore: 72, color: '#6D5DFC' },
    { category: 'Sentence', avgScore: 58, color: '#3B82F6' },
    { category: 'Vocabulary', avgScore: 75, color: '#22C55E' },
    { category: 'Grammar', avgScore: 81, color: '#F59E0B' },
  ];

  const companyInsights = [
    { company: 'Google',    students: 1200, avgScore: 68, color: '#6D5DFC' },
    { company: 'Microsoft', students: 950,  avgScore: 72, color: '#3B82F6' },
    { company: 'Amazon',    students: 880,  avgScore: 65, color: '#F59E0B' },
  ];

  useEffect(() => {
    async function loadData() {
      const { count: usersCount }     = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      const { count: quizzesCount }   = await supabase.from('quizzes').select('*', { count: 'exact', head: true }).eq('status', 'active');
      const { count: questionsCount } = await supabase.from('questions').select('*', { count: 'exact', head: true });
      const { data: questions }       = await supabase.from('questions').select('*').order('created_at', { ascending: false }).limit(5);
      setStats({ totalUsers: usersCount || 0, activeQuizzes: quizzesCount || 0, totalQuestions: questionsCount || 0 });
      if (questions) setRecentQuestions(questions);
      setLoading(false);
    }
    loadData();
  }, []);

  const kpis = [
    { label: 'Total Users',      value: stats.totalUsers.toLocaleString(),      change: 5.2,  icon: Users,       color: '#6D5DFC' },
    { label: 'Active Quizzes',   value: stats.activeQuizzes.toLocaleString(),   change: 2.1,  icon: FileText,    color: '#22C55E' },
    { label: 'Total Questions',  value: stats.totalQuestions.toLocaleString(),  change: 1.5,  icon: HelpCircle,  color: '#F59E0B' },
    { label: 'Completion Rate',  value: '68%',                                  change: -1.2, icon: TrendingUp,  color: '#3B82F6' },
  ];

  const diffBadge = (change: number) => (
    <span className="flex items-center gap-1 px-2 py-0.5 text-xs font-semibold" style={{ background: change >= 0 ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', color: change >= 0 ? 'var(--color-success)' : 'var(--color-danger)', borderRadius: 'var(--radius-full)' }}>
      {change >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />} {Math.abs(change)}%
    </span>
  );

  return (
    <AdminLayout role="admin">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>Admin Dashboard</h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Manage content, track engagement, and monitor platform health</p>
        </motion.div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {kpis.map((kpi, i) => {
            const Icon = kpi.icon;
            return (
              <motion.div key={kpi.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04 }}
                className="p-5" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-9 h-9 flex items-center justify-center" style={{ background: `${kpi.color}12`, borderRadius: 'var(--radius-md)', border: `1px solid ${kpi.color}25` }}>
                    <Icon size={16} style={{ color: kpi.color }} />
                  </div>
                  {diffBadge(kpi.change)}
                </div>
                <div className="text-2xl font-bold mb-0.5" style={{ color: 'var(--color-text-primary)' }}>{loading ? '—' : kpi.value}</div>
                <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{kpi.label}</div>
              </motion.div>
            );
          })}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Category Bar Chart */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
            <h3 className="text-sm font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>Category Performance</h3>
            <p className="text-xs mb-5" style={{ color: 'var(--color-text-muted)' }}>Average scores by category</p>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryPerformance} barSize={36}>
                  <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 11 }} />
                  <YAxis hide />
                  <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '8px', fontSize: 12, boxShadow: 'var(--shadow-2)' }} />
                  <Bar dataKey="avgScore" radius={[6, 6, 0, 0]}>
                    {categoryPerformance.map((e, i) => <Cell key={i} fill={e.color} opacity={0.85} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Company Insights */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
            <h3 className="text-sm font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>Company Prep Insights</h3>
            <p className="text-xs mb-5" style={{ color: 'var(--color-text-muted)' }}>Students preparing by company</p>
            <div className="space-y-5">
              {companyInsights.map((c, i) => (
                <div key={c.company} className="flex items-center gap-4">
                  <div className="w-9 h-9 flex-shrink-0 flex items-center justify-center font-bold text-white text-sm" style={{ background: c.color, borderRadius: 'var(--radius-md)' }}>{c.company[0]}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{c.company}</span>
                      <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{c.students.toLocaleString()} students</span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-secondary)' }}>
                      <motion.div className="h-full rounded-full" style={{ background: c.color, opacity: 0.7 }}
                        initial={{ width: 0 }} animate={{ width: `${c.avgScore}%` }} transition={{ duration: 1, delay: 0.3 + i * 0.1 }} />
                    </div>
                  </div>
                  <span className="text-sm font-bold w-10 text-right" style={{ color: c.color }}>{c.avgScore}%</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Quick Actions */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
            <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--color-text-primary)' }}>Quick Actions</h3>
            <div className="space-y-2">
              {[
                { label: 'Add Questions',  icon: HelpCircle, href: '/admin/questions', count: `${stats.totalQuestions} total`, color: '#6D5DFC' },
                { label: 'Create Quiz',    icon: FileText,   href: '/admin/quizzes',   count: `${stats.activeQuizzes} active`, color: '#22C55E' },
                { label: 'View Students', icon: Users,      href: '/admin/users',     count: `${stats.totalUsers} users`,    color: '#F59E0B' },
                { label: 'Analytics',     icon: BarChart3,  href: '/admin/analytics', count: 'Live data',                    color: '#3B82F6' },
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
                        <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{loading ? '—' : item.count}</div>
                      </div>
                      <ChevronRight size={14} style={{ color: 'var(--color-text-muted)' }} className="transition-transform duration-150 group-hover:translate-x-1" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.div>

          {/* Recent Questions */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Recent Questions</h3>
              <Link href="/admin/questions"><span className="text-xs font-medium" style={{ color: 'var(--color-primary)' }}>View all →</span></Link>
            </div>
            <div className="space-y-3">
              {loading ? (
                [...Array(3)].map((_, i) => <div key={i} className="skeleton h-12 rounded-lg" />)
              ) : recentQuestions.map(q => (
                <div key={q.id} className="p-3 transition-colors" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                  <p className="text-xs font-medium truncate mb-1.5" style={{ color: 'var(--color-text-primary)' }}>{q.text}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2 py-0.5 capitalize" style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)', borderRadius: 'var(--radius-full)' }}>{q.category}</span>
                    <span className="text-xs px-2 py-0.5 capitalize" style={{ background: q.status === 'active' ? 'rgba(34,197,94,0.1)' : 'rgba(245,158,11,0.1)', color: q.status === 'active' ? 'var(--color-success)' : '#B45309', borderRadius: 'var(--radius-full)' }}>{q.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* System Events */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
            <h3 className="text-sm font-semibold mb-4" style={{ color: 'var(--color-text-primary)' }}>System Events</h3>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center" style={{ background: 'rgba(34,197,94,0.1)', borderRadius: 'var(--radius-md)' }}>
                <Clock size={14} style={{ color: 'var(--color-success)' }} />
              </div>
              <div>
                <p className="text-sm font-medium mb-0.5" style={{ color: 'var(--color-text-primary)' }}>Admin logged in</p>
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Just now · System</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </AdminLayout>
  );
}
