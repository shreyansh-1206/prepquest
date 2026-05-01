'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { userGrowthData, categoryPerformance, engagementFunnel, companyInsights } from '@/lib/mock-data/admin';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, BarChart, Bar, Cell } from 'recharts';
import { BarChart3, TrendingUp, Globe } from 'lucide-react';

export default function SuperAdminAnalyticsPage() {
  return (
    <AdminLayout role="super_admin">
      <div className="max-w-7xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold flex items-center gap-2"><Globe size={20} className="text-amber-400" /> Global Analytics</h1>
          <p className="text-sm text-slate-400">Platform-wide performance and engagement metrics</p>
        </motion.div>

        {/* User Growth */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-3">Platform Growth</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={userGrowthData}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                <YAxis hide />
                <Tooltip contentStyle={{ background: '#1e2044', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 8, fontSize: 11, color: '#f1f5f9' }} />
                <Area type="monotone" dataKey="total" stroke="#f59e0b" fill="#f59e0b20" strokeWidth={2} />
                <Area type="monotone" dataKey="active" stroke="#8b5cf6" fill="#8b5cf620" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Engagement Funnel */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-3">User Funnel</h3>
            <div className="space-y-2.5">
              {engagementFunnel.map((step, i) => (
                <div key={step.stage}>
                  <div className="flex justify-between text-[10px] mb-0.5">
                    <span className="text-slate-300">{step.stage}</span>
                    <span className="text-slate-500">{step.count.toLocaleString()} ({step.pct}%)</span>
                  </div>
                  <div className="h-3 bg-white/5 rounded-full overflow-hidden">
                    <motion.div className="h-full rounded-full" initial={{ width: 0 }}
                      animate={{ width: `${step.pct}%` }}
                      transition={{ duration: 0.8, delay: 0.15 + i * 0.06 }}
                      style={{ background: `linear-gradient(90deg, #f59e0b, ${i >= 4 ? '#f43f5e' : '#8b5cf6'})` }} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Category Performance */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-3">Category Analytics</h3>
            <div className="h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryPerformance} barSize={32}>
                  <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                  <YAxis hide />
                  <Tooltip contentStyle={{ background: '#1e2044', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 8, fontSize: 11, color: '#f1f5f9' }} />
                  <Bar dataKey="avgScore" radius={[6, 6, 0, 0]}>
                    {categoryPerformance.map((e, i) => <Cell key={i} fill={e.color} fillOpacity={0.7} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Company Table */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-3">Company-wise Insights</h3>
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
                    <td className="px-3 py-3 flex items-center gap-2"><span className="text-lg">{c.logo}</span><span className="text-xs font-medium">{c.company}</span></td>
                    <td className="px-3 py-3 text-xs text-slate-400">{c.students.toLocaleString()}</td>
                    <td className="px-3 py-3 text-xs font-medium" style={{ color: c.color }}>{c.avgScore}%</td>
                    <td className="px-3 py-3 text-xs text-slate-400">{c.papers}</td>
                    <td className="px-3 py-3"><div className="w-24 h-1.5 bg-white/5 rounded-full"><div className="h-full rounded-full" style={{ background: c.color, width: `${c.avgScore}%` }} /></div></td>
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
