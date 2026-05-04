'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import type { Notification } from '@/lib/supabase/types';
import { Bell, Check, CheckCheck, Info, Trophy, FileText, Flame, Settings, X } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/cn';

const typeConfig: Record<string, { icon: React.FC<{ size?: number; className?: string; strokeWidth?: number }>, color: string, bg: string }> = {
  info: { icon: Info, color: 'text-black', bg: 'bg-[#4ef0d3]' },
  achievement: { icon: Trophy, color: 'text-black', bg: 'bg-[#ffda4d]' },
  test: { icon: FileText, color: 'text-black', bg: 'bg-[#b68cf2]' },
  streak: { icon: Flame, color: 'text-black', bg: 'bg-[#ff8c42]' },
  system: { icon: Settings, color: 'text-black', bg: 'bg-[#e0e0e0]' },
};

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
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(50);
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

  function timeAgo(dateStr: string) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  }

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-display font-bold flex items-center gap-2 text-black">
            <Bell size={28} strokeWidth={3} className="text-black" />
            Notifications
            {unreadCount > 0 && (
              <span className="text-xs bg-black text-[var(--primary)] px-2 py-0.5 rounded-none border-2 border-black font-bold shadow-[2px_2px_0px_var(--primary)]">{unreadCount}</span>
            )}
          </h1>
          <p className="text-sm font-bold font-mono text-black/60 mt-1">Your alerts and updates</p>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="flex items-center gap-1.5 text-xs font-bold text-black bg-white border-2 border-black shadow-[2px_2px_0px_#111111] px-3 py-2 hover:bg-[var(--primary)] transition-all">
            <CheckCheck size={16} strokeWidth={3} /> Mark all read
          </button>
        )}
      </motion.div>

      {/* Filters */}
      <div className="flex gap-2 mb-5">
        {(['all', 'unread'] as const).map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={cn('px-4 py-2 rounded-none border-2 text-xs font-bold transition-all capitalize',
              filter === f ? 'bg-[var(--primary)] text-black border-black shadow-[2px_2px_0px_#111111]' : 'bg-white border-transparent text-black/60 hover:text-black hover:border-black')}>
            {f} {f === 'unread' && unreadCount > 0 && `(${unreadCount})`}
          </button>
        ))}
      </div>

      {/* Notifications */}
      {loading ? (
        <div className="bg-white border-2 border-black shadow-[4px_4px_0px_#111111] p-8 text-center">
          <div className="w-8 h-8 border-4 border-black border-t-[var(--primary)] rounded-none animate-spin mx-auto shadow-[2px_2px_0px_#111111]" />
        </div>
      ) : filtered.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white border-2 border-black p-12 text-center shadow-[4px_4px_0px_#111111]">
          <Bell size={48} className="text-black/20 mx-auto mb-4" />
          <p className="font-bold font-mono text-black/60 text-sm">{filter === 'unread' ? 'All caught up! No unread notifications.' : 'No notifications yet.'}</p>
        </motion.div>
      ) : (
        <div className="space-y-2">
          <AnimatePresence>
            {filtered.map((notif, i) => {
              const config = typeConfig[notif.type] ?? typeConfig.info;
              const Icon = config.icon;
              return (
                <motion.div key={notif.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }}
                  transition={{ delay: i * 0.03 }}
                  className={cn('bg-white border-2 border-black shadow-[4px_4px_0px_#111111] p-4 flex items-start gap-4 transition-all', !notif.read && 'border-l-8 border-l-[var(--primary)]')}>
                  {/* Icon */}
                  <div className={cn('w-10 h-10 rounded-none border-2 border-black flex items-center justify-center flex-shrink-0 shadow-[2px_2px_0px_#111111]', config.bg)}>
                    <Icon size={18} strokeWidth={3} className={config.color} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className={cn('text-sm font-bold text-black', !notif.read && 'font-black')}>{notif.title}</p>
                        <p className="text-xs font-bold font-mono text-black/60 mt-0.5 leading-relaxed">{notif.body}</p>
                      </div>
                      {!notif.read && <div className="w-3 h-3 rounded-none bg-[var(--primary)] border-2 border-black flex-shrink-0 mt-1 shadow-[1px_1px_0px_#111111]" />}
                    </div>
                    <div className="flex items-center gap-3 mt-3">
                      <span className="text-[10px] font-bold font-mono text-black/40">{timeAgo(notif.created_at)}</span>
                      {notif.action_url && (
                        <Link href={notif.action_url} onClick={() => markAsRead(notif.id)}
                          className="text-[10px] font-bold text-black bg-[var(--primary)] border border-black px-1.5 py-0.5 hover:shadow-[1px_1px_0px_#111111] transition-all">
                          View →
                        </Link>
                      )}
                      {!notif.read && (
                        <button onClick={() => markAsRead(notif.id)} className="text-[10px] font-bold text-black/60 hover:text-black transition-colors flex items-center gap-1">
                          <Check size={10} strokeWidth={3} /> Mark read
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Delete */}
                  <button onClick={() => deleteNotification(notif.id)} className="text-black/40 hover:text-black hover:bg-[#ff6b6b] transition-colors p-1.5 flex-shrink-0 border border-transparent hover:border-black">
                    <X size={14} strokeWidth={3} />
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
