'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { Users, Shield, BookOpen, Crown, Activity, HelpCircle, Loader2, ChevronRight, Settings } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/cn';

export default function SuperAdminPage() {
  const supabase = createClient();
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeQuizzes: 0,
    totalQuestions: 0,
    adminUsers: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      const [
        { count: users },
        { count: quizzes },
        { count: questions },
        { count: admins }
      ] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('quizzes').select('*', { count: 'exact', head: true }).eq('status', 'active'),
        supabase.from('questions').select('*', { count: 'exact', head: true }),
        supabase.from('profiles').select('*', { count: 'exact', head: true }).in('role', ['admin', 'super_admin'])
      ]);

      setStats({
        totalUsers: users || 0,
        activeQuizzes: quizzes || 0,
        totalQuestions: questions || 0,
        adminUsers: admins || 0
      });
      setLoading(false);
    }
    loadStats();
  }, [supabase]);

  const kpis = [
    { label: 'Total Users', value: stats.totalUsers, icon: <Users size={24} strokeWidth={4} className="text-black" />, color: '#b68cf2' },
    { label: 'Active Quizzes', value: stats.activeQuizzes, icon: <Activity size={24} strokeWidth={4} className="text-black" />, color: '#ffda4d' },
    { label: 'Admin Staff', value: stats.adminUsers, icon: <Shield size={24} strokeWidth={4} className="text-black" />, color: '#ff6b6b' },
    { label: 'Total Questions', value: stats.totalQuestions, icon: <HelpCircle size={24} strokeWidth={4} className="text-black" />, color: '#d1ff4d' },
  ];

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b-8 border-black pb-8">
          <div>
            <h1 className="text-6xl font-black font-display text-black flex items-center gap-4 uppercase tracking-tighter leading-none">
              <Crown size={56} className="text-black" strokeWidth={5} /> Command Center
            </h1>
            <p className="text-xs font-black font-mono text-black/40 mt-3 uppercase tracking-[0.2em] bg-black/5 inline-block px-4 py-2 border-4 border-black shadow-[4px_4px_0px_#000]">Platform Master Control — Real-time Pulse [ACTIVE]</p>
          </div>
          <div className="flex gap-4">
             <div className="bg-black text-[var(--primary)] border-4 border-black px-6 py-4 shadow-[6px_6px_0px_#000] flex flex-col justify-center">
                <span className="text-[10px] font-black uppercase text-white/40 leading-none mb-1">Status</span>
                <span className="text-xs font-black uppercase text-white leading-none">All Systems GO</span>
             </div>
          </div>
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center justify-center p-32 space-y-6">
            <Loader2 className="animate-spin text-black" size={64} strokeWidth={4} />
            <span className="text-xs font-black font-mono uppercase tracking-widest">Decoding Stream...</span>
          </div>
        ) : (
          <>
            {/* 4 KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {kpis.map((kpi, i) => (
                <motion.div key={kpi.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                  className="bg-white border-4 border-black p-8 hover:bg-black group shadow-[12px_12px_0px_#111111] transition-all hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none">
                  <div className="flex items-center justify-between mb-8">
                    <div className="p-4 border-4 border-black shadow-[4px_4px_0px_#000] group-hover:shadow-none group-hover:bg-white transition-all" style={{ background: kpi.color }}>{kpi.icon}</div>
                  </div>
                  <div className="text-5xl font-black font-mono mb-2 text-black group-hover:text-white tracking-tighter leading-none">{kpi.value.toLocaleString()}</div>
                  <div className="text-[10px] text-black/60 group-hover:text-white/40 font-black uppercase tracking-[0.2em] font-mono">{kpi.label}</div>
                </motion.div>
              ))}
            </div>

            {/* Content Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              <div className="bg-white border-4 border-black p-10 shadow-[16px_16px_0px_var(--primary)] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all">
                <h3 className="text-3xl font-black text-black mb-8 flex items-center gap-4 uppercase tracking-tighter border-b-4 border-black pb-4">
                  <BookOpen size={32} strokeWidth={4} className="text-black" /> Archive & Logic
                </h3>
                <p className="text-sm font-black font-mono text-black/60 mb-10 leading-relaxed uppercase tracking-tight">
                  The infrastructure currently supports <span className="bg-[var(--primary)] text-black px-3 py-1 border-2 border-black font-black">{stats.totalQuestions} validated units</span> distributed across <span className="bg-[var(--secondary)] text-black px-3 py-1 border-2 border-black font-black">{stats.activeQuizzes} deployment sessions</span>.
                </p>
                <div className="flex flex-col sm:flex-row gap-6">
                  <Link href="/super-admin/content/create-quiz" className="px-8 py-5 bg-black text-[var(--primary)] border-4 border-black text-xs font-black hover:bg-[var(--primary)] hover:text-black transition-all shadow-[6px_6px_0px_#000] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] uppercase tracking-widest text-center">
                    Initialize Deployment
                  </Link>
                  <Link href="/super-admin/content" className="px-8 py-5 bg-white text-black border-4 border-black text-xs font-black hover:bg-black hover:text-white transition-all shadow-[6px_6px_0px_#000] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] uppercase tracking-widest text-center">
                    Analyze Archives
                  </Link>
                </div>
              </div>

              <div className="bg-white border-4 border-black p-10 shadow-[16px_16px_0px_var(--secondary)] hover:translate-x-[-2px] hover:translate-y-[-2px] transition-all">
                <h3 className="text-3xl font-black text-black mb-8 flex items-center gap-4 uppercase tracking-tighter border-b-4 border-black pb-4">
                  <Shield size={32} strokeWidth={4} className="text-black" /> Network Clearance
                </h3>
                <p className="text-sm font-black font-mono text-black/60 mb-10 leading-relaxed uppercase tracking-tight">
                  Clearance protocols active for <span className="text-black font-black underline decoration-8 decoration-[var(--primary)] underline-offset-8">{stats.adminUsers} high-level personnel</span>. Unauthorized access attempts are being logged and filtered.
                </p>
                <div className="flex">
                  <Link href="/super-admin/admins" className="px-8 py-5 bg-[var(--primary)] text-black border-4 border-black text-xs font-black hover:bg-black hover:text-[var(--primary)] transition-all shadow-[6px_6px_0px_#000] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] uppercase tracking-widest text-center w-full sm:w-auto">
                    Manage clearance levels
                  </Link>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
               {[
                { label: 'Personnel Analytics', href: '/super-admin/analytics', icon: Users, color: '#b68cf2' },
                { label: 'Core Configuration', href: '/super-admin/settings', icon: Settings, color: '#ff6b6b' },
                { label: 'Operation Logs', href: '/super-admin/analytics', icon: Activity, color: '#d1ff4d' },
              ].map((item, i) => (
                <Link key={item.label} href={item.href} className="bg-white border-4 border-black p-6 flex items-center justify-between group hover:bg-black shadow-[8px_8px_0px_#111111] transition-all hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px]">
                  <div className="flex items-center gap-5">
                    <div className="p-3 border-4 border-black bg-white shadow-[4px_4px_0px_#000] group-hover:shadow-none group-hover:bg-white transition-all" style={{ background: item.color }}>
                      <item.icon size={24} strokeWidth={4} className="text-black" />
                    </div>
                    <span className="text-xs font-black text-black group-hover:text-white uppercase tracking-[0.15em]">{item.label}</span>
                  </div>
                  <ChevronRight size={24} strokeWidth={4} className="text-black group-hover:text-white opacity-0 group-hover:opacity-100 group-hover:translate-x-2 transition-all" />
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}

