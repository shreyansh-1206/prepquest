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
          <h1 className="text-3xl font-bold font-display text-black flex items-center gap-2">
            <DollarSign size={28} strokeWidth={3} className="text-black" /> Monetization & Revenue
          </h1>
          <p className="text-sm font-bold font-mono text-black/60 mt-1">Track subscriptions, platform revenue, and tier performance</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Monthly Revenue', value: '$5,100', change: '+18%', icon: <DollarSign className="text-black" /> },
            { label: 'Active Subscriptions', value: '2,570', change: '+12%', icon: <Users className="text-black" /> },
            { label: 'Avg. Order Value', value: '$18.50', change: '+5%', icon: <CreditCard className="text-black" /> },
            { label: 'Conversion Rate', value: '4.2%', change: '+0.8%', icon: <TrendingUp className="text-black" /> },
          ].map((stat, i) => (
            <motion.div 
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white border-2 border-black p-5 shadow-[4px_4px_0px_#111111] hover:bg-[var(--primary)] transition-colors group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 border-2 border-black bg-white shadow-[2px_2px_0px_#111111] group-hover:bg-white">{stat.icon}</div>
                <div className="text-[10px] text-black font-black bg-[var(--primary)] border border-black px-2 py-0.5 rounded-none">{stat.change}</div>
              </div>
              <div className="text-3xl font-display font-bold text-black">{stat.value}</div>
              <div className="text-xs font-bold font-mono text-black/60 mt-1 uppercase tracking-wider">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Chart */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="lg:col-span-2 bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold font-display text-black flex items-center gap-2">
                <TrendingUp size={20} strokeWidth={3} className="text-black" /> Revenue Growth
              </h3>
              <select className="bg-white border-2 border-black text-[10px] font-bold text-black px-2 py-1 outline-none shadow-[2px_2px_0px_#111111]">
                <option>Last 6 Months</option>
                <option>Last Year</option>
              </select>
            </div>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'black', fontSize: 10, fontWeight: 'bold' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'black', fontSize: 10, fontWeight: 'bold' }} />
                  <Tooltip 
                    contentStyle={{ background: 'white', border: '2px solid black', borderRadius: 0, fontSize: 11, fontWeight: 'bold', boxShadow: '4px 4px 0px 0px rgba(17,17,17,1)' }}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="black" strokeWidth={4} fillOpacity={1} fill="#d1ff4d" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Subscription Tiers */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm ml-1 flex items-center gap-2 uppercase tracking-widest text-black/60">
              <Package size={16} strokeWidth={3} className="text-black" /> Plan Performance
            </h3>
            {tiers.map((tier, i) => (
              <motion.div 
                key={tier.name}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className={cn(
                  "bg-white border-2 border-black p-4 relative shadow-[4px_4px_0px_#111111] hover:bg-[var(--primary)] transition-all",
                  tier.popular && "border-4 shadow-[6px_6px_0px_#111111]"
                )}
              >
                {tier.popular && (
                  <div className="absolute -top-3 -right-3 px-2 py-1 bg-[var(--secondary)] border-2 border-black text-[8px] font-black text-black shadow-[2px_2px_0px_#111111] tracking-widest">
                    BEST SELLER
                  </div>
                )}
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="text-sm font-bold font-display text-black">{tier.name}</div>
                    <div className="text-xs font-mono font-bold text-black/60">{tier.price}</div>
                  </div>
                  <div className="text-[10px] text-green-600 font-black bg-white border border-black px-1.5 py-0.5">{tier.growth}</div>
                </div>
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex-1 h-2 bg-black/5 border border-black rounded-none overflow-hidden">
                    <div className="h-full bg-black" style={{ width: '70%' }} />
                  </div>
                  <div className="text-[10px] text-black font-black font-mono">{tier.users} users</div>
                </div>
                <div className="space-y-2">
                  {tier.features.slice(0, 2).map(f => (
                    <div key={f} className="flex items-center gap-1.5 text-[10px] font-bold text-black/80">
                      <CheckCircle2 size={12} strokeWidth={3} className="text-black" /> {f}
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
          className="bg-white border-4 border-black shadow-[8px_8px_0px_#111111] overflow-hidden"
        >
          <div className="p-4 border-b-4 border-black flex items-center justify-between bg-black/5">
            <h3 className="text-base font-bold text-black uppercase tracking-tight">Recent Transactions</h3>
            <button className="text-[10px] font-black uppercase tracking-widest text-black hover:bg-[var(--primary)] border-2 border-black px-2 py-1 shadow-[2px_2px_0px_#111111]">View All</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-black">
              <thead>
                <tr className="border-b-2 border-black bg-black/5">
                  <th className="text-left px-4 py-4 text-[10px] font-black uppercase tracking-widest font-mono">STUDENT</th>
                  <th className="text-left px-4 py-4 text-[10px] font-black uppercase tracking-widest font-mono">PLAN</th>
                  <th className="text-left px-4 py-4 text-[10px] font-black uppercase tracking-widest font-mono">DATE</th>
                  <th className="text-left px-4 py-4 text-[10px] font-black uppercase tracking-widest font-mono">AMOUNT</th>
                  <th className="text-left px-4 py-4 text-[10px] font-black uppercase tracking-widest font-mono text-right">STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black/5">
                {[
                  { name: 'Alex Johnson', plan: 'Elite Scholar', date: 'Oct 24, 2026', amount: '$29.00', status: 'Success' },
                  { name: 'Sarah Miller', plan: 'Pro Career', date: 'Oct 24, 2026', amount: '$12.00', status: 'Success' },
                  { name: 'Michael Chen', plan: 'Pro Career', date: 'Oct 23, 2026', amount: '$12.00', status: 'Success' },
                  { name: 'Emma Wilson', plan: 'Elite Scholar', date: 'Oct 22, 2026', amount: '$29.00', status: 'Processing' },
                ].map((t, i) => (
                  <tr key={i} className="hover:bg-[var(--primary)]/10 transition-colors">
                    <td className="px-4 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 border-2 border-black bg-[var(--secondary)] flex items-center justify-center text-xs font-bold shadow-[2px_2px_0px_#111111]">{t.name[0]}</div>
                        <span className="text-sm font-bold">{t.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs font-bold font-mono text-black/70">{t.plan}</td>
                    <td className="px-4 py-4 text-xs font-bold font-mono text-black/70">{t.date}</td>
                    <td className="px-4 py-4 text-sm font-black font-mono">{t.amount}</td>
                    <td className="px-4 py-4 text-right">
                      <span className={cn(
                        "text-[10px] font-black uppercase tracking-widest px-2 py-1 border-2 border-black shadow-[2px_2px_0px_#111111]",
                        t.status === 'Success' ? "bg-[var(--primary)]" : "bg-[var(--secondary)]"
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
