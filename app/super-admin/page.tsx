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
    { label: 'Total Users', value: stats.totalUsers, icon: <Users className="text-cyan-400" /> },
    { label: 'Active Quizzes', value: stats.activeQuizzes, icon: <Activity className="text-emerald-400" /> },
    { label: 'Admin Staff', value: stats.adminUsers, icon: <Shield className="text-purple-400" /> },
    { label: 'Total Questions', value: stats.totalQuestions, icon: <HelpCircle className="text-amber-400" /> },
  ];

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Crown size={24} className="text-amber-400" /> Platform Overview
          </h1>
          <p className="text-sm text-slate-400 mt-1">Enterprise control center — real-time data</p>
        </motion.div>

        {loading ? (
          <div className="flex justify-center p-20"><Loader2 className="animate-spin text-purple-500" size={40} /></div>
        ) : (
          <>
            {/* 4 KPIs */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {kpis.map((kpi, i) => (
                <motion.div key={kpi.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                  className="glass-card p-5 hover:bg-white/[0.03] transition-all">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2 bg-white/5 rounded-xl">{kpi.icon}</div>
                  </div>
                  <div className="text-2xl font-bold mb-1">{kpi.value.toLocaleString()}</div>
                  <div className="text-xs text-slate-500 font-medium">{kpi.label}</div>
                </motion.div>
              ))}
            </div>

            {/* Content Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-card p-6">
                <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                  <BookOpen size={18} className="text-purple-400" /> Content & Questions
                </h3>
                <p className="text-sm text-slate-400 mb-4">
                  Currently managing {stats.totalQuestions} questions across {stats.activeQuizzes} active quizzes.
                </p>
                <div className="flex gap-3">
                  <Link href="/super-admin/content/create-quiz" className="px-4 py-2 bg-purple-500/20 text-purple-400 rounded-xl text-xs font-bold hover:bg-purple-500/30 transition-all">
                    Create New Quiz
                  </Link>
                  <Link href="/super-admin/content" className="px-4 py-2 bg-white/5 text-slate-400 rounded-xl text-xs font-bold hover:bg-white/10 transition-all">
                    Manage Content
                  </Link>
                </div>
              </div>

              <div className="glass-card p-6">
                <h3 className="text-base font-semibold mb-4 flex items-center gap-2">
                  <Shield size={18} className="text-cyan-400" /> Platform Access
                </h3>
                <p className="text-sm text-slate-400 mb-4">
                  There are {stats.adminUsers} administrative users. You can grant or revoke access in the admin management section.
                </p>
                <div className="flex gap-3">
                  <Link href="/super-admin/admins" className="px-4 py-2 bg-cyan-500/20 text-cyan-400 rounded-xl text-xs font-bold hover:bg-cyan-500/30 transition-all">
                    Manage Admins
                  </Link>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
               {[
                { label: 'User Analytics', href: '/super-admin/analytics', icon: Users, color: '#3b82f6' },
                { label: 'System Settings', href: '/super-admin/settings', icon: Activity, color: '#f43f5e' },
                { label: 'Audit Logs', href: '/super-admin/analytics', icon: Activity, color: '#10b981' },
              ].map((item, i) => (
                <Link key={item.label} href={item.href} className="glass-card p-4 flex items-center justify-between group hover:bg-white/[0.02] transition-all">
                  <div className="flex items-center gap-3">
                    <item.icon size={18} style={{ color: item.color }} />
                    <span className="text-sm font-medium">{item.label}</span>
                  </div>
                  <ChevronRight size={14} className="text-slate-600 group-hover:translate-x-1 transition-all" />
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}

