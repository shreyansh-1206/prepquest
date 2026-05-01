'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { revenueData, subscriptionPlans } from '@/lib/mock-data/admin';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip, BarChart, Bar, Cell } from 'recharts';
import { DollarSign, TrendingUp, Users, CreditCard } from 'lucide-react';

export default function RevenuePage() {
  const totalRevenue = subscriptionPlans.reduce((sum, p) => sum + p.revenue, 0);
  const totalSubs = subscriptionPlans.filter(p => p.price > 0).reduce((sum, p) => sum + p.subscribers, 0);

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-6xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold flex items-center gap-2"><DollarSign size={20} className="text-amber-400" /> Revenue Dashboard</h1>
          <p className="text-sm text-slate-400">Financial overview and subscription analytics</p>
        </motion.div>

        {/* Revenue KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Total MRR', value: `₹${(totalRevenue / 100).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`, icon: '💰', change: 22.1, color: '#f59e0b' },
            { label: 'Paid Subscribers', value: totalSubs.toLocaleString(), icon: '👥', change: 15.3, color: '#8b5cf6' },
            { label: 'ARPU', value: `₹${Math.round(totalRevenue / totalSubs / 100)}`, icon: '📊', change: 8.7, color: '#06b6d4' },
            { label: 'Churn Rate', value: '2.3%', icon: '📉', change: -1.2, color: '#10b981' },
          ].map((kpi, i) => (
            <motion.div key={kpi.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.04 }} className="glass-card p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xl">{kpi.icon}</span>
                <span className={`text-[10px] font-medium flex items-center gap-0.5 ${kpi.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  <TrendingUp size={10} /> {Math.abs(kpi.change)}%
                </span>
              </div>
              <div className="text-lg font-bold">{kpi.value}</div>
              <div className="text-[10px] text-slate-500">{kpi.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Revenue Chart */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-3">Revenue Trend</h3>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData}>
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                <YAxis hide />
                <Tooltip contentStyle={{ background: '#1e2044', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 8, fontSize: 11, color: '#f1f5f9' }}
                  formatter={(value: unknown) => [`₹${Number(value).toLocaleString()}`, 'Revenue']} />
                <Area type="monotone" dataKey="revenue" stroke="#f59e0b" fill="url(#revGrad2)" strokeWidth={2.5} />
                <defs>
                  <linearGradient id="revGrad2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f59e0b" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Plan Breakdown */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-3">Plan Revenue Breakdown</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {subscriptionPlans.map((plan, i) => (
              <motion.div key={plan.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + i * 0.05 }}
                className="p-4 rounded-xl border-2 transition-all hover:scale-[1.02]"
                style={{ borderColor: `${plan.color}30`, background: `${plan.color}08` }}>
                <div className="text-sm font-bold mb-0.5" style={{ color: plan.color }}>{plan.name}</div>
                <div className="text-xl font-bold mb-1">₹{plan.price === 0 ? '0' : plan.price}<span className="text-[10px] text-slate-500">/{plan.interval.slice(0, 2)}</span></div>
                <div className="text-[10px] text-slate-400 mb-2">{plan.subscribers.toLocaleString()} subscribers</div>
                <div className="text-xs font-medium" style={{ color: plan.color }}>
                  ₹{(plan.revenue / 100).toLocaleString()} revenue
                </div>
                <div className="mt-2 space-y-0.5">
                  {plan.features.slice(0, 3).map(f => (
                    <div key={f} className="text-[8px] text-slate-500">✓ {f}</div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
