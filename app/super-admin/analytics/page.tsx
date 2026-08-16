'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, BarChart, Bar, Cell } from 'recharts';
import { Globe, Loader2, TrendingUp, BarChart3, Users, CheckCircle, Trophy, BookOpen } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function SuperAdminAnalyticsPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    growth: [] as any[],
    categories: [] as any[],
    companies: [] as any[],
    funnel: [] as any[],
    totalUsers: 0,
    totalAttempts: 0,
  });

  useEffect(() => {
    async function loadStats() {
      try {
        const [
          { data: profiles, count: usersCount },
          { data: attempts, count: attemptsCount },
          { data: quizzes },
          { data: questions },
        ] = await Promise.all([
          supabase.from('profiles').select('created_at, onboarding_complete', { count: 'exact' }).eq('onboarding_complete', true),
          supabase.from('quiz_attempts').select('score, quiz_id', { count: 'exact' }),
          supabase.from('quizzes').select('id, company, category'),
          supabase.from('questions').select('id, category'),
        ]);

        // 1. User growth trend by month
        const growthMap: Record<string, number> = {};
        profiles?.forEach(p => {
          const month = new Date(p.created_at).toLocaleString('default', { month: 'short' });
          growthMap[month] = (growthMap[month] || 0) + 1;
        });

        const growthData = Object.entries(growthMap).map(([month, total]) => ({ month, total }));

        // 2. Category Accuracy & counts
        const catMap: Record<string, number> = {};
        questions?.forEach(q => {
          const cat = q.category || 'General';
          catMap[cat] = (catMap[cat] || 0) + 1;
        });

        const categoryColors = ['#E8453C', '#F5C42E', '#059669', '#111111', '#3b82f6'];
        const categoryData = Object.entries(catMap).map(([category, count], idx) => ({
          category,
          avgScore: count,
          color: categoryColors[idx % categoryColors.length]
        }));

        // 3. Company specific distribution
        const compMap: Record<string, number> = {};
        quizzes?.forEach(q => {
          const comp = q.company || 'General';
          compMap[comp] = (compMap[comp] || 0) + 1;
        });

        const companyData = Object.entries(compMap).map(([company, count]) => ({
          company,
          papers: count,
          color: '#E8453C',
        }));

        // 4. Real Funnel
        const onboardedCount = profiles?.filter(p => p.onboarding_complete).length || 0;
        const totalU = usersCount || 0;
        const funnelData = [
          { stage: 'Total Users Registered', count: totalU, pct: 100 },
          { stage: 'Completed Onboarding', count: onboardedCount, pct: totalU > 0 ? Math.round((onboardedCount / totalU) * 100) : 0 },
          { stage: 'Total Quiz Attempts', count: attemptsCount || 0, pct: totalU > 0 ? Math.min(100, Math.round(((attemptsCount || 0) / totalU) * 100)) : 0 },
        ];

        setStats({
          growth: growthData,
          categories: categoryData,
          companies: companyData,
          funnel: funnelData,
          totalUsers: totalU,
          totalAttempts: attemptsCount || 0,
        });
      } catch (err) {
        console.error('Error fetching super admin analytics:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, [supabase]);

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)' }}>
              <Globe size={24} style={{ color: 'var(--color-primary)' }} /> Platform Analytics & Governance
            </h1>
            <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>Verified real-time system performance and metric analytics from database</p>
          </div>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin" size={28} style={{ color: 'var(--color-primary)' }} />
          </div>
        ) : (
          <>
            {/* User Growth */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }} className="p-6 saas-card">
              <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-[var(--color-border)]">
                <h3 className="text-sm font-bold uppercase font-mono flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
                  <TrendingUp size={16} style={{ color: 'var(--color-primary)' }} /> User Signups Trend
                </h3>
                <span className="text-xs font-mono text-muted">Real Account Registrations</span>
              </div>
              {stats.growth.length === 0 ? (
                <div className="py-12 text-center text-xs font-mono text-muted">No monthly signup data accumulated yet.</div>
              ) : (
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.growth}>
                      <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#111111', fontSize: 10, fontWeight: 700 }} />
                      <YAxis hide />
                      <Tooltip contentStyle={{ background: '#FFFFFF', border: '2px solid #111111', fontSize: 11, fontWeight: 700, color: '#111111' }} />
                      <Area type="monotone" dataKey="total" stroke="var(--color-primary)" strokeWidth={3} fill="#E8453C30" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Real Engagement Funnel */}
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="p-6 saas-card">
                <h3 className="text-sm font-bold uppercase font-mono pb-3 mb-5 border-b-2 border-[var(--color-border)]" style={{ color: 'var(--color-text-primary)' }}>Engagement Funnel</h3>
                <div className="space-y-4">
                  {stats.funnel.map((step) => (
                    <div key={step.stage}>
                      <div className="flex justify-between text-xs mb-1.5 font-bold" style={{ color: 'var(--color-text-primary)' }}>
                        <span>{step.stage}</span>
                        <span className="font-mono" style={{ color: 'var(--color-primary)' }}>
                          {step.count} ({step.pct}%)
                        </span>
                      </div>
                      <div className="h-3 border-2 border-[var(--color-border)] bg-[var(--color-surface-secondary)] overflow-hidden">
                        <div className="h-full transition-all duration-500" style={{ width: `${step.pct}%`, background: 'var(--color-primary)' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Category Performance */}
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="p-6 saas-card">
                <h3 className="text-sm font-bold uppercase font-mono pb-3 mb-5 border-b-2 border-[var(--color-border)]" style={{ color: 'var(--color-text-primary)' }}>Question Catalog Distribution</h3>
                {stats.categories.length === 0 ? (
                  <div className="py-12 text-center text-xs font-mono text-muted">No question categories cataloged yet.</div>
                ) : (
                  <div className="h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={stats.categories} barSize={40}>
                        <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: '#111111', fontSize: 10, fontWeight: 700 }} />
                        <YAxis hide />
                        <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ background: '#FFFFFF', border: '2px solid #111111', fontSize: 11, color: '#111111' }} />
                        <Bar dataKey="avgScore" radius={[0, 0, 0, 0]}>
                          {stats.categories.map((e, i) => <Cell key={i} fill={e.color} />)}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Company Distribution */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="p-6 saas-card">
              <h3 className="text-sm font-bold uppercase font-mono mb-4 pb-3 border-b-2 border-[var(--color-border)]" style={{ color: 'var(--color-text-primary)' }}>Corporate Modules Configured</h3>
              {stats.companies.length === 0 ? (
                <div className="py-8 text-center text-xs font-mono text-muted">No company-specific tests added yet.</div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {stats.companies.map(c => (
                    <div key={c.company} className="p-4 border-2 border-[var(--color-border)] bg-[var(--color-surface)]">
                      <div className="text-xs font-bold uppercase tracking-wider mb-1" style={{ color: 'var(--color-text-primary)' }}>{c.company}</div>
                      <div className="text-lg font-black font-mono" style={{ color: 'var(--color-primary)' }}>{c.papers} module(s)</div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
