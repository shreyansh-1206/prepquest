'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { platformKPIs, revenueData, userGrowthData, subscriptionPlans, activityLog, engagementFunnel } from '@/lib/mock-data/admin';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, BarChart, Bar, Cell } from 'recharts';
import { TrendingUp, TrendingDown, Users, Shield, DollarSign, BarChart3, Activity, ChevronRight, Crown } from 'lucide-react';
import Link from 'next/link';

export default function SuperAdminPage() {
  return (
    <AdminLayout role="super_admin">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold flex items-center gap-2"><Crown size={20} className="text-amber-400" /> Platform Overview</h1>
          <p className="text-sm text-slate-400">Enterprise control center — all platform metrics at a glance</p>
        </motion.div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {platformKPIs.map((kpi, i) => (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.03 + i * 0.03 }}
              className="glass-card p-4 hover:bg-white/[0.03] transition-all">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xl">{kpi.icon}</span>
                <div className={`flex items-center gap-0.5 text-[10px] font-medium ${kpi.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {kpi.change >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                  {Math.abs(kpi.change)}%
                </div>
              </div>
              <div className="text-lg font-bold">{kpi.value}</div>
              <div className="text-[10px] text-slate-500">{kpi.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Revenue + User Growth Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Revenue Chart */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="glass-card p-5">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-semibold">Revenue (MRR)</h3>
              <span className="text-emerald-400 text-[10px] flex items-center gap-0.5"><TrendingUp size={10} /> +22.1%</span>
            </div>
            <p className="text-[10px] text-slate-500 mb-3">Monthly recurring revenue trend</p>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                  <YAxis hide />
                  <Tooltip contentStyle={{ background: '#1e2044', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 8, fontSize: 11, color: '#f1f5f9' }}
                    formatter={(value: unknown) => [`₹${Number(value).toLocaleString()}`, 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#f59e0b" fill="url(#revenueGrad)" strokeWidth={2} />
                  <defs>
                    <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* User Growth */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="glass-card p-5">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-semibold">User Growth</h3>
              <span className="text-emerald-400 text-[10px] flex items-center gap-0.5"><TrendingUp size={10} /> +12.5%</span>
            </div>
            <p className="text-[10px] text-slate-500 mb-3">Platform user base trend</p>
            <div className="h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={userGrowthData} barSize={20}>
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                  <YAxis hide />
                  <Tooltip contentStyle={{ background: '#1e2044', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 8, fontSize: 11, color: '#f1f5f9' }} />
                  <Bar dataKey="total" radius={[4, 4, 0, 0]} fill="#8b5cf6" fillOpacity={0.6} />
                  <Bar dataKey="new" radius={[4, 4, 0, 0]} fill="#06b6d4" fillOpacity={0.6} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Subscriptions + Funnel + Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Subscription Plans */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="glass-card p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-semibold">Subscriptions</h3>
              <Link href="/super-admin/subscriptions" className="text-[10px] text-amber-400">Manage</Link>
            </div>
            <div className="space-y-3">
              {subscriptionPlans.map((plan, i) => (
                <motion.div key={plan.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + i * 0.05 }}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold"
                    style={{ background: `${plan.color}20`, color: plan.color }}>
                    {plan.name[0]}
                  </div>
                  <div className="flex-1">
                    <div className="text-xs font-medium">{plan.name}</div>
                    <div className="text-[9px] text-slate-500">{plan.subscribers.toLocaleString()} subscribers</div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs font-bold" style={{ color: plan.color }}>
                      {plan.price === 0 ? 'Free' : `₹${plan.price}`}
                    </div>
                    <div className="text-[8px] text-slate-500">{plan.interval}</div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Engagement Funnel */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-1">Conversion Funnel</h3>
            <p className="text-[10px] text-slate-500 mb-3">User journey conversion</p>
            <div className="space-y-2.5">
              {engagementFunnel.map((step, i) => (
                <div key={step.stage}>
                  <div className="flex justify-between text-[10px] mb-0.5">
                    <span className="text-slate-300">{step.stage}</span>
                    <span className="text-slate-500">{step.pct}%</span>
                  </div>
                  <div className="h-2.5 bg-white/5 rounded overflow-hidden relative">
                    <motion.div className="h-full rounded" initial={{ width: 0 }}
                      animate={{ width: `${step.pct}%` }}
                      transition={{ duration: 0.8, delay: 0.4 + i * 0.06 }}
                      style={{ background: i < 3 ? '#8b5cf6' : i < 5 ? '#f59e0b' : '#f43f5e' }} />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* System Activity */}
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
            className="glass-card p-5">
            <h3 className="text-sm font-semibold mb-3">System Activity</h3>
            <div className="space-y-3">
              {activityLog.map((log, i) => (
                <div key={i} className="flex gap-2.5">
                  <div className="flex flex-col items-center">
                    <div className={`w-1.5 h-1.5 rounded-full mt-1.5 ${
                      log.type === 'content' ? 'bg-purple-400' : log.type === 'system' ? 'bg-cyan-400' :
                      log.type === 'config' ? 'bg-amber-400' : 'bg-rose-400'
                    }`} />
                    {i < activityLog.length - 1 && <div className="w-px flex-1 bg-white/5 mt-1" />}
                  </div>
                  <div className="flex-1 pb-2">
                    <p className="text-[10px] text-slate-300">{log.action}</p>
                    <p className="text-[8px] text-slate-500 mt-0.5">{log.time} · {log.user}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Quick Nav */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Manage Admins', href: '/super-admin/admins', icon: Shield, color: '#06b6d4' },
            { label: 'Revenue Details', href: '/super-admin/revenue', icon: DollarSign, color: '#f59e0b' },
            { label: 'Full Analytics', href: '/super-admin/analytics', icon: BarChart3, color: '#8b5cf6' },
            { label: 'System Settings', href: '/super-admin/settings', icon: Activity, color: '#f43f5e' },
          ].map((item, i) => (
            <motion.div key={item.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45 + i * 0.04 }}
              whileHover={{ scale: 1.02, y: -2 }}>
              <Link href={item.href} className="glass-card p-4 flex items-center gap-3 group hover:border-white/10 transition-all block">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: `${item.color}15` }}>
                  <item.icon size={18} style={{ color: item.color }} />
                </div>
                <div className="flex-1">
                  <div className="text-xs font-medium">{item.label}</div>
                </div>
                <ChevronRight size={14} className="text-slate-600 group-hover:text-white transition-colors" />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
