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
    supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', profile.id).eq('read', false)
      .then(({ count }) => setUnreadCount(count ?? 0));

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
  React.useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="h-16 bg-white border-b-4 border-black" />;

  return (
    <header className="sticky top-0 z-30 bg-white border-b-4 border-black text-black">
      <div className="flex items-center justify-between px-6 h-16">
        {/* Mobile Logo */}
        <div className="md:hidden flex items-center gap-3">
          <div className="w-10 h-10 bg-[var(--primary)] flex items-center justify-center text-black font-black text-sm border-4 border-black shadow-[2px_2px_0px_#000]">P</div>
          <span className="font-black text-xs uppercase tracking-widest text-black">PrepQuest</span>
        </div>

        {/* Search - Desktop */}
        <div className="hidden md:flex items-center gap-3 bg-black/5 border-4 border-black px-5 py-2.5 w-96 focus-within:bg-white focus-within:shadow-[4px_4px_0px_var(--primary)] transition-all group">
          <Search size={18} className="text-black/40 group-focus-within:text-black" strokeWidth={4} />
          <input 
            type="text" 
            placeholder="FIND LESSONS, QUIZZES..." 
            className="bg-transparent text-xs font-black uppercase tracking-widest text-black placeholder:text-black/30 outline-none w-full" 
          />
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-4">
          {/* Stats Pills */}
          <div className="hidden lg:flex items-center gap-3">
            {[
              { icon: Flame, value: profile?.streak ?? 0, color: 'bg-[#ff6b6b]' },
              { icon: Star, value: (profile?.xp ?? 0).toLocaleString(), color: 'bg-[#b68cf2]' },
              { icon: Coins, value: (profile?.coins ?? 0).toLocaleString(), color: 'bg-[#ffda4d]' }
            ].map((stat, i) => (
              <motion.div key={i} whileHover={{ y: -2 }} className={`flex items-center gap-2 ${stat.color} border-4 border-black px-4 py-2 shadow-[3px_3px_0px_#000]`}>
                <stat.icon size={16} className="text-black" strokeWidth={4} />
                <span className="text-xs font-black font-mono text-black">{stat.value}</span>
              </motion.div>
            ))}
          </div>

          <div className="flex items-center gap-3 border-l-4 border-black pl-4">
            {/* Notifications */}
            <Link href="/notifications">
              <motion.div whileHover={{ y: -2 }} whileTap={{ y: 0 }}
                className="relative p-2.5 bg-white border-4 border-black hover:bg-[var(--primary)] transition-colors cursor-pointer shadow-[3px_3px_0px_#000]">
                <Bell size={20} className="text-black" strokeWidth={4} />
                {unreadCount > 0 && (
                  <span className="absolute -top-3 -right-3 w-6 h-6 bg-[#ff6b6b] border-4 border-black text-[10px] font-black flex items-center justify-center text-black shadow-[1px_1px_0px_#000]">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </motion.div>
            </Link>

            {/* Avatar / User Menu */}
            <div className="relative">
              <motion.button whileHover={{ y: -2 }} onClick={() => setShowMenu(!showMenu)}
                className="w-11 h-11 bg-black border-4 border-black flex items-center justify-center text-sm font-black text-[var(--primary)] cursor-pointer shadow-[3px_3px_0px_#000] rotate-[3deg]">
                {initials}
              </motion.button>

              {showMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className="absolute right-0 top-16 z-50 w-64 bg-white border-4 border-black shadow-[10px_10px_0px_#111111] p-4">
                    <div className="pb-4 border-b-4 border-black mb-3">
                      <p className="text-sm font-black uppercase tracking-tighter text-black truncate">{profile?.full_name ?? 'User'}</p>
                      <p className="text-[10px] font-black font-mono text-black/40 truncate uppercase">{profile?.email}</p>
                      <div className="mt-3">
                        <span className={`text-[9px] font-black px-3 py-1 border-2 border-black uppercase tracking-widest ${
                          profile?.role === 'super_admin' ? 'bg-[#ffda4d]' :
                          profile?.role === 'admin' ? 'bg-[var(--primary)]' :
                          'bg-black text-white'
                        }`}>{profile?.role?.replace('_', ' ')}</span>
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      {[
                        { label: 'MY PROFILE', href: '/profile', icon: '👤' },
                        { label: 'JOIN CLASS', href: '/join-class', icon: '🎓' },
                      ].map(item => (
                        <Link key={item.href} href={item.href} onClick={() => setShowMenu(false)}
                          className="flex items-center gap-3 px-3 py-2 text-xs font-black text-black hover:bg-[var(--primary)] border-2 border-transparent hover:border-black transition-all uppercase tracking-widest">
                          <span className="text-lg">{item.icon}</span> {item.label}
                        </Link>
                      ))}
                      
                      {profile?.role !== 'student' && (
                        <Link href={profile?.role === 'super_admin' ? '/super-admin' : '/admin'} onClick={() => setShowMenu(false)}
                          className="flex items-center gap-3 px-3 py-2 text-xs font-black text-black bg-black/5 hover:bg-[var(--secondary)] border-2 border-black transition-all uppercase tracking-widest mt-2">
                          <span className="text-lg">🛡️</span> ADMIN PANEL
                        </Link>
                      )}
                    </div>

                    <button onClick={handleSignOut}
                      className="w-full flex items-center justify-center gap-3 px-3 py-3 text-xs font-black bg-[#ff6b6b] text-black border-4 border-black hover:bg-black hover:text-white transition-all mt-4 uppercase tracking-widest shadow-[4px_4px_0px_#000] hover:shadow-none">
                      <LogOut size={16} strokeWidth={4} /> SIGN OUT
                    </button>
                  </motion.div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
