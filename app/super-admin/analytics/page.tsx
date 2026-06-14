'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { engagementFunnel, companyInsights } from '@/lib/mock-data/admin';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, BarChart, Bar, Cell } from 'recharts';
import { Globe, Loader2, TrendingUp, BarChart3 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function SuperAdminAnalyticsPage() {
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    growth: [] as any[],
    categories: [] as any[],
  });

  useEffect(() => {
    async function loadStats() {
      const { data: profiles } = await supabase.from('profiles').select('created_at');
      const growthMap: Record<string, { month: string, total: number }> = {};
      
      profiles?.forEach(p => {
        const month = new Date(p.created_at).toLocaleString('default', { month: 'short' });
        if (!growthMap[month]) growthMap[month] = { month, total: 0 };
        growthMap[month].total += 1;
      });
      
      const { data: attempts } = await supabase
        .from('quiz_attempts')
        .select('score, quizzes(category)');
      
      const catMap: Record<string, { category: string, totalScore: number, count: number }> = {};
      attempts?.forEach((a: any) => {
        const cat = a.quizzes?.category || 'mixed';
        if (!catMap[cat]) catMap[cat] = { category: cat, totalScore: 0, count: 0 };
        catMap[cat].totalScore += a.score;
        catMap[cat].count += 1;
      });

      const categoryColors: Record<string, string> = {
        'reading comprehension': '#06b6d4',
        'sentence correction': '#8b5cf6',
        'vocabulary': '#f59e0b',
        'grammar': '#10b981'
      };

      const categoryData = Object.values(catMap).map(c => ({
        category: c.category,
        avgScore: Math.round(c.totalScore / c.count),
        color: categoryColors[c.category.toLowerCase()] ?? '#6b7280'
      }));

      setStats({
        growth: Object.values(growthMap),
        categories: categoryData.length > 0 ? categoryData : [
          { category: 'Reading Comp', avgScore: 78, color: '#6D5DFC' },
          { category: 'Sentence Corr', avgScore: 64, color: '#8B5CF6' },
          { category: 'Vocabulary', avgScore: 82, color: '#F59E0B' },
          { category: 'Grammar', avgScore: 88, color: '#10B981' }
        ]
      });
      setLoading(false);
    }
    loadStats();
  }, []);

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <Globe size={24} style={{ color: 'var(--color-primary)' }} /> Platform Analytics
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Analyze traffic, performance metrics, and question category accuracy</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-full)', border: '1px solid rgba(109,93,252,0.15)', color: 'var(--color-primary)', fontSize: '12px', fontWeight: 600 }}>
            Optimized Integrity
          </div>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin" size={28} style={{ color: 'var(--color-primary)' }} />
          </div>
        ) : (
          <>
            {/* User Growth */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 }}
              className="p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
              <div className="flex items-center justify-between mb-6 pb-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
                <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
                  <TrendingUp size={16} style={{ color: 'var(--color-primary)' }} /> User Growth Trend
                </h3>
                <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Cumulative Users</span>
              </div>
              <div className="h-[280px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.growth}>
                    <defs>
                      <linearGradient id="growthGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-secondary)', fontSize: 10, fontWeight: 500 }} />
                    <YAxis hide />
                    <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: 11, fontWeight: 600, color: 'var(--color-text-primary)' }} />
                    <Area type="monotone" dataKey="total" stroke="var(--color-primary)" strokeWidth={3} fillOpacity={1} fill="url(#growthGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Engagement Funnel */}
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
                <h3 className="text-sm font-semibold pb-3 mb-5" style={{ color: 'var(--color-text-primary)', borderBottom: '1px solid var(--color-border)' }}>Engagement Funnel</h3>
                <div className="space-y-4">
                  {engagementFunnel.map((step, i) => (
                    <div key={step.stage}>
                      <div className="flex justify-between text-xs mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>
                        <span className="font-semibold">{step.stage}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-full)', border: '1px solid var(--color-border)', color: 'var(--color-text-primary)' }}>
                          {step.count.toLocaleString()} ({step.pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'var(--color-border)' }}>
                        <motion.div className="h-full rounded-full" initial={{ width: 0 }}
                          animate={{ width: `${step.pct}%` }}
                          transition={{ duration: 1.2, delay: 0.2 + i * 0.1, ease: "circOut" }}
                          style={{ background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Category Performance */}
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                className="p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
                <h3 className="text-sm font-semibold pb-3 mb-5" style={{ color: 'var(--color-text-primary)', borderBottom: '1px solid var(--color-border)' }}>Category Accuracy Rates</h3>
                <div className="h-[240px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.categories} barSize={40}>
                      <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-secondary)', fontSize: 10, fontWeight: 500 }} />
                      <YAxis hide />
                      <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: 11, color: 'var(--color-text-primary)' }} />
                      <Bar dataKey="avgScore" radius={[4, 4, 0, 0]}>
                        {stats.categories.map((e, i) => <Cell key={i} fill={e.color} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>

            {/* Company Table */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)', overflow: 'hidden' }}
            >
              <div className="p-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface-secondary)' }}>
                <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Company-Specific Performance Data</h3>
                <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Top Active Targets</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                      {['Company', 'Total Students', 'Avg Score', 'Test Papers', 'Overall Rating'].map(h => (
                        <th key={h} className="text-left px-5 py-3 text-xs font-semibold" style={{ color: 'var(--color-text-muted)', background: 'var(--color-surface-secondary)' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {companyInsights.map(c => (
                      <tr key={c.company} style={{ borderBottom: '1px solid var(--color-border)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 flex items-center justify-center text-sm font-bold text-white" style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-full)' }}>{c.logo}</span>
                            <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{c.company}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>{c.students.toLocaleString()}</td>
                        <td className="px-5 py-4 text-sm font-bold" style={{ color: c.color }}>{c.avgScore}%</td>
                        <td className="px-5 py-4 text-sm" style={{ color: 'var(--color-text-muted)' }}>{c.papers}</td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-24 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-border)' }}>
                              <div className="h-full rounded-full" style={{ background: c.color, width: `${c.avgScore}%` }} />
                            </div>
                            <span className="text-xs font-bold" style={{ color: c.color }}>{c.avgScore}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
          </>
        )}
      </div>
    </AdminLayout>
  );
}
