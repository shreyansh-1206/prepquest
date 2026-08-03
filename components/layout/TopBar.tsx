'use client';

import React, { useState, useEffect } from 'react';
import { Bell, Search, Flame, Coins, Star, LogOut, ChevronDown, Sun, Moon } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';
import { createClient } from '@/lib/supabase/client';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function TopBar() {
  const { profile, signOut } = useUser();
  const supabase = createClient();
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState(0);
  const [showMenu, setShowMenu] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const isDark = document.documentElement.classList.contains('dark') || localStorage.getItem('theme') === 'dark';
      setTheme(isDark ? 'dark' : 'light');
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!profile?.id) return;
    supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('user_id', profile.id).eq('read', false)
      .then(({ count }) => setUnreadCount(count ?? 0));

    const channelName = `notifications-${profile.id}`;
    const oldChannel = supabase.getChannels().find(c => c.topic === `realtime:${channelName}`);
    if (oldChannel) supabase.removeChannel(oldChannel);

    const channel = supabase.channel(channelName)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'notifications', filter: `user_id=eq.${profile.id}` },
        () => setUnreadCount(c => c + 1));

    channel.subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [profile?.id]);

  const handleSignOut = async () => {
    await signOut();
    router.push('/');
  };

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  if (!mounted) return (
    <div className="h-16" style={{ background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)' }} />
  );

  return (
    <header
      className="sticky top-0 z-30 px-4 md:px-6 h-16 flex items-center justify-between gap-4"
      style={{
        background: 'var(--color-surface-translucent)',
        borderBottom: '1px solid var(--color-border)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
    >
      {/* Mobile Logo */}
      <div className="md:hidden flex items-center gap-2.5 flex-shrink-0">
        <div
          className="w-8 h-8 flex items-center justify-center text-white font-bold text-sm"
          style={{
            background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent) 100%)',
            borderRadius: 'var(--radius-sm)',
          }}
        >
          P
        </div>
        <span className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>PrepQuest</span>
      </div>

      {/* Search Bar — Desktop */}
      <div
        className="hidden md:flex items-center gap-2.5 flex-1 max-w-sm px-4 py-2.5 transition-all duration-150"
        style={{
          background: 'var(--color-surface-secondary)',
          borderRadius: 'var(--radius-md)',
          border: '1.5px solid var(--color-border)',
        }}
      >
        <Search size={15} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
        <input
          type="text"
          placeholder="Search quizzes, practice..."
          className="bg-transparent text-sm outline-none flex-1 min-w-0"
          style={{ color: 'var(--color-text-primary)' }}
          onFocus={e => {
            e.currentTarget.parentElement!.style.borderColor = 'var(--color-primary)';
            e.currentTarget.parentElement!.style.boxShadow = '0 0 0 3px rgba(109,93,252,0.12)';
            e.currentTarget.parentElement!.style.background = 'var(--color-surface)';
          }}
          onBlur={e => {
            e.currentTarget.parentElement!.style.borderColor = 'var(--color-border)';
            e.currentTarget.parentElement!.style.boxShadow = 'none';
            e.currentTarget.parentElement!.style.background = 'var(--color-surface-secondary)';
          }}
        />
        <kbd
          className="hidden lg:flex items-center text-xs px-1.5 py-0.5"
          style={{
            color: 'var(--color-text-muted)',
            background: 'var(--color-border)',
            borderRadius: '5px',
            fontSize: '11px',
            fontFamily: 'inherit',
          }}
        >
          ⌘K
        </kbd>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Stats Pills — Desktop */}
        <div className="hidden lg:flex items-center gap-2">
          {[
            { icon: Flame, value: profile?.streak ?? 0, color: '#F59E0B', bg: 'rgba(245,158,11,0.08)', label: 'streak' },
            { icon: Star, value: (profile?.xp ?? 0).toLocaleString(), color: 'var(--color-primary)', bg: 'var(--color-primary-subtle)', label: 'xp' },
            { icon: Coins, value: (profile?.coins ?? 0).toLocaleString(), color: '#22C55E', bg: 'rgba(34,197,94,0.08)', label: 'coins' },
          ].map((stat, i) => (
            <div
              key={i}
              className="flex items-center gap-1.5 px-3 py-1.5"
              style={{
                background: stat.bg,
                borderRadius: 'var(--radius-full)',
                border: '1px solid transparent',
              }}
            >
              <stat.icon size={13} style={{ color: stat.color, flexShrink: 0 }} />
              <span className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>{stat.value}</span>
            </div>
          ))}
        </div>

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="w-9 h-9 flex items-center justify-center transition-all duration-150 hover:scale-105 active:scale-95 cursor-pointer"
          style={{
            background: 'var(--color-surface-secondary)',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--color-border)',
          }}
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          {theme === 'light' ? (
            <Moon size={16} className="text-[var(--color-text-secondary)]" />
          ) : (
            <Sun size={16} className="text-[var(--color-text-secondary)] animate-pulse" />
          )}
        </button>

        {/* Notification Bell */}
        <Link href="/notifications">
          <button
            className="relative w-9 h-9 flex items-center justify-center transition-all duration-150 hover:scale-105"
            style={{
              background: 'var(--color-surface-secondary)',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--color-border)',
            }}
          >
            <Bell size={16} style={{ color: 'var(--color-text-secondary)' }} />
            {unreadCount > 0 && (
              <span
                className="absolute -top-1 -right-1 w-4 h-4 text-white flex items-center justify-center"
                style={{
                  background: 'var(--color-danger)',
                  borderRadius: 'var(--radius-full)',
                  fontSize: '9px',
                  fontWeight: 700,
                  border: '2px solid var(--color-surface)',
                }}
              >
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        </Link>

        {/* User Avatar Menu */}
        <div className="relative">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="flex items-center gap-2 pl-2 pr-3 py-1.5 transition-all duration-150 hover:scale-[1.02]"
            style={{
              background: 'var(--color-surface-secondary)',
              borderRadius: 'var(--radius-full)',
              border: '1px solid var(--color-border)',
            }}
          >
            <div
              className="w-7 h-7 flex items-center justify-center text-white text-xs font-bold"
              style={{
                background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
                borderRadius: 'var(--radius-full)',
              }}
            >
              {initials}
            </div>
            <span className="hidden md:block text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>
              {profile?.full_name?.split(' ')[0] ?? 'Student'}
            </span>
            <ChevronDown size={14} style={{ color: 'var(--color-text-muted)' }} />
          </button>

          <AnimatePresence>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.15, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute right-0 top-12 z-50 w-60 p-2"
                  style={{
                    background: 'var(--color-surface)',
                    borderRadius: 'var(--radius-xl)',
                    border: '1px solid var(--color-border)',
                    boxShadow: 'var(--shadow-4)',
                  }}
                >
                  {/* User Info */}
                  <div className="px-3 py-3 mb-1" style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                    <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>{profile?.full_name ?? 'User'}</p>
                    <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--color-text-muted)' }}>{profile?.email}</p>
                    <div className="mt-2">
                      <span
                        className="text-xs font-medium px-2 py-0.5"
                        style={{
                          background: profile?.role === 'super_admin' ? 'rgba(245,158,11,0.1)' :
                            profile?.role === 'admin' ? 'var(--color-primary-subtle)' : 'var(--color-surface-secondary)',
                          color: profile?.role === 'super_admin' ? '#B45309' :
                            profile?.role === 'admin' ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                          borderRadius: 'var(--radius-full)',
                        }}
                      >
                        {profile?.role?.replace('_', ' ') ?? 'student'}
                      </span>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="space-y-0.5 mb-1">
                    {[
                      { label: 'My Profile', href: '/profile', emoji: '👤' },
                      { label: 'Join a Class', href: '/join-class', emoji: '🎓' },
                    ].map(item => (
                      <Link key={item.href} href={item.href} onClick={() => setShowMenu(false)}>
                        <div
                          className="flex items-center gap-3 px-3 py-2.5 transition-all duration-100 cursor-pointer"
                          style={{ borderRadius: 'var(--radius-sm)' }}
                          onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-surface-secondary)')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                        >
                          <span>{item.emoji}</span>
                          <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{item.label}</span>
                        </div>
                      </Link>
                    ))}

                    {profile?.role !== 'student' && (
                      <Link
                        href={profile?.role === 'super_admin' ? '/super-admin' : '/admin'}
                        onClick={() => setShowMenu(false)}
                      >
                        <div
                          className="flex items-center gap-3 px-3 py-2.5 transition-all duration-100 cursor-pointer"
                          style={{ borderRadius: 'var(--radius-sm)' }}
                          onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-primary-subtle)')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                        >
                          <span>🛡️</span>
                          <span className="text-sm font-medium" style={{ color: 'var(--color-primary)' }}>Admin Panel</span>
                        </div>
                      </Link>
                    )}
                  </div>

                  {/* Sign Out */}
                  <div style={{ borderTop: '1px solid var(--color-border-subtle)', paddingTop: '6px' }}>
                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-3 px-3 py-2.5 transition-all duration-100 cursor-pointer"
                      style={{ borderRadius: 'var(--radius-sm)' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-danger-subtle)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <LogOut size={15} style={{ color: 'var(--color-danger)' }} />
                      <span className="text-sm font-medium" style={{ color: 'var(--color-danger)' }}>Sign Out</span>
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
