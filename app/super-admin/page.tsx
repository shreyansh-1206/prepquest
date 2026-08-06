'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { Users, Shield, Crown, Activity, HelpCircle, Loader2, ChevronRight, Settings, Upload, Zap, BarChart3, Database } from 'lucide-react';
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
    { label: 'Total Enrolled Users', value: stats.totalUsers, icon: Users, color: 'var(--color-primary)' },
    { label: 'Active Proctored Tests', value: stats.activeQuizzes, icon: Activity, color: 'var(--color-success)' },
    { label: 'Faculty Staff', value: stats.adminUsers, icon: Shield, color: 'var(--color-danger)' },
    { label: 'Master Question Bank', value: stats.totalQuestions, icon: HelpCircle, color: 'var(--color-warning)' },
  ];

  const actionCards = [
    {
      title: 'Centralized Question Library',
      description: 'Search, filter, and manage verified MCQs by Domain, Subject, Topic, and Difficulty.',
      href: '/admin/questions',
      icon: Database,
      buttonText: 'Open Library',
      color: 'var(--color-primary)'
    },
    {
      title: 'AI Paper Ingestion Engine',
      description: 'Upload PDF/DOCX question papers to extract MCQs automatically into the central library.',
      href: '/admin/upload',
      icon: Upload,
      buttonText: 'Upload Paper',
      color: 'var(--color-success)'
    },
    {
      title: 'Institutional Test Builder',
      description: 'Create branch & semester assessments with negative marking, shuffling, and auto-submit rules.',
      href: '/admin/test-builder',
      icon: Zap,
      buttonText: 'Build Test',
      color: 'var(--color-warning)'
    },
    {
      title: 'Assessment Analytics & Reports',
      description: 'View student scores, pass rates, anti-cheat violation counts, and export to Excel.',
      href: '/admin/quizzes',
      icon: BarChart3,
      buttonText: 'View Analytics',
      color: 'var(--color-info)'
    }
  ];

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-7xl mx-auto space-y-6 pb-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold flex items-center gap-2.5 mb-1 tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
              <Crown size={24} style={{ color: 'var(--color-warning)' }} /> Super Admin <span className="serif-italic font-normal">Governance Console</span>
            </h1>
            <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>Full platform administration, role authorization, and audit logs</p>
          </div>
          <div className="flex items-center gap-2 px-4 py-1.5 mono-chip text-xs font-bold" style={{ background: 'var(--color-success-subtle)', borderRadius: 'var(--radius-pill)', border: '1px solid rgba(16,185,129,0.2)', color: 'var(--color-success)' }}>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Operational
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
                    className="p-5 saas-card">
                    <div className="w-8 h-8 flex items-center justify-center mb-3 shadow-sm" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-pill)' }}>
                      <Icon size={16} style={{ color: kpi.color }} />
                    </div>
                    <div className="text-2xl font-bold mb-0.5 mono-chip" style={{ color: 'var(--color-text-primary)' }}>{kpi.value.toLocaleString()}</div>
                    <div className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>{kpi.label}</div>
                  </motion.div>
                );
              })}
            </div>

            {/* Quick Action Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {actionCards.map((card, i) => {
                const Icon = card.icon;
                return (
                  <motion.div key={card.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }}
                    className="p-6 flex flex-col justify-between saas-card">
                    <div>
                      <div className="w-9 h-9 flex items-center justify-center mb-4 shadow-sm" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-pill)' }}>
                        <Icon size={18} style={{ color: card.color }} />
                      </div>
                      <h3 className="text-base font-bold mb-2 tracking-tight" style={{ color: 'var(--color-text-primary)' }}>{card.title}</h3>
                      <p className="text-xs font-medium leading-relaxed mb-6" style={{ color: 'var(--color-text-muted)' }}>{card.description}</p>
                    </div>
                    <Link href={card.href} className="btn-saas-primary px-5 py-2 text-xs font-bold self-start gap-1.5">
                      {card.buttonText} <ChevronRight size={14} />
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            {/* Quick Navigation Footer */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              {[
                { label: 'Manage All Users & Roles', href: '/super-admin/users', icon: Users, color: 'var(--color-primary)' },
                { label: 'Administrator Governance', href: '/super-admin/admins', icon: Shield, color: 'var(--color-danger)' },
                { label: 'System Configurations', href: '/super-admin/settings', icon: Settings, color: 'var(--color-success)' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.label} href={item.href}>
                    <div className="p-4 flex items-center justify-between rounded-full transition-all duration-150 cursor-pointer saas-card hover:bg-[var(--color-surface-secondary)]">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 flex items-center justify-center shadow-sm" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-pill)' }}>
                          <Icon size={15} style={{ color: item.color }} />
                        </div>
                        <span className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>{item.label}</span>
                      </div>
                      <ChevronRight size={15} style={{ color: 'var(--color-text-muted)' }} />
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
