'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { 
  DollarSign, CreditCard, TrendingUp, Users, 
  Crown, ShieldCheck, Zap, ArrowUpRight, 
  Package, CheckCircle2, MoreVertical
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
    color: 'text-slate-400',
    bg: 'bg-slate-500/10'
  },
  {
    name: 'Pro Career',
    price: '$12/mo',
    users: '2,150',
    growth: '+28%',
    features: ['Unlimited Mock Tests', 'Company-specific papers', 'Full AI Feedback'],
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
    popular: true
  },
  {
    name: 'Elite Scholar',
    price: '$29/mo',
    users: '420',
    growth: '+45%',
    features: ['1-on-1 AI Mentorship', 'Private Study Rooms', 'Interview Guarantee'],
    color: 'text-purple-400',
    bg: 'bg-purple-500/10'
  }
];

export default function MonetizationPage() {
  return (
    <AdminLayout role="super_admin">
      <div className="max-w-7xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <DollarSign size={24} className="text-emerald-400" /> Monetization & Revenue
          </h1>
          <p className="text-sm text-slate-400 mt-1">Track subscriptions, platform revenue, and tier performance</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Monthly Revenue', value: '$5,100', change: '+18%', icon: <DollarSign className="text-emerald-400" /> },
            { label: 'Active Subscriptions', value: '2,570', change: '+12%', icon: <Users className="text-blue-400" /> },
            { label: 'Avg. Order Value', value: '$18.50', change: '+5%', icon: <CreditCard className="text-purple-400" /> },
            { label: 'Conversion Rate', value: '4.2%', change: '+0.8%', icon: <TrendingUp className="text-amber-400" /> },
          ].map((stat, i) => (
            <motion.div 
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="glass-card p-5"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-white/5 rounded-lg">{stat.icon}</div>
                <div className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full">{stat.change}</div>
              </div>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Chart */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="lg:col-span-2 glass-card p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold flex items-center gap-2">
                <TrendingUp size={18} className="text-cyan-400" /> Revenue Growth
              </h3>
              <select className="bg-white/5 border border-white/10 rounded-lg text-xs text-slate-400 px-3 py-1 outline-none">
                <option>Last 6 Months</option>
                <option>Last Year</option>
              </select>
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                  <Tooltip 
                    contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, fontSize: 12 }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#revenueGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Subscription Tiers */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm ml-1 flex items-center gap-2">
              <Package size={16} className="text-purple-400" /> Plan Performance
            </h3>
            {tiers.map((tier, i) => (
              <motion.div 
                key={tier.name}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className={cn(
                  "glass-card p-4 relative group hover:border-purple-500/30 transition-all",
                  tier.popular && "border-purple-500/20 bg-purple-500/5"
                )}
              >
                {tier.popular && (
                  <div className="absolute -top-2 -right-2 px-2 py-0.5 bg-purple-500 text-[8px] font-bold text-white rounded-full shadow-lg">
                    BEST SELLER
                  </div>
                )}
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="text-xs font-bold">{tier.name}</div>
                    <div className="text-[10px] text-slate-500">{tier.price}</div>
                  </div>
                  <div className="text-[10px] text-emerald-400 font-bold">{tier.growth}</div>
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                    <div className={cn("h-full", tier.bg.replace('/10', ''))} style={{ width: '70%' }} />
                  </div>
                  <div className="text-[10px] text-slate-400 font-medium">{tier.users} users</div>
                </div>
                <div className="space-y-1.5">
                  {tier.features.slice(0, 2).map(f => (
                    <div key={f} className="flex items-center gap-1.5 text-[9px] text-slate-500">
                      <CheckCircle2 size={10} className="text-emerald-500" /> {f}
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Transactions Table */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card overflow-hidden"
        >
          <div className="p-4 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Recent Transactions</h3>
            <button className="text-[10px] text-purple-400 hover:underline">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium">STUDENT</th>
                  <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium">PLAN</th>
                  <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium">DATE</th>
                  <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium">AMOUNT</th>
                  <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium">STATUS</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'Alex Johnson', plan: 'Elite Scholar', date: 'Oct 24, 2026', amount: '$29.00', status: 'Success' },
                  { name: 'Sarah Miller', plan: 'Pro Career', date: 'Oct 24, 2026', amount: '$12.00', status: 'Success' },
                  { name: 'Michael Chen', plan: 'Pro Career', date: 'Oct 23, 2026', amount: '$12.00', status: 'Success' },
                  { name: 'Emma Wilson', plan: 'Elite Scholar', date: 'Oct 22, 2026', amount: '$29.00', status: 'Processing' },
                ].map((t, i) => (
                  <tr key={i} className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-bold">{t.name[0]}</div>
                        <span className="text-xs font-medium">{t.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">{t.plan}</td>
                    <td className="px-4 py-3 text-xs text-slate-400">{t.date}</td>
                    <td className="px-4 py-3 text-xs font-bold text-white">{t.amount}</td>
                    <td className="px-4 py-3">
                      <span className={cn(
                        "text-[9px] px-2 py-0.5 rounded-full font-bold",
                        t.status === 'Success' ? "bg-emerald-500/15 text-emerald-400" : "bg-amber-500/15 text-amber-400"
                      )}>{t.status}</span>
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
