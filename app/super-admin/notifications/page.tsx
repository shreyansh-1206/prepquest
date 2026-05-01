'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { notifications } from '@/lib/mock-data/admin';
import { Bell, Send, Plus, Users } from 'lucide-react';

export default function SuperAdminNotificationsPage() {
  return (
    <AdminLayout role="super_admin">
      <div className="max-w-4xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold flex items-center gap-2"><Bell size={20} className="text-amber-400" /> Platform Notifications</h1>
          <p className="text-sm text-slate-400">Send global announcements and system alerts</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-3">Broadcast Message</h3>
          <div className="space-y-3">
            <input type="text" placeholder="Announcement title..."
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500/30" />
            <textarea placeholder="Message content..." rows={3}
              className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500/30 resize-none" />
            <div className="flex gap-2">
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                className="flex items-center gap-1.5 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-rose-500 rounded-xl text-white text-xs font-medium">
                <Send size={12} /> Broadcast to All
              </motion.button>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-3">Recent System Alerts</h3>
          <div className="space-y-2">
            {notifications.map((n, i) => (
              <div key={n.id} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                <span className="text-lg">{n.icon}</span>
                <div className="flex-1">
                  <div className="text-xs font-medium">{n.title}</div>
                  <div className="text-[9px] text-slate-500">{n.message}</div>
                </div>
                <div className="text-[8px] text-slate-600">{n.time}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
