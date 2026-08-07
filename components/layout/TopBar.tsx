'use client';

import React, { useState, useEffect } from 'react';
import { Bell, Search, LogOut, ChevronDown, Sun, Moon } from 'lucide-react';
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
    <div className="h-16" style={{ background: 'var(--color-surface)', borderBottom: '2px solid var(--color-border)' }} />
  );

  return (
    <header
      className="sticky top-0 z-30 px-4 md:px-6 h-16 flex items-center justify-between gap-4"
      style={{
        background: 'var(--color-surface)',
        borderBottom: '2px solid var(--color-border)',
      }}
    >
      {/* Mobile Logo */}
      <div className="md:hidden flex items-center gap-2.5 flex-shrink-0">
        <div
          className="w-8 h-8 flex items-center justify-center text-white font-black text-sm"
          style={{
            background: 'var(--color-primary)',
          }}
        >
          P
        </div>
        <span className="font-black text-sm tracking-tight" style={{ color: 'var(--color-text-primary)' }}>PrepQuest</span>
      </div>

      {/* Search Bar — Desktop */}
      <div
        className="hidden md:flex items-center gap-2.5 flex-1 max-w-md px-3.5 py-1.5 transition-all duration-100"
        style={{
          background: 'var(--color-surface-secondary)',
          border: '2px solid var(--color-border)',
        }}
      >
        <Search size={15} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
        <input
          type="text"
          placeholder="Search quizzes, practice bank, topics..."
          className="bg-transparent text-xs font-semibold outline-none flex-1 min-w-0"
          style={{ color: 'var(--color-text-primary)' }}
        />
        <kbd
          className="hidden lg:flex items-center text-xs px-2 py-0.5 font-mono font-bold"
          style={{
            color: 'var(--color-text-primary)',
            background: 'var(--color-secondary)',
            border: '1px solid var(--color-border)',
            fontSize: '10px',
          }}
        >
          ⌘K
        </kbd>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Role Badge if Admin/Super Admin */}
        {profile?.role && profile.role !== 'student' && (
          <span
            className="hidden sm:inline-flex items-center px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider"
            style={{
              background: 'var(--color-secondary)',
              color: '#111111',
              border: '1px solid var(--color-border)',
            }}
          >
            {profile.role.replace('_', ' ')}
          </span>
        )}

        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="w-9 h-9 flex items-center justify-center cursor-pointer transition-colors"
          style={{
            background: 'var(--color-secondary)',
            border: '2px solid var(--color-border)',
          }}
          title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
        >
          {theme === 'light' ? (
            <Moon size={15} className="text-black" />
          ) : (
            <Sun size={15} className="text-black" />
          )}
        </button>

        {/* Notification Bell */}
        <Link href="/notifications">
          <button
            className="relative w-9 h-9 flex items-center justify-center cursor-pointer"
            style={{
              background: 'var(--color-surface-secondary)',
              border: '2px solid var(--color-border)',
            }}
          >
            <Bell size={15} style={{ color: 'var(--color-text-primary)' }} />
            {unreadCount > 0 && (
              <span
                className="absolute -top-1.5 -right-1.5 w-4 h-4 text-white flex items-center justify-center font-mono font-bold"
                style={{
                  background: 'var(--color-danger)',
                  fontSize: '9px',
                  border: '1px solid var(--color-border)',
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
            className="flex items-center gap-2 px-2 py-1 cursor-pointer"
            style={{
              background: 'var(--color-surface)',
              border: '2px solid var(--color-border)',
            }}
          >
            <div
              className="w-7 h-7 flex items-center justify-center text-white text-xs font-black"
              style={{
                background: 'var(--color-primary)',
              }}
            >
              {initials}
            </div>
            <span className="hidden md:block text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>
              {profile?.full_name?.split(' ')[0] ?? 'Student'}
            </span>
            <ChevronDown size={13} style={{ color: 'var(--color-text-muted)' }} />
          </button>

          <AnimatePresence>
            {showMenu && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.1 }}
                  className="absolute right-0 top-12 z-50 w-60 p-2"
                  style={{
                    background: 'var(--color-surface)',
                    border: '2px solid var(--color-border)',
                  }}
                >
                  {/* User Info */}
                  <div className="px-3 py-3 mb-1" style={{ borderBottom: '1px solid var(--color-border-subtle)' }}>
                    <p className="text-sm font-black" style={{ color: 'var(--color-text-primary)' }}>{profile?.full_name ?? 'User'}</p>
                    <p className="text-xs mt-0.5 truncate font-mono" style={{ color: 'var(--color-text-muted)' }}>{profile?.email}</p>
                    <div className="mt-2">
                      <span
                        className="text-[10px] font-mono font-bold uppercase px-2 py-0.5"
                        style={{
                          background: 'var(--color-secondary)',
                          color: '#111111',
                          border: '1px solid var(--color-border)',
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
                          className="flex items-center gap-3 px-3 py-2 transition-colors cursor-pointer hover:bg-[var(--color-surface-secondary)]"
                        >
                          <span>{item.emoji}</span>
                          <span className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>{item.label}</span>
                        </div>
                      </Link>
                    ))}

                    {profile?.role !== 'student' && (
                      <Link
                        href={profile?.role === 'super_admin' ? '/super-admin' : '/admin'}
                        onClick={() => setShowMenu(false)}
                      >
                        <div
                          className="flex items-center gap-3 px-3 py-2 transition-colors cursor-pointer hover:bg-[var(--color-secondary)]"
                        >
                          <span>🛡️</span>
                          <span className="text-xs font-bold" style={{ color: 'var(--color-text-primary)' }}>Admin Panel</span>
                        </div>
                      </Link>
                    )}
                  </div>

                  {/* Sign Out */}
                  <div style={{ borderTop: '1px solid var(--color-border-subtle)', paddingTop: '6px' }}>
                    <button
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-3 px-3 py-2 transition-colors cursor-pointer hover:bg-[var(--color-danger-subtle)]"
                    >
                      <LogOut size={14} style={{ color: 'var(--color-danger)' }} />
                      <span className="text-xs font-bold" style={{ color: 'var(--color-danger)' }}>Sign Out</span>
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
