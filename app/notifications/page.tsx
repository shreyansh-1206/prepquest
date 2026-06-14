'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import type { Notification } from '@/lib/supabase/types';
import { Bell, Check, CheckCheck, Info, Trophy, FileText, Flame, Settings, X, Loader2 } from 'lucide-react';
import Link from 'next/link';

const typeConfig: Record<string, { icon: React.FC<any>; color: string; bg: string }> = {
  info:        { icon: Info,     color: '#3B82F6',              bg: 'rgba(59,130,246,0.08)' },
  achievement: { icon: Trophy,   color: '#F59E0B',              bg: 'rgba(245,158,11,0.08)' },
  test:        { icon: FileText, color: 'var(--color-primary)', bg: 'var(--color-primary-subtle)' },
  streak:      { icon: Flame,    color: '#EF4444',              bg: 'rgba(239,68,68,0.08)' },
  system:      { icon: Settings, color: 'var(--color-text-muted)', bg: 'var(--color-surface-secondary)' },
};

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function NotificationsPage() {
  const supabase = createClient();
  const { user } = useUser();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    if (!user) return;
    loadNotifications();
  }, [user]);

  async function loadNotifications() {
    if (!user) return;
    setLoading(true);
    const { data } = await supabase.from('notifications').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(50);
    setNotifications((data ?? []) as Notification[]);
    setLoading(false);
  }

  async function markAsRead(id: string) {
    await supabase.from('notifications').update({ read: true }).eq('id', id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  }

  async function markAllRead() {
    if (!user) return;
    await supabase.from('notifications').update({ read: true }).eq('user_id', user.id).eq('read', false);
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  }

  async function deleteNotification(id: string) {
    await supabase.from('notifications').delete().eq('id', id);
    setNotifications(prev => prev.filter(n => n.id !== id));
  }

  const filtered = filter === 'unread' ? notifications.filter(n => !n.read) : notifications;
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
            <Bell size={22} style={{ color: 'var(--color-primary)' }} /> Notifications
            {unreadCount > 0 && (
              <span className="text-xs font-semibold px-2 py-0.5" style={{ background: 'var(--color-danger)', color: 'white', borderRadius: 'var(--radius-full)' }}>{unreadCount}</span>
            )}
          </h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Your alerts and activity updates</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="btn-ghost py-2 px-4 flex items-center gap-1.5 text-xs">
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </motion.div>

      {/* Filters */}
      <div className="flex gap-2 mb-5">
        {(['all', 'unread'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)} className="px-4 py-2 text-sm font-medium capitalize transition-all duration-150"
            style={{ borderRadius: 'var(--radius-full)', background: filter === f ? 'var(--color-primary)' : 'var(--color-surface)', color: filter === f ? 'white' : 'var(--color-text-secondary)', border: `1px solid ${filter === f ? 'transparent' : 'var(--color-border)'}`, fontWeight: filter === f ? 600 : 400 }}>
            {f} {f === 'unread' && unreadCount > 0 ? `(${unreadCount})` : ''}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="flex justify-center p-10">
          <Loader2 className="animate-spin" size={24} style={{ color: 'var(--color-primary)' }} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px dashed var(--color-border)' }}>
          <Bell size={32} className="mx-auto mb-4" style={{ color: 'var(--color-text-muted)' }} />
          <p className="font-medium" style={{ color: 'var(--color-text-secondary)' }}>{filter === 'unread' ? 'All caught up!' : 'No notifications yet.'}</p>
        </div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence>
            {filtered.map((notif, i) => {
              const config = typeConfig[notif.type] ?? typeConfig.info;
              const Icon = config.icon;
              return (
                <motion.div key={notif.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ delay: i * 0.03 }}
                  className="flex items-start gap-3 p-4 relative"
                  style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: `1.5px solid ${!notif.read ? 'var(--color-primary)' : 'var(--color-border)'}`, boxShadow: !notif.read ? '0 0 0 2px rgba(109,93,252,0.06)' : 'var(--shadow-1)' }}>
                  {/* Unread dot */}
                  {!notif.read && (
                    <div className="absolute top-4 right-12 w-2 h-2 rounded-full" style={{ background: 'var(--color-primary)' }} />
                  )}
                  {/* Icon */}
                  <div className="w-9 h-9 flex-shrink-0 flex items-center justify-center" style={{ background: config.bg, borderRadius: 'var(--radius-md)', color: config.color }}>
                    <Icon size={15} />
                  </div>
                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium mb-0.5" style={{ color: 'var(--color-text-primary)', fontWeight: notif.read ? 500 : 600 }}>{notif.title}</p>
                    <p className="text-xs leading-relaxed mb-2" style={{ color: 'var(--color-text-muted)' }}>{notif.body}</p>
                    <div className="flex items-center gap-3">
                      <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{timeAgo(notif.created_at)}</span>
                      {notif.action_url && (
                        <Link href={notif.action_url} onClick={() => markAsRead(notif.id)}>
                          <span className="text-xs font-medium" style={{ color: 'var(--color-primary)' }}>View →</span>
                        </Link>
                      )}
                      {!notif.read && (
                        <button onClick={() => markAsRead(notif.id)} className="flex items-center gap-1 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                          <Check size={11} /> Mark read
                        </button>
                      )}
                    </div>
                  </div>
                  {/* Delete */}
                  <button onClick={() => deleteNotification(notif.id)} className="flex-shrink-0 p-1.5 transition-colors" style={{ color: 'var(--color-text-muted)', borderRadius: 'var(--radius-sm)' }}
                    onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239,68,68,0.08)'; e.currentTarget.style.color = 'var(--color-danger)'; }}
                    onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--color-text-muted)'; }}>
                    <X size={14} />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
