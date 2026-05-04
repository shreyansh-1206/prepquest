'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts';
import { TrendingUp, TrendingDown, FileText, Users, HelpCircle, BarChart3, Clock, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeQuizzes: 0,
    totalQuestions: 0,
  });
  const [recentQuestions, setRecentQuestions] = useState<any[]>([]);
  const [activityLog, setActivityLog] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  // Basic category mock until enough real data flows for avgScore
  const categoryPerformance = [
    { category: 'Aptitude', avgScore: 72, color: '#8b5cf6' },
    { category: 'Coding', avgScore: 58, color: '#06b6d4' },
    { category: 'Reasoning', avgScore: 75, color: '#10b981' },
    { category: 'Verbal', avgScore: 81, color: '#f59e0b' },
    { category: 'Technical', avgScore: 55, color: '#f43f5e' },
  ];

  // Basic company mock
  const companyInsights = [
    { company: 'Google', students: 1200, avgScore: 68, color: '#8b5cf6', logo: 'G' },
    { company: 'Microsoft', students: 950, avgScore: 72, color: '#06b6d4', logo: 'M' },
    { company: 'Amazon', students: 880, avgScore: 65, color: '#f59e0b', logo: 'A' },
  ];

  useEffect(() => {
    async function loadData() {
      // Fetch users
      const { count: usersCount } = await supabase.from('profiles').select('*', { count: 'exact', head: true });
      // Fetch quizzes
      const { count: quizzesCount } = await supabase.from('quizzes').select('*', { count: 'exact', head: true }).eq('status', 'active');
      // Fetch questions count
      const { count: questionsCount } = await supabase.from('questions').select('*', { count: 'exact', head: true });
      
      // Fetch recent questions
      const { data: questions } = await supabase.from('questions').select('*').order('created_at', { ascending: false }).limit(5);

      setStats({
        totalUsers: usersCount || 0,
        activeQuizzes: quizzesCount || 0,
        totalQuestions: questionsCount || 0,
      });

      if (questions) setRecentQuestions(questions);

      // Create a mock activity log since we don't have a dedicated audit log table yet
      setActivityLog([
        { action: 'Admin logged in', time: new Date().toLocaleTimeString(), user: 'System', type: 'system' }
      ]);
      
      setLoading(false);
    }
    loadData();
  }, [supabase]);

  const kpis = [
    { label: 'Total Users', value: stats.totalUsers.toLocaleString(), change: 5.2, icon: <Users className="text-purple-400" /> },
    { label: 'Active Quizzes', value: stats.activeQuizzes.toLocaleString(), change: 2.1, icon: <FileText className="text-emerald-400" /> },
    { label: 'Total Questions', value: stats.totalQuestions.toLocaleString(), change: 1.5, icon: <HelpCircle className="text-cyan-400" /> },
    { label: 'Completion Rate', value: '68%', change: -1.2, icon: <TrendingUp className="text-amber-400" /> }
  ];

  return (
    <AdminLayout role="admin">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold">Admin Dashboard</h1>
          <p className="text-sm text-slate-400">Manage content, track engagement, and monitor platform health</p>
        </motion.div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {kpis.map((kpi, i) => (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.04 }}
              className="glass-card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xl">{kpi.icon}</span>
                <div className={`flex items-center gap-0.5 text-[10px] font-medium ${kpi.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {kpi.change >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                  {Math.abs(kpi.change)}%
                </div>
              </div>
              <div className="text-lg font-bold">{loading ? '...' : kpi.value}</div>
              <div className="text-[10px] text-slate-500">{kpi.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Category Performance */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-1">Category Performance</h3>
            <p className="text-[10px] text-slate-500 mb-3">Average scores by category</p>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryPerformance} barSize={28}>
                  <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                  <YAxis hide />
                  <Tooltip contentStyle={{ background: '#1e2044', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 8, fontSize: 11, color: '#f1f5f9' }} />
                  <Bar dataKey="avgScore" radius={[6, 6, 0, 0]}>
                    {categoryPerformance.map((e, i) => <Cell key={i} fill={e.color} fillOpacity={0.7} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Company Insights */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-1">Company Prep Insights</h3>
            <p className="text-[10px] text-slate-500 mb-3">Students preparing by company</p>
            <div className="space-y-2.5">
              {companyInsights.map((c, i) => (
                <div key={c.company} className="flex items-center gap-3">
                  <span className="text-lg">{c.logo}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-medium">{c.company}</span>
                      <span className="text-[10px] text-slate-400">{c.students.toLocaleString()} students</span>
                    </div>
                    <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <motion.div className="h-full rounded-full" style={{ background: c.color }}
                        initial={{ width: 0 }} animate={{ width: `${c.avgScore}%` }}
                        transition={{ duration: 0.8, delay: 0.25 + i * 0.05 }} />
                    </div>
                  </div>
                  <span className="text-[10px] font-bold" style={{ color: c.color }}>{c.avgScore}%</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Quick Stats + Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Quick Links */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-3">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { label: 'Add Questions', icon: HelpCircle, href: '/admin/questions', count: `${stats.totalQuestions} total` },
                { label: 'Create Quiz', icon: FileText, href: '/admin/quizzes', count: `${stats.activeQuizzes} active` },
                { label: 'View Students', icon: Users, href: '/admin/users', count: `${stats.totalUsers} users` },
                { label: 'Analytics', icon: BarChart3, href: '/admin/analytics', count: 'Live data' },
              ].map((item, i) => (
                <Link key={item.label} href={item.href}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/5 transition-all group">
                  <item.icon size={16} className="text-slate-400" />
                  <div className="flex-1">
                    <div className="text-xs font-medium">{item.label}</div>
                    <div className="text-[9px] text-slate-500">{loading ? '...' : item.count}</div>
                  </div>
                  <ChevronRight size={12} className="text-slate-600 group-hover:text-white transition-colors" />
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Recent Questions */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">Recent Questions</h3>
              <Link href="/admin/questions" className="text-[10px] text-purple-400">View All</Link>
            </div>
            <div className="space-y-2">
              {loading ? <div className="text-xs text-slate-500 text-center py-4">Loading...</div> : 
               recentQuestions.map(q => (
                <div key={q.id} className="p-2.5 rounded-lg bg-white/[0.02] border border-white/5">
                  <p className="text-[11px] text-slate-300 truncate mb-1">{q.text}</p>
                  <div className="flex items-center gap-2 text-[9px] text-slate-500">
                    <span className="capitalize">{q.category}</span>
                    <span>·</span>
                    <span className={q.status === 'active' ? 'text-emerald-400' : q.status === 'draft' ? 'text-amber-400' : 'text-slate-500'}>{q.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Activity Log */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-3">Activity Log</h3>
            <div className="space-y-3">
              {activityLog.map((log, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={`w-2 h-2 rounded-full mt-1.5 ${
                      log.type === 'content' ? 'bg-purple-400' : log.type === 'system' ? 'bg-cyan-400' :
                      log.type === 'config' ? 'bg-amber-400' : 'bg-rose-400'
                    }`} />
                    {i < activityLog.length - 1 && <div className="w-px flex-1 bg-white/5 mt-1" />}
                  </div>
                  <div className="flex-1 pb-3">
                    <p className="text-[11px] text-slate-300">{log.action}</p>
                    <div className="flex items-center gap-2 text-[9px] text-slate-500 mt-0.5">
                      <Clock size={8} /> {log.time} · {log.user}
                    </div>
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
