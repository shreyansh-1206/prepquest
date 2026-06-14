'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { notifications } from '@/lib/mock-data/admin';
import { Bell, Send } from 'lucide-react';

export default function SuperAdminNotificationsPage() {
  return (
    <AdminLayout role="super_admin">
      <div className="max-w-4xl mx-auto space-y-6 pb-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <Bell size={24} style={{ color: 'var(--color-primary)' }} /> System Announcements
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Send global system alerts, news updates, or platform notifications</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', fontSize: '12px', fontWeight: 600 }}>
            Transmission OK
          </div>
        </motion.div>

        {/* Announcement form */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="p-6 space-y-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <h3 className="text-sm font-semibold flex items-center gap-2 pb-3" style={{ color: 'var(--color-text-primary)', borderBottom: '1px solid var(--color-border)' }}>
            <Send size={15} style={{ color: 'var(--color-primary)' }} /> Broadcast Announcement
          </h3>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Announcement Title</label>
              <input type="text" placeholder="Enter title..." className="w-full px-4 py-2 text-sm clay-input" />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Announcement Message</label>
              <textarea placeholder="Write announcement details here..." rows={4} className="w-full px-4 py-2 text-sm clay-input resize-none" />
            </div>
            <div className="flex justify-end pt-2">
              <button className="btn-primary px-6 py-2.5 text-xs gap-1.5">
                <Send size={14} /> Send Broadcast
              </button>
            </div>
          </div>
        </motion.div>

        {/* Announcement history */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="p-6 space-y-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <h3 className="text-sm font-semibold flex items-center gap-2 pb-3" style={{ color: 'var(--color-text-primary)', borderBottom: '1px solid var(--color-border)' }}>
            <Bell size={15} style={{ color: 'var(--color-primary)' }} /> Broadcast History
          </h3>
          <div className="space-y-3">
            {notifications.map((n) => (
              <div key={n.id} className="flex items-center gap-4 p-4 transition-colors"
                style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                <span className="text-2xl w-10 h-10 flex items-center justify-center bg-white rounded-full border border-gray-200">
                  {n.icon}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>{n.title}</span>
                    <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>{n.time}</span>
                  </div>
                  <p className="text-xs truncate" style={{ color: 'var(--color-text-secondary)' }}>{n.message}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
