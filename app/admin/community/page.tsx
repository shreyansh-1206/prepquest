'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { MessageSquare, Flag, Shield, Check, X, Eye } from 'lucide-react';

const reports = [
  { id: 'r1', content: 'Off-topic promotional link sharing', author: 'user_342', channel: 'General', status: 'pending', time: '2h ago' },
  { id: 'r2', content: 'Sharing exam answers directly', author: 'user_891', channel: 'Aptitude Help', status: 'pending', time: '4h ago' },
  { id: 'r3', content: 'Inappropriate language in discussion', author: 'user_122', channel: 'Coding Doubts', status: 'resolved', time: '1d ago' },
  { id: 'r4', content: 'Spam messages about external coaching', author: 'user_567', channel: 'Placement Updates', status: 'resolved', time: '2d ago' },
];

export default function AdminCommunityPage() {
  return (
    <AdminLayout role="admin">
      <div className="max-w-5xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold flex items-center gap-2"><MessageSquare size={20} className="text-purple-400" /> Community Moderation</h1>
          <p className="text-sm text-slate-400">Review reports, moderate content, manage channels</p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Total Posts', value: '8,420', color: 'text-purple-400' },
            { label: 'Active Users', value: '12,211', color: 'text-emerald-400' },
            { label: 'Pending Reports', value: '2', color: 'text-amber-400' },
            { label: 'Resolved Today', value: '5', color: 'text-cyan-400' },
          ].map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }} className="glass-card p-4">
              <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
              <div className="text-[10px] text-slate-500">{s.label}</div>
            </motion.div>
          ))}
        </div>

        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }} className="glass-card overflow-hidden">
          <div className="p-4 border-b border-white/5">
            <h3 className="text-sm font-semibold flex items-center gap-2"><Flag size={14} className="text-amber-400" /> Content Reports</h3>
          </div>
          <div className="divide-y divide-white/[0.03]">
            {reports.map((report, i) => (
              <motion.div key={report.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 + i * 0.04 }}
                className="p-4 flex items-center gap-4 hover:bg-white/[0.02]">
                <Flag size={14} className={report.status === 'pending' ? 'text-amber-400' : 'text-slate-600'} />
                <div className="flex-1">
                  <p className="text-xs text-slate-300">{report.content}</p>
                  <div className="flex items-center gap-2 text-[9px] text-slate-500 mt-0.5">
                    <span>{report.author}</span> · <span>{report.channel}</span> · <span>{report.time}</span>
                  </div>
                </div>
                <span className={`text-[9px] px-2 py-0.5 rounded-full ${
                  report.status === 'pending' ? 'bg-amber-500/15 text-amber-400' : 'bg-emerald-500/15 text-emerald-400'
                }`}>{report.status}</span>
                {report.status === 'pending' && (
                  <div className="flex gap-1">
                    <button className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"><Check size={12} /></button>
                    <button className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"><X size={12} /></button>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
