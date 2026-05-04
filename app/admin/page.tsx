'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip } from 'recharts';
import { TrendingUp, TrendingDown, FileText, Users, HelpCircle, BarChart3, Clock, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/cn';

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
    { category: 'Aptitude', avgScore: 72, color: '#d1ff4d' },
    { category: 'Coding', avgScore: 58, color: '#b68cf2' },
    { category: 'Reasoning', avgScore: 75, color: '#ffda4d' },
    { category: 'Verbal', avgScore: 81, color: '#ff6b6b' },
    { category: 'Technical', avgScore: 55, color: '#06b6d4' },
  ];

  // Basic company mock
  const companyInsights = [
    { company: 'Google', students: 1200, avgScore: 68, color: '#b68cf2', logo: 'G' },
    { company: 'Microsoft', students: 950, avgScore: 72, color: '#06b6d4', logo: 'M' },
    { company: 'Amazon', students: 880, avgScore: 65, color: '#ffda4d', logo: 'A' },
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
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold font-display text-black">Admin Dashboard</h1>
          <p className="text-sm font-bold text-black/60 font-mono uppercase tracking-tight mt-1">Manage content, track engagement, and monitor platform health</p>
        </motion.div>

        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {kpis.map((kpi, i) => (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.04 }}
              className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111] hover:bg-[var(--primary)] transition-all group hover:translate-x-[-2px] hover:translate-y-[-2px]">
              <div className="flex items-center justify-between mb-4 text-black">
                <div className="p-2.5 border-4 border-black bg-white shadow-[4px_4px_0px_#000] group-hover:shadow-none transition-all">
                  {kpi.icon}
                </div>
                <div className={`flex items-center gap-1 text-[10px] font-black border-2 border-black px-2 py-1 shadow-[2px_2px_0px_#000] ${kpi.change >= 0 ? 'bg-[var(--primary)]' : 'bg-[#ff6b6b]'}`}>
                  {kpi.change >= 0 ? <TrendingUp size={12} strokeWidth={4} /> : <TrendingDown size={12} strokeWidth={4} />}
                  {Math.abs(kpi.change)}%
                </div>
              </div>
              <div className="text-3xl font-black font-mono text-black mb-1 tracking-tighter">{loading ? '...' : kpi.value}</div>
              <div className="text-[10px] text-black/60 font-black uppercase tracking-widest font-mono">{kpi.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Category Performance */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_#111111]">
            <h3 className="text-lg font-black text-black uppercase tracking-tight mb-1">Category Performance</h3>
            <p className="text-[10px] font-black text-black/40 font-mono mb-8 uppercase tracking-widest">Average scores by category</p>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryPerformance} barSize={40}>
                  <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: 'black', fontSize: 10, fontWeight: '900' }} />
                  <YAxis hide />
                  <Tooltip contentStyle={{ background: 'white', border: '4px solid black', borderRadius: 0, fontSize: 11, color: 'black', fontWeight: '900', boxShadow: '6px 6px 0px 0px rgba(17,17,17,1)' }} />
                  <Bar dataKey="avgScore">
                    {categoryPerformance.map((e, i) => <Cell key={i} fill={e.color} stroke="black" strokeWidth={4} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Company Insights */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_#111111]">
            <h3 className="text-lg font-black text-black uppercase tracking-tight mb-1">Company Prep Insights</h3>
            <p className="text-[10px] font-black font-mono text-black/40 mb-8 uppercase tracking-widest">Students preparing by company</p>
            <div className="space-y-6">
              {companyInsights.map((c, i) => (
                <div key={c.company} className="flex items-center gap-5">
                  <span className="text-2xl font-black border-4 border-black w-12 h-12 flex items-center justify-center bg-white shadow-[4px_4px_0px_#111111] text-black font-display rotate-[-3deg]">{c.logo}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-black text-black uppercase tracking-widest">{c.company}</span>
                      <span className="text-[10px] font-black text-black/40 font-mono tracking-widest">{c.students.toLocaleString()} STUDENTS</span>
                    </div>
                    <div className="h-4 bg-black/5 border-4 border-black rounded-none overflow-hidden relative">
                      <motion.div className="h-full border-r-4 border-black shadow-[2px_0px_0px_rgba(0,0,0,0.2)]" style={{ background: c.color }}
                        initial={{ width: 0 }} animate={{ width: `${c.avgScore}%` }}
                        transition={{ duration: 1, delay: 0.25 + i * 0.1 }} />
                    </div>
                  </div>
                  <span className="text-sm font-black font-mono w-12 text-right" style={{ color: c.color }}>{c.avgScore}%</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Quick Stats + Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Links */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_#111111]">
            <h3 className="text-lg font-black text-black uppercase tracking-tight mb-6">Quick Actions</h3>
            <div className="space-y-4">
              {[
                { label: 'Add Questions', icon: HelpCircle, href: '/admin/questions', count: `${stats.totalQuestions} total`, color: '#d1ff4d' },
                { label: 'Create Quiz', icon: FileText, href: '/admin/quizzes', count: `${stats.activeQuizzes} active`, color: '#b68cf2' },
                { label: 'View Students', icon: Users, href: '/admin/users', count: `${stats.totalUsers} users`, color: '#ffda4d' },
                { label: 'Analytics', icon: BarChart3, href: '/admin/analytics', count: 'Live data', color: '#ff6b6b' },
              ].map((item, i) => (
                <Link key={item.label} href={item.href}
                  className="flex items-center gap-4 p-5 rounded-none bg-white border-4 border-black hover:bg-[var(--primary)] shadow-[6px_6px_0px_#111111] hover:shadow-none hover:translate-x-[3px] hover:translate-y-[3px] transition-all group">
                  <div className="p-2.5 border-4 border-black bg-white group-hover:shadow-none transition-all shadow-[3px_3px_0px_#000]" style={{ background: item.color }}>
                    <item.icon size={20} strokeWidth={4} className="text-black" />
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-black text-black uppercase tracking-widest">{item.label}</div>
                    <div className="text-[10px] font-mono font-black text-black/40 uppercase tracking-widest">{loading ? '...' : item.count}</div>
                  </div>
                  <ChevronRight size={20} strokeWidth={4} className="text-black opacity-0 group-hover:opacity-100 transition-all group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          </motion.div>

          {/* Recent Questions */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_#111111]">
            <div className="flex items-center justify-between mb-6 text-black">
              <h3 className="text-lg font-black uppercase tracking-tight">Recent Activity</h3>
              <Link href="/admin/questions" className="text-[10px] font-black uppercase tracking-widest bg-[var(--primary)] border-2 border-black px-3 py-1 shadow-[3px_3px_0px_#111111] hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px] transition-all">View All</Link>
            </div>
            <div className="space-y-4">
              {loading ? <div className="text-xs font-black font-mono text-black/40 text-center py-12 uppercase tracking-widest animate-pulse">Fetching latest data...</div> : 
               recentQuestions.map(q => (
                <div key={q.id} className="p-5 rounded-none bg-white border-4 border-black shadow-[6px_6px_0px_#111111] hover:bg-black/5 transition-all cursor-pointer group">
                  <p className="text-xs font-black text-black truncate mb-3 uppercase tracking-tight group-hover:text-[var(--primary)] transition-colors">{q.text}</p>
                  <div className="flex items-center gap-3 text-[9px] font-mono font-black uppercase tracking-widest text-black/40">
                    <span className="bg-black text-white px-2 py-0.5 border-2 border-black">{q.category}</span>
                    <span className={cn(
                      "px-2 py-0.5 border-4 border-black shadow-[2px_2px_0px_#111111]",
                      q.status === 'active' ? 'bg-[var(--primary)] text-black' : 'bg-[var(--secondary)] text-black'
                    )}>{q.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Activity Log */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_#111111]">
            <h3 className="text-lg font-black mb-6 text-black uppercase tracking-tight">System Events</h3>
            <div className="space-y-6">
              {activityLog.map((log, i) => (
                <div key={i} className="flex gap-5">
                  <div className="flex flex-col items-center">
                    <div className={`w-5 h-5 border-4 border-black shadow-[3px_3px_0px_#000] rotate-45 ${
                      log.type === 'content' ? 'bg-[#b68cf2]' : log.type === 'system' ? 'bg-[#d1ff4d]' :
                      log.type === 'config' ? 'bg-[#ffda4d]' : 'bg-[#ff6b6b]'
                    }`} />
                    {i < activityLog.length - 1 && <div className="w-1.5 flex-1 bg-black mt-3 shadow-[1px_0px_0px_rgba(255,255,255,0.2)]" />}
                  </div>
                  <div className="flex-1 pb-6 border-b-4 border-black/10 last:border-0">
                    <p className="text-xs font-black text-black uppercase tracking-tighter leading-none mb-3">{log.action}</p>
                    <div className="flex items-center gap-3 text-[10px] font-black font-mono text-black/40 uppercase tracking-widest">
                      <Clock size={12} strokeWidth={4} /> {log.time} · {log.user}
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
