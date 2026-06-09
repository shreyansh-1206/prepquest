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
          { category: 'Reading Comprehension', avgScore: 78, color: '#06b6d4' },
          { category: 'Sentence Correction', avgScore: 64, color: '#8b5cf6' },
          { category: 'Vocabulary', avgScore: 82, color: '#f59e0b' },
          { category: 'Grammar', avgScore: 88, color: '#10b981' }
        ]
      });
      setLoading(false);
    }
    loadStats();
  }, []);

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-7xl mx-auto space-y-12">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b-8 border-black pb-8">
          <div>
            <h1 className="text-5xl font-black font-display text-black flex items-center gap-4 uppercase tracking-tighter leading-none">
              <Globe size={48} strokeWidth={4} className="text-black" /> Platform Analytics
            </h1>
            <p className="text-xs font-black font-mono text-black/40 mt-3 uppercase tracking-[0.2em] bg-black/5 inline-block px-4 py-2 border-4 border-black shadow-[4px_4px_0px_#000]">Comprehensive Performance Data & User Metrics</p>
          </div>
          <div className="flex gap-4">
             <div className="bg-black text-[var(--primary)] border-4 border-black px-6 py-4 shadow-[6px_6px_0px_#000] flex flex-col justify-center">
                <span className="text-[10px] font-black uppercase text-white/40 leading-none mb-1">Integrity</span>
                <span className="text-xs font-black uppercase text-white leading-none">Optimized 100%</span>
             </div>
          </div>
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center justify-center p-32 space-y-6">
            <Loader2 className="animate-spin text-black" size={64} strokeWidth={4} />
            <span className="text-xs font-black font-mono uppercase tracking-widest">Compiling Analytics Data...</span>
          </div>
        ) : (
          <>
            {/* User Growth */}
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
              className="bg-white border-4 border-black p-8 shadow-[16px_16px_0px_#111111]">
              <div className="flex items-center justify-between mb-10 border-b-4 border-black pb-4">
                <h3 className="text-2xl font-black text-black uppercase tracking-tighter">User Growth</h3>
                <div className="text-[10px] font-black font-mono text-black/40 uppercase">Mode: Cumulative Users</div>
              </div>
              <div className="h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.growth}>
                    <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'black', fontSize: 12, fontWeight: 900 }} />
                    <YAxis hide />
                    <Tooltip contentStyle={{ background: 'white', border: '4px solid black', borderRadius: 0, fontSize: 12, fontWeight: 900, boxShadow: '8px 8px 0px 0px rgba(17,17,17,1)', textTransform: 'uppercase' }} />
                    <Area type="stepAfter" dataKey="total" stroke="black" fill="#d1ff4d" strokeWidth={6} fillOpacity={1} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              {/* Engagement Funnel */}
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="bg-white border-4 border-black p-8 shadow-[12px_12px_0px_var(--secondary)]">
                <h3 className="text-xl font-black text-black uppercase tracking-widest mb-8 border-b-4 border-black pb-2">Engagement funnel</h3>
                <div className="space-y-6">
                  {engagementFunnel.map((step, i) => (
                    <div key={step.stage}>
                      <div className="flex justify-between text-[11px] font-black uppercase tracking-[0.15em] font-mono mb-2 text-black">
                        <span>{step.stage}</span>
                        <span className="bg-black text-white px-2 py-0.5">{step.count.toLocaleString()} ({step.pct}%)</span>
                      </div>
                      <div className="h-6 bg-black/5 border-4 border-black overflow-hidden shadow-[4px_4px_0px_#000]">
                        <motion.div className="h-full border-r-4 border-black" initial={{ width: 0 }}
                          animate={{ width: `${step.pct}%` }}
                          transition={{ duration: 1.2, delay: 0.2 + i * 0.1, ease: "circOut" }}
                          style={{ background: i % 2 === 0 ? '#d1ff4d' : '#b68cf2' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              {/* Category Performance */}
              <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
                className="bg-white border-4 border-black p-8 shadow-[12px_12px_0px_var(--primary)]">
                <h3 className="text-xl font-black text-black uppercase tracking-widest mb-8 border-b-4 border-black pb-2">Category Performance</h3>
                <div className="h-[280px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.categories} barSize={60}>
                      <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: 'black', fontSize: 12, fontWeight: 900 }} />
                      <YAxis hide />
                      <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ background: 'white', border: '4px solid black', borderRadius: 0, fontSize: 12, fontWeight: 900, boxShadow: '8px 8px 0px 0px rgba(17,17,17,1)', textTransform: 'uppercase' }} />
                      <Bar dataKey="avgScore" radius={[0, 0, 0, 0]}>
                        {stats.categories.map((e, i) => <Cell key={i} fill={e.color} stroke="black" strokeWidth={4} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>

            {/* Company Table */}
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="bg-white border-4 border-black shadow-[16px_16px_0px_#111111] overflow-hidden">
              <div className="p-6 border-b-4 border-black bg-black text-white flex items-center justify-between">
                <h3 className="text-xl font-black uppercase tracking-widest">Company-Specific Data</h3>
                <div className="text-[10px] font-black font-mono text-white/40 uppercase">Tracking: Top Performers</div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-black border-collapse">
                  <thead>
                    <tr className="border-b-4 border-black bg-black/5">
                      <th className="text-left px-8 py-6 text-[12px] font-black uppercase tracking-[0.2em] font-mono border-r-4 border-black">Company</th>
                      <th className="text-left px-6 py-6 text-[12px] font-black uppercase tracking-[0.2em] font-mono border-r-4 border-black text-center">Total Students</th>
                      <th className="text-left px-6 py-6 text-[12px] font-black uppercase tracking-[0.2em] font-mono border-r-4 border-black text-center">Avg Score</th>
                      <th className="text-left px-6 py-6 text-[12px] font-black uppercase tracking-[0.2em] font-mono border-r-4 border-black text-center">Test Papers</th>
                      <th className="text-center px-8 py-6 text-[12px] font-black uppercase tracking-[0.2em] font-mono">Overall Rating</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y-4 divide-black">
                    {companyInsights.map(c => (
                      <tr key={c.company} className="hover:bg-black hover:text-white transition-colors group">
                        <td className="px-8 py-5 flex items-center gap-4 border-r-4 border-black group-hover:border-white transition-colors">
                          <span className="w-10 h-10 border-4 border-black bg-white flex items-center justify-center text-xl shadow-[4px_4px_0px_#000] rotate-[-5deg] group-hover:rotate-0 transition-transform group-hover:bg-white group-hover:text-black">{c.logo}</span>
                          <span className="text-sm font-black uppercase tracking-tight">{c.company}</span>
                        </td>
                        <td className="px-6 py-5 text-lg font-black font-mono text-black group-hover:text-white text-center border-r-4 border-black group-hover:border-white transition-colors">{c.students.toLocaleString()}</td>
                        <td className="px-6 py-5 text-lg font-black font-mono text-center border-r-4 border-black group-hover:border-white transition-colors" style={{ color: c.color }}>{c.avgScore}%</td>
                        <td className="px-6 py-5 text-lg font-black font-mono text-black group-hover:text-white text-center border-r-4 border-black group-hover:border-white transition-colors">{c.papers}</td>
                        <td className="px-8 py-5">
                          <div className="flex flex-col items-center">
                            <div className="w-40 h-5 bg-black/10 border-4 border-black overflow-hidden group-hover:border-white transition-colors">
                              <div className="h-full border-r-4 border-black" style={{ background: c.color, width: `${c.avgScore}%` }} />
                            </div>
                            <span className="text-[10px] font-black mt-2 font-mono" style={{ color: c.color }}>{c.avgScore}% SCORE</span>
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

