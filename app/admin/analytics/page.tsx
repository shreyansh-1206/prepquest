'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { categoryPerformance, companyInsights, engagementFunnel, userGrowthData } from '@/lib/mock-data/admin';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, Tooltip, AreaChart, Area } from 'recharts';
import { TrendingUp, Users, Target, Zap, BarChart3 } from 'lucide-react';

export default function AdminAnalyticsPage() {
  return (
    <AdminLayout role="admin">
      <div className="max-w-7xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold flex items-center gap-2"><BarChart3 size={20} className="text-cyan-400" /> Student Analytics</h1>
          <p className="text-sm text-slate-400">Deep dive into student engagement and performance</p>
        </motion.div>

        {/* User Growth */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-1">User Growth</h3>
          <p className="text-[10px] text-slate-500 mb-3">Total, new, and active users over time</p>
          <div className="h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={userGrowthData}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                <YAxis hide />
                <Tooltip contentStyle={{ background: '#1e2044', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 8, fontSize: 11, color: '#f1f5f9' }} />
                <Area type="monotone" dataKey="total" stroke="#8b5cf6" fill="#8b5cf630" strokeWidth={2} />
                <Area type="monotone" dataKey="active" stroke="#06b6d4" fill="#06b6d420" strokeWidth={2} />
                <Area type="monotone" dataKey="new" stroke="#10b981" fill="#10b98120" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center gap-4 mt-2">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400"><div className="w-2.5 h-2.5 rounded bg-purple-500" /> Total</div>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400"><div className="w-2.5 h-2.5 rounded bg-cyan-500" /> Active</div>
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400"><div className="w-2.5 h-2.5 rounded bg-emerald-500" /> New</div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Engagement Funnel */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-1">Engagement Funnel</h3>
            <p className="text-[10px] text-slate-500 mb-4">User journey conversion rates</p>
            <div className="space-y-3">
              {engagementFunnel.map((step, i) => (
                <div key={step.stage}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-300">{step.stage}</span>
                    <span className="text-slate-400">{step.count.toLocaleString()} ({step.pct}%)</span>
                  </div>
                  <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                    <motion.div className="h-full rounded-full" initial={{ width: 0 }}
                      animate={{ width: `${step.pct}%` }}
                      transition={{ duration: 0.8, delay: 0.15 + i * 0.06 }}
                      style={{ background: `linear-gradient(90deg, #8b5cf6 0%, ${i >= 4 ? '#f43f5e' : '#06b6d4'} 100%)` }} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Category Analysis */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-1">Question Performance</h3>
            <p className="text-[10px] text-slate-500 mb-3">Pass rate and avg scores by category</p>
            <div className="space-y-3">
              {categoryPerformance.map((cat, i) => (
                <div key={cat.category} className="flex items-center gap-3">
                  <div className="w-16 text-xs text-slate-400">{cat.category}</div>
                  <div className="flex-1">
                    <div className="flex gap-1 mb-0.5">
                      <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                        <motion.div className="h-full rounded-full" style={{ background: cat.color }}
                          initial={{ width: 0 }} animate={{ width: `${cat.avgScore}%` }}
                          transition={{ duration: 0.7, delay: 0.2 + i * 0.05 }} />
                      </div>
                    </div>
                  </div>
                  <div className="text-right w-20">
                    <div className="text-xs font-medium" style={{ color: cat.color }}>{cat.avgScore}% avg</div>
                    <div className="text-[8px] text-slate-500">{cat.totalAttempts.toLocaleString()} attempts</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Company Insights Table */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-3">Company-wise Prep Insights</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-3 py-2 text-[10px] text-slate-500 font-medium">COMPANY</th>
                  <th className="text-left px-3 py-2 text-[10px] text-slate-500 font-medium">STUDENTS</th>
                  <th className="text-left px-3 py-2 text-[10px] text-slate-500 font-medium">AVG SCORE</th>
                  <th className="text-left px-3 py-2 text-[10px] text-slate-500 font-medium">PAPERS</th>
                  <th className="text-left px-3 py-2 text-[10px] text-slate-500 font-medium">PERFORMANCE</th>
                </tr>
              </thead>
              <tbody>
                {companyInsights.map(c => (
                  <tr key={c.company} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                    <td className="px-3 py-3 flex items-center gap-2"><span className="text-lg">{c.logo}</span> <span className="text-xs font-medium">{c.company}</span></td>
                    <td className="px-3 py-3 text-xs text-slate-400">{c.students.toLocaleString()}</td>
                    <td className="px-3 py-3 text-xs font-medium" style={{ color: c.color }}>{c.avgScore}%</td>
                    <td className="px-3 py-3 text-xs text-slate-400">{c.papers}</td>
                    <td className="px-3 py-3">
                      <div className="w-24 h-1.5 bg-white/5 rounded-full overflow-hidden">
                        <div className="h-full rounded-full" style={{ background: c.color, width: `${c.avgScore}%` }} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
