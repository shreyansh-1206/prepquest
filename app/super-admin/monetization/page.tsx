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
      <div className="max-w-7xl mx-auto space-y-12">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b-8 border-black pb-8">
          <div>
            <h1 className="text-5xl font-black font-display text-black flex items-center gap-4 uppercase tracking-tighter leading-none">
              <DollarSign size={48} strokeWidth={4} className="text-black" /> Capital flow
            </h1>
            <p className="text-xs font-black font-mono text-black/40 mt-3 uppercase tracking-[0.2em] bg-black/5 inline-block px-4 py-2 border-4 border-black shadow-[4px_4px_0px_#000]">Treasury Streams & Subscription Node [ACTIVE]</p>
          </div>
          <div className="flex gap-4">
             <div className="bg-black text-[var(--primary)] border-4 border-black px-6 py-4 shadow-[6px_6px_0px_#000] flex flex-col justify-center">
                <span className="text-[10px] font-black uppercase text-white/40 leading-none mb-1">Fiscal Year</span>
                <span className="text-xs font-black uppercase text-white leading-none">FY 2026-27</span>
             </div>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { label: 'Monthly Revenue', value: '$5,100', change: '+18%', icon: <DollarSign size={24} strokeWidth={4} className="text-black" />, color: '#d1ff4d' },
            { label: 'Active Subscriptions', value: '2,570', change: '+12%', icon: <Users size={24} strokeWidth={4} className="text-black" />, color: '#b68cf2' },
            { label: 'Avg. Order Value', value: '$18.50', change: '+5%', icon: <CreditCard size={24} strokeWidth={4} className="text-black" />, color: '#ffda4d' },
            { label: 'Conversion Rate', value: '4.2%', change: '+0.8%', icon: <TrendingUp size={24} strokeWidth={4} className="text-black" />, color: '#ff6b6b' },
          ].map((stat, i) => (
            <motion.div 
              key={stat.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-white border-4 border-black p-8 shadow-[12px_12px_0px_#111111] hover:bg-black group transition-all hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none"
            >
              <div className="flex justify-between items-start mb-8">
                <div className="p-4 border-4 border-black bg-white shadow-[4px_4px_0px_#000] group-hover:shadow-none group-hover:bg-white transition-all" style={{ background: stat.color }}>{stat.icon}</div>
                <div className="text-[10px] text-black font-black bg-[var(--primary)] border-4 border-black px-3 py-1 shadow-[3px_3px_0px_#000] group-hover:bg-white group-hover:shadow-none group-hover:translate-x-[2px] group-hover:translate-y-[2px] transition-all">{stat.change}</div>
              </div>
              <div className="text-4xl font-display font-black text-black group-hover:text-white leading-none tracking-tighter mb-2">{stat.value}</div>
              <div className="text-[10px] font-black font-mono text-black/60 group-hover:text-white/40 uppercase tracking-[0.2em]">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Revenue Chart */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="lg:col-span-2 bg-white border-4 border-black p-8 shadow-[16px_16px_0px_#111111]"
          >
            <div className="flex items-center justify-between mb-10 border-b-4 border-black pb-4">
              <h3 className="text-2xl font-black text-black flex items-center gap-4 uppercase tracking-tighter">
                <TrendingUp size={32} strokeWidth={4} className="text-black" /> Growth vector
              </h3>
              <select className="bg-black text-white border-4 border-black text-[10px] font-black uppercase tracking-widest px-4 py-2 outline-none shadow-[4px_4px_0px_var(--primary)] focus:shadow-none focus:translate-x-[2px] focus:translate-y-[2px] transition-all cursor-pointer">
                <option>Last 6 Months</option>
                <option>Last Year</option>
              </select>
            </div>
            <div className="h-[350px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: 'black', fontSize: 12, fontWeight: 900 }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: 'black', fontSize: 12, fontWeight: 900 }} />
                  <Tooltip 
                    contentStyle={{ background: 'white', border: '4px solid black', borderRadius: 0, fontSize: 12, fontWeight: 900, boxShadow: '8px 8px 0px 0px rgba(17,17,17,1)', textTransform: 'uppercase' }}
                  />
                  <Area type="step" dataKey="revenue" stroke="black" strokeWidth={6} fillOpacity={1} fill="#d1ff4d" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Subscription Tiers */}
          <div className="space-y-8">
            <h3 className="font-black text-xl flex items-center gap-4 uppercase tracking-tighter text-black border-b-4 border-black pb-2">
              <Package size={24} strokeWidth={4} className="text-black" /> Tier efficiency
            </h3>
            {tiers.map((tier, i) => (
              <motion.div 
                key={tier.name}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className={cn(
                  "bg-white border-4 border-black p-6 relative shadow-[8px_8px_0px_#111111] hover:bg-black group transition-all hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none",
                  tier.popular && "border-8 bg-[var(--primary)]/5"
                )}
              >
                {tier.popular && (
                  <div className="absolute -top-6 -right-6 px-4 py-2 bg-black border-4 border-black text-[10px] font-black text-[var(--primary)] shadow-[6px_6px_0px_#000] tracking-[0.2em] rotate-[10deg]">
                    ELITE_TIER
                  </div>
                )}
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <div className="text-xl font-black font-display text-black group-hover:text-white uppercase leading-none mb-2">{tier.name}</div>
                    <div className="text-sm font-black font-mono text-black/40 group-hover:text-white/40 uppercase tracking-widest">{tier.price}</div>
                  </div>
                  <div className="text-[10px] text-black font-black bg-[var(--primary)] border-2 border-black px-2 py-1 shadow-[3px_3px_0px_#000] group-hover:bg-white transition-colors">{tier.growth}</div>
                </div>
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex-1 h-4 bg-black/5 border-4 border-black overflow-hidden group-hover:border-white transition-colors">
                    <div className="h-full bg-black group-hover:bg-white transition-colors" style={{ width: '70%' }} />
                  </div>
                  <div className="text-[10px] text-black/60 group-hover:text-white/40 font-black font-mono uppercase">{tier.users} nodes</div>
                </div>
                <div className="space-y-3 border-t-2 border-black/10 group-hover:border-white/10 pt-4">
                  {tier.features.slice(0, 2).map(f => (
                    <div key={f} className="flex items-center gap-3 text-[10px] font-black text-black group-hover:text-white uppercase tracking-widest">
                      <CheckCircle2 size={16} strokeWidth={4} className="text-black group-hover:text-white" /> {f}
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
          className="bg-white border-4 border-black shadow-[16px_16px_0px_#111111] overflow-hidden"
        >
          <div className="p-6 border-b-4 border-black flex items-center justify-between bg-black text-white">
            <h3 className="text-xl font-black uppercase tracking-widest">Recent Node Uplinks</h3>
            <button className="text-[10px] font-black uppercase tracking-widest text-black bg-[var(--primary)] border-4 border-black px-4 py-2 shadow-[4px_4px_0px_#fff] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all">Export_Stream</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-black border-collapse">
              <thead>
                <tr className="border-b-4 border-black bg-black/5">
                  <th className="text-left px-8 py-6 text-[12px] font-black uppercase tracking-[0.2em] font-mono border-r-4 border-black">Origin Node</th>
                  <th className="text-left px-6 py-6 text-[12px] font-black uppercase tracking-[0.2em] font-mono border-r-4 border-black">Protocol</th>
                  <th className="text-left px-6 py-6 text-[12px] font-black uppercase tracking-[0.2em] font-mono border-r-4 border-black text-center">Timestamp</th>
                  <th className="text-left px-6 py-6 text-[12px] font-black uppercase tracking-[0.2em] font-mono border-r-4 border-black text-center">Volume</th>
                  <th className="text-center px-8 py-6 text-[12px] font-black uppercase tracking-[0.2em] font-mono">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y-4 divide-black">
                {[
                  { name: 'Alex Johnson', plan: 'Elite Scholar', date: 'OCT 24, 2026', amount: '$29.00', status: 'VERIFIED' },
                  { name: 'Sarah Miller', plan: 'Pro Career', date: 'OCT 24, 2026', amount: '$12.00', status: 'VERIFIED' },
                  { name: 'Michael Chen', plan: 'Pro Career', date: 'OCT 23, 2026', amount: '$12.00', status: 'VERIFIED' },
                  { name: 'Emma Wilson', plan: 'Elite Scholar', date: 'OCT 22, 2026', amount: '$29.00', status: 'SYNCING' },
                ].map((t, i) => (
                  <tr key={i} className="hover:bg-black hover:text-white transition-colors group">
                    <td className="px-8 py-5 border-r-4 border-black group-hover:border-white transition-colors">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 border-4 border-black bg-[var(--secondary)] flex items-center justify-center text-xl font-black shadow-[4px_4px_0px_#000] rotate-[-10deg] group-hover:rotate-0 transition-transform group-hover:bg-white group-hover:text-black">{t.name[0]}</div>
                        <span className="text-sm font-black uppercase tracking-tight">{t.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-5 text-[11px] font-black font-mono uppercase tracking-widest border-r-4 border-black group-hover:border-white transition-colors">{t.plan}</td>
                    <td className="px-6 py-5 text-[11px] font-black font-mono text-center border-r-4 border-black group-hover:border-white transition-colors">{t.date}</td>
                    <td className="px-6 py-5 text-xl font-black font-mono text-center border-r-4 border-black group-hover:border-white transition-colors">{t.amount}</td>
                    <td className="px-8 py-5 text-right">
                      <span className={cn(
                        "text-[10px] font-black uppercase tracking-[0.2em] px-4 py-2 border-4 border-black shadow-[4px_4px_0px_#000] group-hover:shadow-none group-hover:bg-white group-hover:text-black transition-all",
                        t.status === 'VERIFIED' ? "bg-[var(--primary)]" : "bg-[var(--secondary)]"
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
