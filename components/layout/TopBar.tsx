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
    <header className="sticky top-0 z-30 bg-[var(--bg-deep)] border-b-2 border-black text-black">
      <div className="flex items-center justify-between px-4 md:px-6 h-14">
        {/* Mobile Logo */}
        <div className="md:hidden flex items-center gap-2">
          <div className="w-8 h-8 rounded-none bg-[var(--primary)] flex items-center justify-center text-black font-bold text-sm border-2 border-black">P</div>
          <span className="font-bold text-sm text-black">PrepQuest</span>
        </div>

        {/* Search - Desktop */}
        <div className="hidden md:flex items-center gap-2 bg-white rounded-none px-4 py-2 border-2 border-black w-72 focus-within:shadow-[2px_2px_0px_#d1ff4d] transition-all">
          <Search size={16} className="text-black" strokeWidth={3} />
          <input type="text" placeholder="Search topics, companies..." className="bg-transparent text-sm text-black placeholder:text-black/50 outline-none w-full font-medium" />
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-3">
          {/* Stats Pills */}
          <div className="hidden sm:flex items-center gap-2">
            <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-1.5 bg-white border-2 border-black rounded-none px-3 py-1.5 shadow-[2px_2px_0px_#111111]">
              <Flame size={14} className="text-black" strokeWidth={3} />
              <span className="text-xs font-bold text-black">{profile?.streak ?? 0}</span>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-1.5 bg-white border-2 border-black rounded-none px-3 py-1.5 shadow-[2px_2px_0px_#111111]">
              <Star size={14} className="text-black" strokeWidth={3} />
              <span className="text-xs font-bold text-black">{(profile?.xp ?? 0).toLocaleString()}</span>
            </motion.div>
            <motion.div whileHover={{ scale: 1.05 }} className="flex items-center gap-1.5 bg-white border-2 border-black rounded-none px-3 py-1.5 shadow-[2px_2px_0px_#111111]">
              <Coins size={14} className="text-black" strokeWidth={3} />
              <span className="text-xs font-bold text-black">{(profile?.coins ?? 0).toLocaleString()}</span>
            </motion.div>
          </div>

          {/* Notifications */}
          <Link href="/notifications">
            <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
              className="relative p-2 rounded-none bg-white border-2 border-black hover:bg-[var(--primary)] transition-colors cursor-pointer shadow-[2px_2px_0px_#111111]">
              <Bell size={16} className="text-black" strokeWidth={3} />
              {unreadCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-rose-500 border-2 border-black rounded-none text-[8px] font-bold flex items-center justify-center text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </motion.div>
          </Link>

          {/* Avatar / User Menu */}
          <div className="relative">
            <motion.button whileHover={{ scale: 1.05 }} onClick={() => setShowMenu(!showMenu)}
              className="w-8 h-8 rounded-none bg-black border-2 border-black flex items-center justify-center text-xs font-bold text-[var(--primary)] cursor-pointer shadow-[2px_2px_0px_#111111]">
              {initials}
            </motion.button>

            {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                <motion.div initial={{ opacity: 0, scale: 0.95, y: 4 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                  className="absolute right-0 top-12 z-50 w-48 bg-white border-2 border-black shadow-[4px_4px_0px_#111111] p-2">
                  <div className="px-3 py-2 border-b-2 border-black mb-1">
                    <p className="text-xs font-bold text-black truncate">{profile?.full_name ?? 'User'}</p>
                    <p className="text-[10px] text-black/60 truncate font-mono">{profile?.email}</p>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-none border border-black mt-1 inline-block ${
                      profile?.role === 'super_admin' ? 'bg-[var(--secondary)] text-black' :
                      profile?.role === 'admin' ? 'bg-[var(--primary)] text-black' :
                      'bg-white text-black'
                    } capitalize`}>{profile?.role?.replace('_', ' ')}</span>
                  </div>
                  <Link href="/profile" onClick={() => setShowMenu(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-black hover:bg-[var(--primary)] border-2 border-transparent hover:border-black transition-all">
                    👤 My Profile
                  </Link>
                  <Link href="/join-class" onClick={() => setShowMenu(false)}
                    className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-black hover:bg-[var(--primary)] border-2 border-transparent hover:border-black transition-all">
                    🎓 Join Class
                  </Link>
                  {profile?.role !== 'student' && (
                    <Link href={profile?.role === 'super_admin' ? '/super-admin' : '/admin'} onClick={() => setShowMenu(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs font-bold text-black hover:bg-[var(--secondary)] border-2 border-transparent hover:border-black transition-all">
                      🛡️ Admin Panel
                    </Link>
                  )}
                  <button onClick={handleSignOut}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-rose-500 hover:bg-rose-500 hover:text-white border-2 border-transparent hover:border-black transition-all mt-1">
                    <LogOut size={12} strokeWidth={3} /> Sign Out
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
