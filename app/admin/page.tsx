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
    { label: 'Total Users', value: stats.totalUsers.toLocaleString(), change: 5.2, icon: <Users className="text-black" /> },
    { label: 'Active Quizzes', value: stats.activeQuizzes.toLocaleString(), change: 2.1, icon: <FileText className="text-black" /> },
    { label: 'Total Questions', value: stats.totalQuestions.toLocaleString(), change: 1.5, icon: <HelpCircle className="text-black" /> },
    { label: 'Completion Rate', value: '68%', change: -1.2, icon: <TrendingUp className="text-black" /> }
  ];

  return (
    <AdminLayout role="admin">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold font-display text-black">Admin Dashboard</h1>
          <p className="text-sm font-bold text-black/60 font-mono">Manage content, track engagement, and monitor platform health</p>
        </motion.div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {kpis.map((kpi, i) => (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.04 }}
              className="glass-card p-4">
              <div className="flex items-center justify-between mb-2 text-black">
                <span className="text-xl">{kpi.icon}</span>
                <div className={`flex items-center gap-0.5 text-[10px] font-bold border-2 border-black px-1.5 py-0.5 ${kpi.change >= 0 ? 'bg-[#d1ff4d]' : 'bg-[#ff6b6b]'}`}>
                  {kpi.change >= 0 ? <TrendingUp size={10} strokeWidth={3} /> : <TrendingDown size={10} strokeWidth={3} />}
                  {Math.abs(kpi.change)}%
                </div>
              </div>
              <div className="text-xl font-display font-bold text-black">{loading ? '...' : kpi.value}</div>
              <div className="text-[10px] text-black/60 font-bold uppercase tracking-wider">{kpi.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Category Performance */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="glass-card p-5">
            <h3 className="text-sm font-bold mb-1 text-black">Category Performance</h3>
            <p className="text-[10px] font-bold text-black/60 font-mono mb-3">Average scores by category</p>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryPerformance} barSize={28}>
                  <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: 'black', fontSize: 10, fontWeight: 'bold' }} />
                  <YAxis hide />
                  <Tooltip contentStyle={{ background: 'white', border: '2px solid black', borderRadius: 0, fontSize: 11, color: 'black', fontWeight: 'bold', boxShadow: '4px 4px 0px 0px rgba(17,17,17,1)' }} />
                  <Bar dataKey="avgScore">
                    {categoryPerformance.map((e, i) => <Cell key={i} fill={e.color} fillOpacity={0.7} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Company Insights */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="glass-card p-5">
            <h3 className="text-sm font-bold mb-1 text-black">Company Prep Insights</h3>
            <p className="text-[10px] font-bold font-mono text-black/60 mb-3">Students preparing by company</p>
            <div className="space-y-2.5">
              {companyInsights.map((c, i) => (
                <div key={c.company} className="flex items-center gap-3">
                  <span className="text-lg font-bold border-2 border-black w-8 h-8 flex items-center justify-center bg-white shadow-[2px_2px_0px_#111111] text-black">{c.logo}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs font-bold text-black">{c.company}</span>
                      <span className="text-[10px] font-bold text-black/60">{c.students.toLocaleString()} students</span>
                    </div>
                    <div className="h-2 bg-black/10 border border-black rounded-none overflow-hidden">
                      <motion.div className="h-full border-r border-black" style={{ background: c.color }}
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
            <h3 className="text-sm font-bold mb-3 text-black">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { label: 'Add Questions', icon: HelpCircle, href: '/admin/questions', count: `${stats.totalQuestions} total` },
                { label: 'Create Quiz', icon: FileText, href: '/admin/quizzes', count: `${stats.activeQuizzes} active` },
                { label: 'View Students', icon: Users, href: '/admin/users', count: `${stats.totalUsers} users` },
                { label: 'Analytics', icon: BarChart3, href: '/admin/analytics', count: 'Live data' },
              ].map((item, i) => (
                <Link key={item.label} href={item.href}
                  className="flex items-center gap-3 p-3 rounded-none bg-white border-2 border-black hover:bg-[var(--primary)] shadow-[2px_2px_0px_#111111] transition-all group">
                  <item.icon size={16} strokeWidth={3} className="text-black" />
                  <div className="flex-1">
                    <div className="text-xs font-bold text-black">{item.label}</div>
                    <div className="text-[9px] font-mono font-bold text-black/60">{loading ? '...' : item.count}</div>
                  </div>
                  <ChevronRight size={14} strokeWidth={3} className="text-black opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Recent Questions */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="glass-card p-5">
            <div className="flex items-center justify-between mb-3 text-black">
              <h3 className="text-sm font-bold">Recent Questions</h3>
              <Link href="/admin/questions" className="text-[10px] font-bold border-b-2 border-black hover:bg-[var(--primary)]">View All</Link>
            </div>
            <div className="space-y-2">
              {loading ? <div className="text-xs font-bold font-mono text-black/60 text-center py-4">Loading...</div> : 
               recentQuestions.map(q => (
                <div key={q.id} className="p-2.5 rounded-none bg-white border-2 border-black shadow-[2px_2px_0px_#111111]">
                  <p className="text-[11px] font-bold text-black truncate mb-1">{q.text}</p>
                  <div className="flex items-center gap-2 text-[9px] font-mono font-bold text-black/60">
                    <span className="capitalize">{q.category}</span>
                    <span>·</span>
                    <span className={q.status === 'active' ? 'text-[#84cc16]' : q.status === 'draft' ? 'text-[#eab308]' : 'text-black/60'}>{q.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Activity Log */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="glass-card p-5">
            <h3 className="text-sm font-bold mb-3 text-black">Activity Log</h3>
            <div className="space-y-3">
              {activityLog.map((log, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={`w-2.5 h-2.5 rounded-none border-2 border-black mt-1.5 ${
                      log.type === 'content' ? 'bg-[#b68cf2]' : log.type === 'system' ? 'bg-[#d1ff4d]' :
                      log.type === 'config' ? 'bg-[#ffda4d]' : 'bg-[#ff6b6b]'
                    }`} />
                    {i < activityLog.length - 1 && <div className="w-0.5 flex-1 bg-black mt-1" />}
                  </div>
                  <div className="flex-1 pb-3">
                    <p className="text-[11px] font-bold text-black">{log.action}</p>
                    <div className="flex items-center gap-2 text-[9px] font-bold font-mono text-black/60 mt-0.5">
                      <Clock size={8} strokeWidth={3} /> {log.time} · {log.user}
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
