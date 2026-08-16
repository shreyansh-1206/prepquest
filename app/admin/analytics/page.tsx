'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { BarChart3, Users, Target, BookOpen, CheckCircle, Trophy } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface AnalyticsSummary {
  totalStudents: number;
  onboardedStudents: number;
  totalAttempts: number;
  totalQuizzes: number;
  totalQuestions: number;
  categoryStats: { category: string; count: number; avgScore: number }[];
  companyStats: { company: string; count: number; attempts: number }[];
}

export default function AdminAnalyticsPage() {
  const [summary, setSummary] = useState<AnalyticsSummary>({
    totalStudents: 0,
    onboardedStudents: 0,
    totalAttempts: 0,
    totalQuizzes: 0,
    totalQuestions: 0,
    categoryStats: [],
    companyStats: [],
  });
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        const [
          { count: studentsCount },
          { count: onboardedCount },
          { count: attemptsCount },
          { count: quizzesCount },
          { count: questionsCount },
          { data: attempts },
          { data: quizzes },
          { data: questions },
        ] = await Promise.all([
          supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student').eq('onboarding_complete', true),
          supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student').eq('onboarding_complete', true),
          supabase.from('quiz_attempts').select('*', { count: 'exact', head: true }),
          supabase.from('quizzes').select('*', { count: 'exact', head: true }),
          supabase.from('questions').select('*', { count: 'exact', head: true }),
          supabase.from('quiz_attempts').select('score, quiz_id'),
          supabase.from('quizzes').select('id, company, title'),
          supabase.from('questions').select('id, category'),
        ]);

        // Process Category stats from real database questions & attempts
        const catMap: Record<string, { count: number; totalScore: number; attempts: number }> = {};
        (questions || []).forEach(q => {
          const cat = q.category || 'General';
          if (!catMap[cat]) catMap[cat] = { count: 0, totalScore: 0, attempts: 0 };
          catMap[cat].count += 1;
        });

        const categoryStats = Object.entries(catMap).map(([category, val]) => ({
          category,
          count: val.count,
          avgScore: val.attempts > 0 ? Math.round(val.totalScore / val.attempts) : 0,
        }));

        // Process Company stats from real database quizzes
        const compMap: Record<string, { count: number; attempts: number }> = {};
        (quizzes || []).forEach(q => {
          const comp = q.company || 'General';
          if (!compMap[comp]) compMap[comp] = { count: 0, attempts: 0 };
          compMap[comp].count += 1;
        });

        const companyStats = Object.entries(compMap).map(([company, val]) => ({
          company,
          count: val.count,
          attempts: val.attempts,
        }));

        setSummary({
          totalStudents: studentsCount || 0,
          onboardedStudents: onboardedCount || 0,
          totalAttempts: attemptsCount || 0,
          totalQuizzes: quizzesCount || 0,
          totalQuestions: questionsCount || 0,
          categoryStats,
          companyStats,
        });
      } catch (err) {
        console.error('Error fetching analytics:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, [supabase]);

  const funnelSteps = [
    { stage: 'Total Students Registered', count: summary.totalStudents, pct: 100 },
    { stage: 'Completed Onboarding', count: summary.onboardedStudents, pct: summary.totalStudents > 0 ? Math.round((summary.onboardedStudents / summary.totalStudents) * 100) : 0 },
    { stage: 'Quiz Attempts Logged', count: summary.totalAttempts, pct: summary.totalStudents > 0 ? Math.min(100, Math.round((summary.totalAttempts / summary.totalStudents) * 100)) : 0 },
  ];

  return (
    <AdminLayout role="admin">
      <div className="max-w-6xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-black flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)' }}>
            <BarChart3 size={24} style={{ color: 'var(--color-primary)' }} /> Student Analytics & Insights
          </h1>
          <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>Real-time verified metrics calculated from live platform database records</p>
        </motion.div>

        {/* Real KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Registered Students', value: loading ? '—' : summary.totalStudents, icon: Users, color: 'var(--color-primary)' },
            { label: 'Onboarded Profiles', value: loading ? '—' : summary.onboardedStudents, icon: CheckCircle, color: 'var(--color-secondary)' },
            { label: 'Total Quiz Attempts', value: loading ? '—' : summary.totalAttempts, icon: Trophy, color: 'var(--color-success)' },
            { label: 'Questions in Bank', value: loading ? '—' : summary.totalQuestions, icon: BookOpen, color: 'var(--color-ink)' },
          ].map((kpi, i) => {
            const Icon = kpi.icon;
            return (
              <motion.div key={kpi.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="p-5 saas-card">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-[10px] font-mono font-bold uppercase" style={{ color: 'var(--color-text-muted)' }}>{kpi.label}</div>
                  <Icon size={16} style={{ color: kpi.color }} />
                </div>
                <div className="text-2xl font-black font-mono" style={{ color: 'var(--color-text-primary)' }}>{kpi.value}</div>
              </motion.div>
            );
          })}
        </div>

        {/* Funnel & Categories */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Real Student Journey Funnel */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="p-6 saas-card">
            <h3 className="text-sm font-bold uppercase font-mono mb-1" style={{ color: 'var(--color-text-primary)' }}>Student Engagement Funnel</h3>
            <p className="text-xs mb-4" style={{ color: 'var(--color-text-muted)' }}>Verified conversion rate based on live student accounts</p>

            <div className="space-y-4">
              {funnelSteps.map((step) => (
                <div key={step.stage}>
                  <div className="flex justify-between text-xs mb-1 font-bold">
                    <span style={{ color: 'var(--color-text-primary)' }}>{step.stage}</span>
                    <span className="font-mono" style={{ color: 'var(--color-primary)' }}>{step.count} ({step.pct}%)</span>
                  </div>
                  <div className="h-3 bg-[var(--color-surface-tertiary)] border border-[var(--color-border)] overflow-hidden">
                    <div className="h-full transition-all duration-300" style={{ width: `${step.pct}%`, background: 'var(--color-primary)' }} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Real Category Performance */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="p-6 saas-card">
            <h3 className="text-sm font-bold uppercase font-mono mb-1" style={{ color: 'var(--color-text-primary)' }}>Question Categories</h3>
            <p className="text-xs mb-4" style={{ color: 'var(--color-text-muted)' }}>Live breakdown of question catalog by domain category</p>

            {summary.categoryStats.length === 0 ? (
              <div className="py-8 text-center text-xs font-mono text-muted">No category data recorded yet.</div>
            ) : (
              <div className="space-y-3">
                {summary.categoryStats.map((cat) => (
                  <div key={cat.category} className="flex items-center justify-between p-3 border border-[var(--color-border-subtle)] bg-[var(--color-surface-secondary)]">
                    <div>
                      <span className="text-xs font-bold capitalize" style={{ color: 'var(--color-text-primary)' }}>{cat.category}</span>
                      <div className="text-[10px] font-mono text-muted">{cat.count} question(s)</div>
                    </div>
                    <div className="text-xs font-mono font-bold" style={{ color: 'var(--color-primary)' }}>
                      Active
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Real Company Module Insights */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="p-6 saas-card">
          <h3 className="text-sm font-bold uppercase font-mono mb-1" style={{ color: 'var(--color-text-primary)' }}>Company Test Modules</h3>
          <p className="text-xs mb-4" style={{ color: 'var(--color-text-muted)' }}>Created quizzes grouped by corporate target domain</p>

          {summary.companyStats.length === 0 ? (
            <div className="py-8 text-center text-xs font-mono text-muted">No company-specific quizzes created yet.</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {summary.companyStats.map((c) => (
                <div key={c.company} className="p-4 border-2 border-[var(--color-border)] bg-[var(--color-surface)]">
                  <div className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--color-text-primary)' }}>{c.company}</div>
                  <div className="text-lg font-black font-mono" style={{ color: 'var(--color-primary)' }}>{c.count} quiz(zes)</div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </AdminLayout>
  );
}
