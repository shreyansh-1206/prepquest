'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { Users, Shield, BookOpen, Crown, Activity, HelpCircle, Loader2, ChevronRight } from 'lucide-react';
import Link from 'next/link';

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
    { label: 'Total Users', value: stats.totalUsers, icon: <Users className="text-black" /> },
    { label: 'Active Quizzes', value: stats.activeQuizzes, icon: <Activity className="text-black" /> },
    { label: 'Admin Staff', value: stats.adminUsers, icon: <Shield className="text-black" /> },
    { label: 'Total Questions', value: stats.totalQuestions, icon: <HelpCircle className="text-black" /> },
  ];

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-black font-display text-black flex items-center gap-3 uppercase tracking-tighter">
            <Crown size={32} className="text-black" strokeWidth={4} /> Platform Overview
          </h1>
          <p className="text-xs font-black font-mono text-black/40 mt-2 uppercase tracking-widest bg-black/5 inline-block px-3 py-1 border-2 border-black">Enterprise control center — real-time data feeds</p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center p-32"><Loader2 className="animate-spin text-black" size={48} strokeWidth={4} /></div>
        ) : (
          <>
            {/* 4 KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {kpis.map((kpi, i) => (
                <motion.div key={kpi.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                  className="bg-white border-4 border-black p-6 hover:bg-[var(--primary)] shadow-[8px_8px_0px_#111111] transition-all group hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[10px_10px_0px_#111111]">
                  <div className="flex items-center justify-between mb-4">
                    <div className="p-3 border-4 border-black bg-white shadow-[4px_4px_0px_#111111] group-hover:shadow-none transition-all">{kpi.icon}</div>
                  </div>
                  <div className="text-4xl font-black font-mono mb-1 text-black tracking-tighter">{kpi.value.toLocaleString()}</div>
                  <div className="text-[10px] text-black/60 font-black uppercase tracking-widest font-mono">{kpi.label}</div>
                </motion.div>
              ))}
            </div>

            {/* Content Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_#111111]">
                <h3 className="text-xl font-black text-black mb-6 flex items-center gap-3 uppercase tracking-tight">
                  <BookOpen size={24} strokeWidth={4} className="text-black" /> Content & Questions
                </h3>
                <p className="text-sm font-black font-mono text-black/60 mb-8 leading-relaxed uppercase">
                  Currently managing <span className="bg-[var(--primary)] text-black px-2 py-0.5 border-2 border-black shadow-[2px_2px_0px_#000]">{stats.totalQuestions}</span> questions across <span className="bg-[var(--secondary)] text-black px-2 py-0.5 border-2 border-black shadow-[2px_2px_0px_#000]">{stats.activeQuizzes}</span> active quizzes.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Link href="/super-admin/content/create-quiz" className="px-6 py-3 bg-black text-[var(--primary)] border-4 border-black rounded-none text-xs font-black hover:bg-[var(--primary)] hover:text-black transition-all shadow-[4px_4px_0px_#d1ff4d] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] uppercase tracking-widest">
                    Create New Quiz
                  </Link>
                  <Link href="/super-admin/content" className="px-6 py-3 bg-white text-black border-4 border-black rounded-none text-xs font-black hover:bg-black hover:text-white transition-all shadow-[4px_4px_0px_#111111] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] uppercase tracking-widest">
                    Manage Content
                  </Link>
                </div>
              </div>

              <div className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_#111111]">
                <h3 className="text-xl font-black text-black mb-6 flex items-center gap-3 uppercase tracking-tight">
                  <Shield size={24} strokeWidth={4} className="text-black" /> Platform Access
                </h3>
                <p className="text-sm font-black font-mono text-black/60 mb-8 leading-relaxed uppercase">
                  There are <span className="text-black font-black underline decoration-4 decoration-[var(--primary)] underline-offset-4">{stats.adminUsers} administrative users</span>. You can grant or revoke access in the admin management section.
                </p>
                <div className="flex gap-4">
                  <Link href="/super-admin/admins" className="px-6 py-3 bg-[var(--primary)] text-black border-4 border-black rounded-none text-xs font-black hover:bg-black hover:text-[var(--primary)] transition-all shadow-[4px_4px_0px_#111111] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] uppercase tracking-widest">
                    Manage Admins
                  </Link>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
               {[
                { label: 'User Analytics', href: '/super-admin/analytics', icon: Users, color: '#b68cf2' },
                { label: 'System Settings', href: '/super-admin/settings', icon: Settings, color: '#ff6b6b' },
                { label: 'Audit Logs', href: '/super-admin/analytics', icon: Activity, color: '#d1ff4d' },
              ].map((item, i) => (
                <Link key={item.label} href={item.href} className="bg-white border-4 border-black p-5 flex items-center justify-between group hover:bg-[var(--primary)] shadow-[4px_4px_0px_#111111] transition-all hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]">
                  <div className="flex items-center gap-4">
                    <div className="p-2.5 border-4 border-black bg-white shadow-[3px_3px_0px_#000] group-hover:shadow-none transition-all" style={{ background: item.color }}>
                      <item.icon size={20} strokeWidth={4} className="text-black" />
                    </div>
                    <span className="text-xs font-black text-black uppercase tracking-widest">{item.label}</span>
                  </div>
                  <ChevronRight size={18} strokeWidth={4} className="text-black opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}

