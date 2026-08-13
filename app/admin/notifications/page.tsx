'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Bell, Send, Check } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

export default function AdminNotificationsPage() {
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
        type: 'info',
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
    <AdminLayout role="admin">
      <div className="max-w-5xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
            <Bell size={20} style={{ color: 'var(--color-primary)' }} /> Notification Center
          </h1>
          <p className="text-sm font-medium" style={{ color: 'var(--color-text-muted)' }}>Broadcast announcements to enrolled students</p>
        </motion.div>

        {/* Send Notification */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="saas-card p-6">
          <h3 className="text-sm font-bold uppercase font-mono mb-4" style={{ color: 'var(--color-text-primary)' }}>Broadcast New Announcement</h3>
          <form onSubmit={handleSend} className="space-y-4">
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Announcement Title..."
              className="saas-input"
              required
            />
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="Detailed announcement message..."
              rows={3}
              className="saas-input"
              required
            />
            <div className="flex items-center justify-between">
              {sentSuccess && (
                <span className="text-xs font-mono font-bold" style={{ color: 'var(--color-success)' }}>
                  ✓ Announcement broadcasted successfully!
                </span>
              )}
              <button
                type="submit"
                disabled={sending}
                className="btn-saas-primary ml-auto text-xs font-bold uppercase cursor-pointer"
              >
                <Send size={13} /> {sending ? 'Broadcasting...' : 'Broadcast'}
              </button>
            </div>
          </form>
        </motion.div>

        {/* Recent Notifications */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="saas-card p-6">
          <h3 className="text-sm font-bold uppercase font-mono mb-4" style={{ color: 'var(--color-text-primary)' }}>Recent System Notifications</h3>
          <div className="space-y-2">
            {loading ? (
              <div className="py-8 text-center text-xs font-mono text-muted">Loading notifications...</div>
            ) : notificationsList.length === 0 ? (
              <div className="py-8 text-center text-xs font-mono text-muted">No notifications sent yet.</div>
            ) : (
              notificationsList.map((n) => (
                <div key={n.id} className="flex items-center justify-between p-3 border-2 border-[var(--color-border)] bg-[var(--color-surface)]">
                  <div>
                    <div className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>{n.title}</div>
                    <div className="text-xs text-muted mt-0.5">{n.message}</div>
                  </div>
                  <div className="text-[10px] font-mono text-muted">
                    {new Date(n.created_at).toLocaleDateString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
