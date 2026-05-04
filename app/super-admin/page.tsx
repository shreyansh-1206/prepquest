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
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold font-display text-black flex items-center gap-2">
            <Crown size={24} className="text-black" strokeWidth={3} /> Platform Overview
          </h1>
          <p className="text-sm font-bold font-mono text-black/60 mt-1">Enterprise control center — real-time data</p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center p-20"><Loader2 className="animate-spin text-black" size={40} /></div>
        ) : (
          <>
            {/* 4 KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {kpis.map((kpi, i) => (
                <motion.div key={kpi.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                  className="bg-white border-2 border-black p-5 hover:bg-[var(--primary)] shadow-[4px_4px_0px_#111111] transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2 border-2 border-black bg-white shadow-[2px_2px_0px_#111111] rounded-none">{kpi.icon}</div>
                  </div>
                  <div className="text-3xl font-display font-bold mb-1 text-black">{kpi.value.toLocaleString()}</div>
                  <div className="text-xs text-black/60 font-bold uppercase tracking-wider font-mono">{kpi.label}</div>
                </motion.div>
              ))}
            </div>

            {/* Content Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white border-2 border-black p-6 shadow-[4px_4px_0px_#111111]">
                <h3 className="text-base font-bold text-black mb-4 flex items-center gap-2">
                  <BookOpen size={18} strokeWidth={3} className="text-black" /> Content & Questions
                </h3>
                <p className="text-sm font-bold font-mono text-black/60 mb-4">
                  Currently managing <span className="bg-[var(--primary)] text-black px-1 border border-black">{stats.totalQuestions}</span> questions across <span className="bg-[var(--secondary)] text-black px-1 border border-black">{stats.activeQuizzes}</span> active quizzes.
                </p>
                <div className="flex gap-3">
                  <Link href="/super-admin/content/create-quiz" className="px-4 py-2 bg-black text-[var(--primary)] border-2 border-black rounded-none text-xs font-bold hover:bg-[var(--primary)] hover:text-black transition-all shadow-[2px_2px_0px_#ffffff]">
                    Create New Quiz
                  </Link>
                  <Link href="/super-admin/content" className="px-4 py-2 bg-white text-black border-2 border-black rounded-none text-xs font-bold hover:bg-black hover:text-white transition-all shadow-[2px_2px_0px_#111111]">
                    Manage Content
                  </Link>
                </div>
              </div>

              <div className="bg-white border-2 border-black p-6 shadow-[4px_4px_0px_#111111]">
                <h3 className="text-base font-bold text-black mb-4 flex items-center gap-2">
                  <Shield size={18} strokeWidth={3} className="text-black" /> Platform Access
                </h3>
                <p className="text-sm font-bold font-mono text-black/60 mb-4">
                  There are {stats.adminUsers} administrative users. You can grant or revoke access in the admin management section.
                </p>
                <div className="flex gap-3">
                  <Link href="/super-admin/admins" className="px-4 py-2 bg-[var(--primary)] text-black border-2 border-black rounded-none text-xs font-bold hover:bg-black hover:text-[var(--primary)] transition-all shadow-[2px_2px_0px_#111111]">
                    Manage Admins
                  </Link>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
               {[
                { label: 'User Analytics', href: '/super-admin/analytics', icon: Users, color: '#b68cf2' },
                { label: 'System Settings', href: '/super-admin/settings', icon: Activity, color: '#ff6b6b' },
                { label: 'Audit Logs', href: '/super-admin/analytics', icon: Activity, color: '#d1ff4d' },
              ].map((item, i) => (
                <Link key={item.label} href={item.href} className="bg-white border-2 border-black p-4 flex items-center justify-between group hover:bg-[var(--primary)] shadow-[2px_2px_0px_#111111] transition-all">
                  <div className="flex items-center gap-3">
                    <div className="p-2 border-2 border-black bg-white" style={{ background: item.color }}>
                      <item.icon size={16} strokeWidth={3} className="text-black" />
                    </div>
                    <span className="text-sm font-bold text-black">{item.label}</span>
                  </div>
                  <ChevronRight size={14} strokeWidth={3} className="text-black opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}

