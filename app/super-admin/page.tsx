'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { Users, Shield, BookOpen, Crown, Activity, HelpCircle, Loader2, ChevronRight, Settings, Upload, Zap, BarChart3, Database } from 'lucide-react';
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
    { label: 'Total Users & Students', value: stats.totalUsers, icon: Users, color: '#6D5DFC' },
    { label: 'Active Assessments', value: stats.activeQuizzes, icon: Activity, color: '#22C55E' },
    { label: 'Faculty & Admin Staff', value: stats.adminUsers, icon: Shield, color: '#EF4444' },
    { label: 'Master Question Library', value: stats.totalQuestions, icon: HelpCircle, color: '#F59E0B' },
  ];

  const actionCards = [
    {
      title: 'Centralized Question Library',
      description: 'Search, filter, and manage verified MCQs by Domain, Subject, Topic, and Difficulty.',
      href: '/admin/questions',
      icon: Database,
      buttonText: 'Open Library',
      color: '#6D5DFC'
    },
    {
      title: 'AI Document Ingestion',
      description: 'Upload PDF/DOCX question papers to extract MCQs automatically into the central library.',
      href: '/admin/upload',
      icon: Upload,
      buttonText: 'Upload Paper',
      color: '#10B981'
    },
    {
      title: 'Configure Assessment',
      description: 'Create branch & semester assessments with negative marking, shuffling, and auto-submit rules.',
      href: '/admin/test-builder',
      icon: Zap,
      buttonText: 'Build Test',
      color: '#F59E0B'
    },
    {
      title: 'Assessment Results & Analytics',
      description: 'View student scores, pass rates, anti-cheat violation counts, and export to Excel.',
      href: '/admin/quizzes',
      icon: BarChart3,
      buttonText: 'View Analytics',
      color: '#3B82F6'
    }
  ];

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-7xl mx-auto space-y-6 pb-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <Crown size={24} style={{ color: '#F59E0B' }} /> Super Admin Control Console
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Full system governance, user permissions, assessment management, and data exports</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5" style={{ background: 'rgba(34,197,94,0.1)', borderRadius: 'var(--radius-full)', border: '1px solid rgba(34,197,94,0.2)', color: 'var(--color-success)', fontSize: '12px', fontWeight: 600 }}>
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> Platform Active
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

            {/* Quick Action Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {actionCards.map((card, i) => {
                const Icon = card.icon;
                return (
                  <motion.div key={card.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.05 }}
                    className="p-6 flex flex-col justify-between"
                    style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
                    <div>
                      <div className="w-10 h-10 flex items-center justify-center mb-4" style={{ background: `${card.color}15`, borderRadius: 'var(--radius-lg)' }}>
                        <Icon size={20} style={{ color: card.color }} />
                      </div>
                      <h3 className="text-base font-bold mb-2" style={{ color: 'var(--color-text-primary)' }}>{card.title}</h3>
                      <p className="text-xs leading-relaxed mb-6" style={{ color: 'var(--color-text-muted)' }}>{card.description}</p>
                    </div>
                    <Link href={card.href} className="btn-primary px-5 py-2.5 text-xs self-start gap-1.5">
                      {card.buttonText} <ChevronRight size={14} />
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            {/* Quick Navigation Footer */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              {[
                { label: 'Manage All Users & Roles', href: '/super-admin/users', icon: Users, color: '#6D5DFC' },
                { label: 'Administrator Access', href: '/super-admin/admins', icon: Shield, color: '#EF4444' },
                { label: 'System Settings', href: '/super-admin/settings', icon: Settings, color: '#10B981' },
              ].map((item) => {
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
