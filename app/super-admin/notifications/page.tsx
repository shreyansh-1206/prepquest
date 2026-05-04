'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { notifications } from '@/lib/mock-data/admin';
import { Bell, Send, Plus, Users } from 'lucide-react';

export default function SuperAdminNotificationsPage() {
  return (
    <AdminLayout role="super_admin">
      <div className="max-w-4xl mx-auto space-y-6 pb-12">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold font-display text-black flex items-center gap-2">
            <Bell size={28} strokeWidth={3} className="text-black" /> Platform Notifications
          </h1>
          <p className="text-sm font-bold font-mono text-black/60 mt-1 uppercase tracking-tight">Send global announcements and system alerts</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]">
          <h3 className="text-base font-black text-black uppercase tracking-tight mb-5 border-b-2 border-black pb-2 flex items-center gap-2">
            <Send size={18} strokeWidth={3} /> Broadcast Message
          </h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-black uppercase tracking-widest font-mono">Announcement Title</label>
              <input type="text" placeholder="e.g. System Upgrade Success"
                className="w-full px-4 py-3 bg-white border-2 border-black rounded-none text-sm font-bold text-black placeholder:text-black/30 focus:shadow-[4px_4px_0px_#111111] transition-all outline-none" />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-black uppercase tracking-widest font-mono">Message Content</label>
              <textarea placeholder="e.g. We have successfully upgraded the quiz engine..." rows={4}
                className="w-full px-4 py-3 bg-white border-2 border-black rounded-none text-sm font-bold text-black placeholder:text-black/30 focus:shadow-[4px_4px_0px_#111111] transition-all outline-none resize-none" />
            </div>
            <div className="flex justify-end">
              <motion.button 
                whileHover={{ scale: 1.02, y: -2 }} 
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-2 px-8 py-3 bg-[var(--primary)] border-4 border-black rounded-none text-black text-sm font-black shadow-[4px_4px_0px_#111111] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all uppercase tracking-widest"
              >
                <Send size={18} strokeWidth={3} /> Broadcast to All
              </motion.button>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]">
          <h3 className="text-base font-black text-black uppercase tracking-tight mb-5 border-b-2 border-black pb-2 flex items-center gap-2">
            <Bell size={18} strokeWidth={3} /> Recent System Alerts
          </h3>
          <div className="space-y-4">
            {notifications.map((n, i) => (
              <div key={n.id} className="flex items-start gap-4 p-4 border-2 border-black bg-white shadow-[4px_4px_0px_#111111] hover:bg-black/5 transition-colors group">
                <span className="text-2xl border-2 border-black p-2 bg-white shadow-[2px_2px_0px_#111111] group-hover:shadow-none group-hover:translate-x-[2px] group-hover:translate-y-[2px] transition-all">
                  {n.icon}
                </span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-sm font-black text-black uppercase tracking-tight">{n.title}</div>
                    <div className="text-[10px] font-black font-mono text-black/40 uppercase">{n.time}</div>
                  </div>
                  <div className="text-xs font-bold text-black/60 font-mono leading-relaxed">{n.message}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
