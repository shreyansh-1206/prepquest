'use client';

import React, { useState, useEffect } from 'react';
import { Bell, Search, Flame, Coins, Star, LogOut } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';
import { createClient } from '@/lib/supabase/client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function TopBar() {
  const { profile, signOut } = useUser();
  const supabase = createClient();
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState(0);
  const [showMenu, setShowMenu] = useState(false);

  useEffect(() => {
    if (!profile?.id) return;
    // Load unread notification count
    supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', profile.id).eq('read', false)
      .then(({ count }) => setUnreadCount(count ?? 0));

    // Subscribe to real-time new notifications
    const channel = supabase.channel('notifications')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${profile.id}` },
        () => setUnreadCount(c => c + 1))
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [profile?.id]);

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const [mounted, setMounted] = React.useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  React.useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="h-40" />;

  return (
    <header className="sticky top-0 z-30 bg-[#0a0b14]/80 backdrop-blur-xl border-b border-purple-500/10">
      <div className="flex items-center justify-between px-4 md:px-6 h-14">
        {/* Mobile Logo */}
        <div className="md:hidden flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center text-white font-bold text-sm">P</div>
          <span className="font-bold text-sm gradient-text">PrepQuest</span>
        </div>

        {/* Search - Desktop */}
        <div className="hidden md:flex items-center gap-2 bg-white/5 rounded-xl px-4 py-2 border border-purple-500/10 w-72 focus-within:border-purple-500/30 transition-colors">
          <Search size={16} className="text-slate-500" />
          <input type="text" placeholder="Search topics, companies..." className="bg-transparent text-sm text-slate-300 placeholder:text-slate-600 outline-none w-full" />
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-3">
          {/* Stats Pills */}
          <div className="hidden sm:flex items-center gap-2">
            <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 rounded-full px-3 py-1.5">
              <Flame size={14} className="text-amber-400" />
              <span className="text-xs font-bold text-amber-400">{profile?.streak ?? 0}</span>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-1.5 bg-purple-500/10 border border-purple-500/20 rounded-full px-3 py-1.5">
              <Star size={14} className="text-purple-400" />
              <span className="text-xs font-bold text-purple-400">{(profile?.xp ?? 0).toLocaleString()}</span>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/20 rounded-full px-3 py-1.5">
              <Coins size={14} className="text-yellow-400" />
              <span className="text-xs font-bold text-yellow-400">{(profile?.coins ?? 0).toLocaleString()}</span>
            </motion.div>
          </div>

          {/* Notifications */}
          <Link href="/notifications">
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
              className="relative p-2 rounded-xl bg-white/5 border border-purple-500/10 hover:border-purple-500/30 transition-colors cursor-pointer">
              <Bell size={16} className="text-slate-400" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-rose-500 rounded-full text-[8px] font-bold flex items-center justify-center text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </motion.div>
          </Link>

          {/* Avatar / User Menu */}
          <div className="relative">
            <motion.button whileHover={{ scale: 1.05 }} onClick={() => setShowMenu(!showMenu)}
              className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center text-xs font-bold text-white cursor-pointer">
              {initials}
            </motion.button>

            {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                <motion.div initial={{ opacity: 0, scale: 0.95, y: 4 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="absolute right-0 top-10 z-50 w-48 glass-card p-2 shadow-xl">
                  <div className="px-3 py-2 border-b border-white/5 mb-1">
                    <p className="text-xs font-medium truncate">{profile?.full_name ?? 'User'}</p>
                    <p className="text-[10px] text-slate-500 truncate">{profile?.email}</p>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded-full mt-1 inline-block ${
                      profile?.role === 'super_admin' ? 'bg-amber-500/15 text-amber-400' :
                      profile?.role === 'admin' ? 'bg-cyan-500/15 text-cyan-400' :
                      'bg-purple-500/15 text-purple-400'
                    } capitalize`}>{profile?.role?.replace('_', ' ')}</span>
                  </div>
                  <Link href="/profile" onClick={() => setShowMenu(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-all">
                    👤 My Profile
                  </Link>
                  <Link href="/join-class" onClick={() => setShowMenu(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-all">
                    🎓 Join Class
                  </Link>
                  {profile?.role !== 'student' && (
                    <Link href={profile?.role === 'super_admin' ? '/super-admin' : '/admin'} onClick={() => setShowMenu(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-all">
                      🛡️ Admin Panel
                    </Link>
                  )}
                  <button onClick={handleSignOut}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-rose-400 hover:bg-rose-500/10 transition-all mt-1">
                    <LogOut size={12} /> Sign Out
                  </button>
                </motion.div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
