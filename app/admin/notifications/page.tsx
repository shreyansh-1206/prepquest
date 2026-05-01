'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { notifications } from '@/lib/mock-data/admin';
import { Bell, Send, Plus, Users, Check } from 'lucide-react';

export default function AdminNotificationsPage() {
  return (
    <AdminLayout role="admin">
      <div className="max-w-5xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold flex items-center gap-2"><Bell size={20} className="text-amber-400" /> Notification Manager</h1>
          <p className="text-sm text-slate-400">Send notifications and manage alerts</p>
        </motion.div>

        {/* Send Notification */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-3">Send Notification</h3>
          <div className="space-y-3">
            <input type="text" placeholder="Notification title..."
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/30" />
            <textarea placeholder="Notification message..." rows={3}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/30 resize-none" />
            <div className="flex items-center gap-3">
              <select className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-slate-400 focus:outline-none">
                <option>All Users</option><option>Students Only</option><option>Pro Users</option><option>Elite Users</option>
              </select>
              <select className="px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-slate-400 focus:outline-none">
                <option>Info</option><option>Success</option><option>Warning</option><option>Alert</option>
              </select>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                className="flex items-center gap-1.5 px-5 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl text-white text-xs font-medium ml-auto">
                <Send size={12} /> Send
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Recent Notifications */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-3">Recent Notifications</h3>
          <div className="space-y-2">
            {notifications.map((n, i) => (
              <motion.div key={n.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 + i * 0.03 }}
                className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <span className="text-lg">{n.icon}</span>
                <div className="flex-1">
                  <div className="text-xs font-medium">{n.title}</div>
                  <div className="text-[9px] text-slate-500">{n.message}</div>
                </div>
                <div className="text-right">
                  <span className={`text-[8px] px-1.5 py-0.5 rounded-full ${
                    n.type === 'success' ? 'bg-emerald-500/15 text-emerald-400' :
                    n.type === 'warning' ? 'bg-amber-500/15 text-amber-400' :
                    n.type === 'alert' ? 'bg-rose-500/15 text-rose-400' :
                    'bg-purple-500/15 text-purple-400'
                  }`}>{n.type}</span>
                  <div className="text-[8px] text-slate-600 mt-0.5">{n.time}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
