'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { notifications } from '@/lib/mock-data/admin';
import { Bell, Send, Plus, Users } from 'lucide-react';

export default function SuperAdminNotificationsPage() {
  return (
    <AdminLayout role="super_admin">
      <div className="max-w-4xl mx-auto space-y-12 pb-12">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b-8 border-black pb-8">
          <div>
            <h1 className="text-5xl font-black font-display text-black flex items-center gap-4 uppercase tracking-tighter leading-none">
              <Bell size={48} strokeWidth={4} className="text-black" /> Signal beacon
            </h1>
            <p className="text-xs font-black font-mono text-black/40 mt-3 uppercase tracking-[0.2em] bg-black/5 inline-block px-4 py-2 border-4 border-black shadow-[4px_4px_0px_#000]">Global Neural Broadcast & Override Alerts [READY]</p>
          </div>
          <div className="flex gap-4">
             <div className="bg-black text-[var(--primary)] border-4 border-black px-6 py-4 shadow-[6px_6px_0px_#000] flex flex-col justify-center">
                <span className="text-[10px] font-black uppercase text-white/40 leading-none mb-1">Status</span>
                <span className="text-xs font-black uppercase text-white leading-none">Transmission_OK</span>
             </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="bg-white border-4 border-black p-8 shadow-[16px_16px_0px_#111111]">
          <h3 className="text-2xl font-black text-black uppercase tracking-tighter mb-8 border-b-4 border-black pb-4 flex items-center gap-4">
            <Send size={28} strokeWidth={4} /> Force injection broadcast
          </h3>
          <div className="space-y-8">
            <div className="space-y-3">
              <label className="text-[11px] font-black text-black/40 uppercase tracking-[0.2em] font-mono ml-1">Logic Header [TITLE]</label>
              <input type="text" placeholder="SYSTEM_OVERRIDE_01"
                className="w-full px-6 py-4 bg-white border-4 border-black text-xs font-black text-black uppercase tracking-widest placeholder:text-black/20 focus:bg-black focus:text-white transition-all outline-none shadow-[6px_6px_0px_#000] focus:shadow-none" />
            </div>
            <div className="space-y-3">
              <label className="text-[11px] font-black text-black/40 uppercase tracking-[0.2em] font-mono ml-1">Neural Payload [MESSAGE]</label>
              <textarea placeholder="INJECTING_LOGIC_STREAM..." rows={5}
                className="w-full px-6 py-4 bg-white border-4 border-black text-xs font-black text-black uppercase tracking-widest placeholder:text-black/20 focus:bg-black focus:text-white transition-all outline-none shadow-[6px_6px_0px_#000] focus:shadow-none resize-none" />
            </div>
            <div className="flex justify-end pt-4">
              <motion.button 
                whileHover={{ scale: 1.05, y: -4 }} 
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-4 px-12 py-6 bg-black text-[var(--primary)] border-4 border-black text-lg font-black shadow-[12px_12px_0px_#111111] hover:shadow-none hover:translate-x-[6px] hover:translate-y-[6px] transition-all uppercase tracking-[0.25em]"
              >
                <Send size={24} strokeWidth={4} /> BROADCAST_PAYLOAD
              </motion.button>
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white border-4 border-black p-8 shadow-[16px_16px_0px_#111111]">
          <h3 className="text-2xl font-black text-black uppercase tracking-tighter mb-8 border-b-4 border-black pb-4 flex items-center gap-4">
            <Bell size={28} strokeWidth={4} /> Pulse History
          </h3>
          <div className="space-y-6">
            {notifications.map((n, i) => (
              <div key={n.id} className="flex items-center gap-6 p-6 border-4 border-black bg-white shadow-[8px_8px_0px_#111111] hover:bg-black group transition-all hover:translate-x-[4px] hover:translate-y-[4px] hover:shadow-none">
                <span className="text-4xl border-4 border-black p-4 bg-white shadow-[4px_4px_0px_#000] group-hover:shadow-none group-hover:translate-x-[2px] group-hover:translate-y-[2px] transition-all rotate-[-5deg] group-hover:rotate-0">
                  {n.icon}
                </span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-lg font-black text-black group-hover:text-white uppercase tracking-tighter leading-none">{n.title}</div>
                    <div className="text-[10px] font-black font-mono text-black/40 group-hover:text-white/40 uppercase tracking-[0.2em]">{n.time}</div>
                  </div>
                  <div className="text-xs font-black text-black/60 group-hover:text-white/40 font-mono leading-relaxed uppercase tracking-widest">{n.message}</div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
