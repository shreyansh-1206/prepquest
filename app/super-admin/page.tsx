'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { Users, Shield, BookOpen, Crown, Activity, HelpCircle, Loader2, ChevronRight, Settings } from 'lucide-react';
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
  }, []);

  const kpis = [
    { label: 'Total Users', value: stats.totalUsers, icon: Users, color: '#6D5DFC' },
    { label: 'Active Quizzes', value: stats.activeQuizzes, icon: Activity, color: '#22C55E' },
    { label: 'Admin Staff', value: stats.adminUsers, icon: Shield, color: '#EF4444' },
    { label: 'Total Questions', value: stats.totalQuestions, icon: HelpCircle, color: '#F59E0B' },
  ];

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <Crown size={24} style={{ color: '#F59E0B' }} /> Super Admin Overview
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Monitor system-wide metrics and control administrative actions</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5" style={{ background: 'rgba(34,197,94,0.1)', borderRadius: 'var(--radius-full)', border: '1px solid rgba(34,197,94,0.2)', color: 'var(--color-success)', fontSize: '12px', fontWeight: 600 }}>
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> All Systems Operational
          </div>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin" size={28} style={{ color: 'var(--color-primary)' }} />
          </div>
        ) : (
          <>
            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {kpis.map((kpi, i) => {
                const Icon = kpi.icon;
                return (
                  <motion.div key={kpi.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                    className="p-5" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
                    <div className="w-9 h-9 flex items-center justify-center mb-4" style={{ background: `${kpi.color}12`, borderRadius: 'var(--radius-md)', border: `1px solid ${kpi.color}25` }}>
                      <Icon size={16} style={{ color: kpi.color }} />
                    </div>
                    <div className="text-2xl font-bold mb-0.5" style={{ color: 'var(--color-text-primary)' }}>{kpi.value.toLocaleString()}</div>
                    <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{kpi.label}</div>
                  </motion.div>
                );
              })}
            </div>

            {/* Quick Management Areas */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Content Panel */}
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="p-6 flex flex-col justify-between" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
                <div>
                  <h3 className="text-base font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
                    <BookOpen size={18} style={{ color: 'var(--color-primary)' }} /> Content & Question Bank
                  </h3>
                  <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--color-text-muted)' }}>
                    Manage curriculum quizzes and items. There are currently <strong style={{ color: 'var(--color-text-primary)' }}>{stats.totalQuestions} questions</strong> configured within <strong style={{ color: 'var(--color-text-primary)' }}>{stats.activeQuizzes} active quizzes</strong>.
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <Link href="/super-admin/content/create-quiz" className="btn-primary px-5 py-2.5 text-xs">Create New Quiz</Link>
                  <Link href="/super-admin/content" className="btn-ghost px-5 py-2.5 text-xs">Manage Content</Link>
                </div>
              </motion.div>

              {/* Admin staff panel */}
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                className="p-6 flex flex-col justify-between" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
                <div>
                  <h3 className="text-base font-semibold mb-3 flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
                    <Shield size={18} style={{ color: '#EF4444' }} /> Admin Management
                  </h3>
                  <p className="text-sm leading-relaxed mb-6" style={{ color: 'var(--color-text-muted)' }}>
                    Configure, onboard, and audit staff members. You have <strong style={{ color: 'var(--color-text-primary)' }}>{stats.adminUsers} administrator accounts</strong> active on this platform.
                  </p>
                </div>
                <div>
                  <Link href="/super-admin/admins" className="btn-primary px-5 py-2.5 text-xs" style={{ background: '#EF4444' }}>Manage Administrators</Link>
                </div>
              </motion.div>
            </div>

            {/* Quick Links */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: 'User Analytics', href: '/super-admin/analytics', icon: Users, color: '#6D5DFC' },
                { label: 'System Settings', href: '/super-admin/settings', icon: Settings, color: '#EF4444' },
                { label: 'Platform Logs', href: '/super-admin/analytics', icon: Activity, color: '#22C55E' },
              ].map((item, i) => {
                const Icon = item.icon;
                return (
                  <Link key={item.label} href={item.href}>
                    <div className="p-4 flex items-center justify-between group transition-all duration-150"
                      style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = 'var(--shadow-3)'; }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = 'var(--shadow-2)'; }}>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 flex items-center justify-center" style={{ background: `${item.color}12`, borderRadius: 'var(--radius-md)' }}>
                          <Icon size={15} style={{ color: item.color }} />
                        </div>
                        <span className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>{item.label}</span>
                      </div>
                      <ChevronRight size={15} style={{ color: 'var(--color-text-muted)' }} className="transition-transform duration-150 group-hover:translate-x-1" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
