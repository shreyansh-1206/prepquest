'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { engagementFunnel, companyInsights } from '@/lib/mock-data/admin';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, BarChart, Bar, Cell } from 'recharts';
import { BarChart3, TrendingUp, Globe, Loader2 } from 'lucide-react';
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

      const categoryData = Object.values(catMap).map(c => ({
        category: c.category,
        avgScore: Math.round(c.totalScore / c.count),
        color: c.category === 'aptitude' ? '#06b6d4' : c.category === 'coding' ? '#8b5cf6' : '#f59e0b'
      }));

      setStats({
        growth: Object.values(growthMap),
        categories: categoryData.length > 0 ? categoryData : [
          { category: 'Aptitude', avgScore: 78, color: '#06b6d4' },
          { category: 'Coding', avgScore: 64, color: '#8b5cf6' },
          { category: 'Reasoning', avgScore: 82, color: '#f59e0b' }
        ]
      });
      setLoading(false);
    }
    loadStats();
  }, []);

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-7xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold font-display text-black flex items-center gap-2">
            <Globe size={28} strokeWidth={3} className="text-black" /> Global Analytics
          </h1>
          <p className="text-sm font-bold font-mono text-black/60 mt-1">Platform-wide performance and engagement metrics</p>
        </motion.div>

        {loading ? (
          <div className="h-[400px] flex items-center justify-center">
            <Loader2 className="text-black animate-spin" size={40} />
          </div>
        ) : (
          <>
            {/* User Growth */}
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
              className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]">
              <h3 className="text-base font-bold text-black uppercase tracking-tight mb-6">Platform Growth (New Registrations)</h3>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.growth}>
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'black', fontSize: 10, fontWeight: 'bold' }} />
                    <YAxis hide />
                    <Tooltip contentStyle={{ background: 'white', border: '2px solid black', borderRadius: 0, fontSize: 11, fontWeight: 'bold', boxShadow: '4px 4px 0px 0px rgba(17,17,17,1)' }} />
                    <Area type="monotone" dataKey="total" stroke="black" fill="#d1ff4d" strokeWidth={4} fillOpacity={1} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Engagement Funnel */}
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]">
                <h3 className="text-base font-bold text-black uppercase tracking-tight mb-6">User Funnel</h3>
                <div className="space-y-4">
                  {engagementFunnel.map((step, i) => (
                    <div key={step.stage}>
                      <div className="flex justify-between text-[11px] font-black uppercase tracking-widest font-mono mb-1 text-black">
                        <span>{step.stage}</span>
                        <span>{step.count.toLocaleString()} ({step.pct}%)</span>
                      </div>
                      <div className="h-4 bg-black/5 border-2 border-black rounded-none overflow-hidden">
                        <motion.div className="h-full bg-[var(--primary)] border-r-2 border-black" initial={{ width: 0 }}
                          animate={{ width: `${step.pct}%` }}
                          transition={{ duration: 0.8, delay: 0.15 + i * 0.06 }}
                          style={{ background: i % 2 === 0 ? '#d1ff4d' : '#b68cf2' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Category Performance */}
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]">
                <h3 className="text-base font-bold text-black uppercase tracking-tight mb-6">Category Analytics (Avg Scores)</h3>
                <div className="h-[220px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.categories} barSize={40}>
                      <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: 'black', fontSize: 10, fontWeight: 'bold' }} />
                      <YAxis hide />
                      <Tooltip contentStyle={{ background: 'white', border: '2px solid black', borderRadius: 0, fontSize: 11, fontWeight: 'bold', boxShadow: '4px 4px 0px 0px rgba(17,17,17,1)' }} />
                      <Bar dataKey="avgScore">
                        {stats.categories.map((e, i) => <Cell key={i} fill={e.color} stroke="black" strokeWidth={2} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>

            {/* Company Table */}
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="bg-white border-4 border-black shadow-[8px_8px_0px_#111111] overflow-hidden">
              <div className="p-4 border-b-4 border-black bg-black/5">
                <h3 className="text-base font-bold text-black uppercase tracking-tight">Company-wise Insights</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-black">
                  <thead>
                    <tr className="border-b-2 border-black bg-black/5">
                      <th className="text-left px-4 py-4 text-[10px] font-black uppercase tracking-widest font-mono">COMPANY</th>
                      <th className="text-left px-4 py-4 text-[10px] font-black uppercase tracking-widest font-mono">STUDENTS</th>
                      <th className="text-left px-4 py-4 text-[10px] font-black uppercase tracking-widest font-mono">AVG SCORE</th>
                      <th className="text-left px-4 py-4 text-[10px] font-black uppercase tracking-widest font-mono">PAPERS</th>
                      <th className="text-left px-4 py-4 text-[10px] font-black uppercase tracking-widest font-mono">PERFORMANCE</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-2 divide-black/5">
                    {companyInsights.map(c => (
                      <tr key={c.company} className="hover:bg-[var(--primary)]/10 transition-colors">
                        <td className="px-4 py-4 flex items-center gap-3">
                          <span className="w-8 h-8 border-2 border-black bg-white flex items-center justify-center text-lg shadow-[2px_2px_0px_#111111]">{c.logo}</span>
                          <span className="text-sm font-bold">{c.company}</span>
                        </td>
                        <td className="px-4 py-4 text-xs font-bold font-mono text-black/70">{c.students.toLocaleString()}</td>
                        <td className="px-4 py-4 text-sm font-black font-mono" style={{ color: c.color }}>{c.avgScore}%</td>
                        <td className="px-4 py-4 text-xs font-bold font-mono text-black/70">{c.papers}</td>
                        <td className="px-4 py-4">
                          <div className="w-32 h-3 bg-black/5 border-2 border-black rounded-none overflow-hidden">
                            <div className="h-full border-r border-black" style={{ background: c.color, width: `${c.avgScore}%` }} />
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

