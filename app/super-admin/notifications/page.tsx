'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Bell, Send } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function SuperAdminNotificationsPage() {
  const [notificationsList, setNotificationsList] = useState<any[]>([]);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    async function loadNotifications() {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (data) setNotificationsList(data);
      setLoading(false);
    }
    loadNotifications();
  }, [supabase]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) return;
    setSending(true);

    const { data: users } = await supabase.from('profiles').select('id');
    if (users && users.length > 0) {
      const inserts = users.map(u => ({
        user_id: u.id,
        title,
        message,
        type: 'system',
        read: false,
      }));
      await supabase.from('notifications').insert(inserts);
    }

    setTitle('');
    setMessage('');
    setSending(false);
    setSentSuccess(true);
    setTimeout(() => setSentSuccess(false), 3000);

    // Refresh list
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);
    if (data) setNotificationsList(data);
  };

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-4xl mx-auto space-y-6 pb-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-black flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)' }}>
              <Bell size={24} style={{ color: 'var(--color-primary)' }} /> System Announcements
            </h1>
            <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>Send global system alerts, news updates, or platform notifications</p>
          </div>
        </motion.div>

        {/* Announcement form */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="p-6 saas-card">
          <h3 className="text-sm font-bold uppercase font-mono flex items-center gap-2 pb-3 mb-4 border-b-2 border-[var(--color-border)]" style={{ color: 'var(--color-text-primary)' }}>
            <Send size={15} style={{ color: 'var(--color-primary)' }} /> Broadcast Global Announcement
          </h3>
          <form onSubmit={handleSend} className="space-y-4">
            <div>
              <label className="text-xs font-mono font-bold uppercase tracking-wider block mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>Announcement Title</label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="Enter title..."
                className="saas-input"
                required
              />
            </div>
            <div>
              <label className="text-xs font-mono font-bold uppercase tracking-wider block mb-1.5" style={{ color: 'var(--color-text-secondary)' }}>Announcement Message</label>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="Write announcement details here..."
                rows={4}
                className="saas-input"
                required
              />
            </div>
            <div className="flex items-center justify-between pt-2">
              {sentSuccess && (
                <span className="text-xs font-mono font-bold" style={{ color: 'var(--color-success)' }}>
                  ✓ Broadcast sent successfully!
                </span>
              )}
              <button
                type="submit"
                disabled={sending}
                className="btn-saas-primary text-xs font-bold uppercase ml-auto gap-1.5 cursor-pointer"
              >
                <Send size={14} /> {sending ? 'Broadcasting...' : 'Send Broadcast'}
              </button>
            </div>
          </form>
        </motion.div>

        {/* Announcement history */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="p-6 saas-card">
          <h3 className="text-sm font-bold uppercase font-mono flex items-center gap-2 pb-3 mb-4 border-b-2 border-[var(--color-border)]" style={{ color: 'var(--color-text-primary)' }}>
            <Bell size={15} style={{ color: 'var(--color-primary)' }} /> Broadcast History
          </h3>
          <div className="space-y-3">
            {loading ? (
              <div className="py-8 text-center text-xs font-mono text-muted">Loading history...</div>
            ) : notificationsList.length === 0 ? (
              <div className="py-8 text-center text-xs font-mono text-muted">No system broadcasts logged.</div>
            ) : (
              notificationsList.map((n) => (
                <div key={n.id} className="p-4 border-2 border-[var(--color-border)] bg-[var(--color-surface)]">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>{n.title}</span>
                    <span className="text-[10px] font-mono text-muted">{new Date(n.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-xs text-muted">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
