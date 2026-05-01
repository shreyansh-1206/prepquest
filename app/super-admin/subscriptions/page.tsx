'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { subscriptionPlans } from '@/lib/mock-data/admin';
import { Users, CreditCard, Edit, Plus, TrendingUp, Check } from 'lucide-react';

export default function SuperAdminSubscriptionsPage() {
  const totalPaid = subscriptionPlans.filter(p => p.price > 0).reduce((s, p) => s + p.subscribers, 0);
  const totalRev = subscriptionPlans.reduce((s, p) => s + p.revenue, 0);

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-5xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold flex items-center gap-2"><CreditCard size={20} className="text-amber-400" /> Subscription Management</h1>
          <p className="text-sm text-slate-400">Manage plans, pricing, and subscriber analytics</p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
          {[
            { label: 'Total Subscribers', value: subscriptionPlans.reduce((s, p) => s + p.subscribers, 0).toLocaleString(), color: 'text-purple-400' },
            { label: 'Paid Subscribers', value: totalPaid.toLocaleString(), color: 'text-amber-400' },
            { label: 'Conversion Rate', value: `${((totalPaid / 52847) * 100).toFixed(1)}%`, color: 'text-emerald-400' },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }} className="glass-card p-4">
              <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
              <div className="text-[10px] text-slate-500">{s.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subscriptionPlans.map((plan, i) => (
            <motion.div key={plan.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className="glass-card p-5 border-2 transition-all hover:scale-[1.01]"
              style={{ borderColor: `${plan.color}20` }}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-sm font-bold" style={{ color: plan.color }}>{plan.name}</h3>
                  <div className="text-xl font-bold mt-0.5">₹{plan.price}<span className="text-[10px] text-slate-500 font-normal">/{plan.interval}</span></div>
                </div>
                <button className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500"><Edit size={14} /></button>
              </div>
              <div className="flex items-center gap-3 mb-3 text-[10px] text-slate-400">
                <span className="flex items-center gap-1"><Users size={10} /> {plan.subscribers.toLocaleString()} subs</span>
                <span className="flex items-center gap-1"><TrendingUp size={10} className="text-emerald-400" /> ₹{(plan.revenue / 100).toLocaleString()} rev</span>
              </div>
              <div className="space-y-1">
                {plan.features.map(f => (
                  <div key={f} className="flex items-center gap-1.5 text-[10px] text-slate-400"><Check size={10} style={{ color: plan.color }} /> {f}</div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
