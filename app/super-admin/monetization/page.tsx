'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { 
  DollarSign, CreditCard, TrendingUp, Users, 
  Package, CheckCircle2
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

const revenueData = [
  { month: 'Jan', revenue: 1200 },
  { month: 'Feb', revenue: 2100 },
  { month: 'Mar', revenue: 1800 },
  { month: 'Apr', revenue: 3400 },
  { month: 'May', revenue: 4200 },
  { month: 'Jun', revenue: 5100 },
];

const tiers = [
  {
    name: 'Free Starter',
    price: '$0',
    users: '8,420',
    growth: '+12%',
    features: ['Basic Quizzes', 'Public Arena', 'Limited AI Coach'],
    color: '#94A3B8'
  },
  {
    name: 'Pro Career',
    price: '$12/mo',
    users: '2,150',
    growth: '+28%',
    features: ['Unlimited Mock Tests', 'Company-specific papers', 'Full AI Feedback'],
    color: '#6D5DFC',
    popular: true
  },
  {
    name: 'Elite Scholar',
    price: '$29/mo',
    users: '420',
    growth: '+45%',
    features: ['1-on-1 AI Mentorship', 'Private Study Rooms', 'Interview Guarantee'],
    color: '#8B5CF6'
  }
];

export default function MonetizationPage() {
  return (
    <AdminLayout role="super_admin">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <DollarSign size={24} style={{ color: 'var(--color-primary)' }} /> Monetization Overview
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Monitor billing, sub rates, tier plans, and platform revenue metrics</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', fontSize: '12px', fontWeight: 600 }}>
            Fiscal Year FY 2026-27
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Monthly Revenue', value: '$5,100', change: '+18%', icon: DollarSign, color: '#22C55E' },
            { label: 'Subscriptions', value: '2,570', change: '+12%', icon: Users, color: '#6D5DFC' },
            { label: 'Avg Order Value', value: '$18.50', change: '+5%', icon: CreditCard, color: '#F59E0B' },
            { label: 'Conversion Rate', value: '4.2%', change: '+0.8%', icon: TrendingUp, color: '#EF4444' },
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div 
                key={stat.label}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-5"
                style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="w-9 h-9 flex items-center justify-center" style={{ background: `${stat.color}12`, borderRadius: 'var(--radius-md)' }}>
                    <Icon size={16} style={{ color: stat.color }} />
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5" style={{ background: 'rgba(34,197,94,0.1)', color: 'var(--color-success)', borderRadius: 'var(--radius-full)' }}>{stat.change}</span>
                </div>
                <div className="text-2xl font-bold mb-0.5" style={{ color: 'var(--color-text-primary)' }}>{stat.value}</div>
                <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{stat.label}</div>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Chart */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="lg:col-span-2 p-6"
            style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}
          >
            <div className="flex items-center justify-between mb-6 pb-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
              <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
                <TrendingUp size={16} style={{ color: 'var(--color-primary)' }} /> Revenue Trend
              </h3>
              <select className="bg-white text-xs font-semibold px-2.5 py-1 border rounded cursor-pointer" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                <option>Last 6 Months</option>
                <option>Last Year</option>
              </select>
            </div>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-secondary)', fontSize: 10, fontWeight: 500 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-secondary)', fontSize: 10, fontWeight: 500 }} />
                  <Tooltip 
                    contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: 11, fontWeight: 600, boxShadow: 'var(--shadow-2)', color: 'var(--color-text-primary)' }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="var(--color-primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Subscription Tiers */}
          <div className="space-y-4">
            <h3 className="font-semibold text-sm flex items-center gap-2 pb-2" style={{ color: 'var(--color-text-primary)', borderBottom: '1px solid var(--color-border)' }}>
              <Package size={16} style={{ color: 'var(--color-primary)' }} /> Subscription Plans
            </h3>
            {tiers.map((tier, i) => (
              <motion.div 
                key={tier.name}
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="p-4 relative"
                style={{
                  background: 'var(--color-surface)',
                  borderRadius: 'var(--radius-xl)',
                  border: `1px solid ${tier.popular ? 'var(--color-primary)' : 'var(--color-border)'}`,
                  boxShadow: 'var(--shadow-2)'
                }}
              >
                {tier.popular && (
                  <div className="absolute top-3 right-3 px-2.5 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider"
                    style={{ background: 'var(--color-primary)', borderRadius: 'var(--radius-full)' }}>
                    Popular
                  </div>
                )}
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>{tier.name}</div>
                    <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{tier.price}</div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5" style={{ background: 'rgba(34,197,94,0.1)', color: 'var(--color-success)', borderRadius: 'var(--radius-full)' }}>{tier.growth}</span>
                </div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-border)' }}>
                    <div className="h-full" style={{ width: '70%', background: tier.color }} />
                  </div>
                  <div className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>{tier.users} users</div>
                </div>
                <div className="space-y-1.5 pt-3" style={{ borderTop: '1px solid var(--color-border)' }}>
                  {tier.features.slice(0, 2).map(f => (
                    <div key={f} className="flex items-center gap-2 text-[10px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                      <CheckCircle2 size={12} style={{ color: 'var(--color-success)' }} /> {f}
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Transactions Table */}
        <motion.div 
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)', overflow: 'hidden' }}
        >
          <div className="p-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface-secondary)' }}>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Recent Transactions</h3>
            <button className="px-3 py-1.5 text-xs font-semibold" style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)', borderRadius: 'var(--radius-md)' }}>Export CSV</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['User', 'Tier', 'Timestamp', 'Amount', 'Status'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold" style={{ color: 'var(--color-text-muted)', background: 'var(--color-surface-secondary)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'Alex Johnson', plan: 'Elite Scholar', date: 'Oct 24, 2026', amount: '$29.00', status: 'verified' },
                  { name: 'Sarah Miller', plan: 'Pro Career', date: 'Oct 24, 2026', amount: '$12.00', status: 'verified' },
                  { name: 'Michael Chen', plan: 'Pro Career', date: 'Oct 23, 2026', amount: '$12.00', status: 'verified' },
                  { name: 'Emma Wilson', plan: 'Elite Scholar', date: 'Oct 22, 2026', amount: '$29.00', status: 'pending' },
                ].map((t, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--color-border)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 flex items-center justify-center text-xs font-bold text-white" style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-full)' }}>
                          {t.name[0]}
                        </div>
                        <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{t.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>{t.plan}</td>
                    <td className="px-5 py-4 text-xs" style={{ color: 'var(--color-text-muted)' }}>{t.date}</td>
                    <td className="px-5 py-4 text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>{t.amount}</td>
                    <td className="px-5 py-4">
                      <span className="text-xs font-medium px-2.5 py-1 capitalize" style={{
                        background: t.status === 'verified' ? 'rgba(34,197,94,0.1)' : 'rgba(245,158,11,0.1)',
                        color: t.status === 'verified' ? 'var(--color-success)' : '#D97706',
                        borderRadius: 'var(--radius-full)'
                      }}>{t.status}</span>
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
