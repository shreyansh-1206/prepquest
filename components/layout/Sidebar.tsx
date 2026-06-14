'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, BookOpen, Zap, ShoppingBag, User,
  Flame, Coins, Star, Users, Bot, Trophy, TrendingUp,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useUser } from '@/lib/context/UserContext';
import { LEVEL_THRESHOLDS, LEVEL_TITLES } from '@/lib/constants';

const navSections = [
  {
    label: 'Learn',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { label: 'Practice', href: '/practice', icon: BookOpen },
      { label: 'Quiz Arena', href: '/quiz', icon: Zap, badge: 'Live' },
    ]
  },
  {
    label: 'Tools',
    items: [
      { label: 'AI Coach', href: '/ai-coach', icon: Bot },
      { label: 'Community', href: '/community', icon: Users },
    ]
  },
  {
    label: 'Account',
    items: [
      { label: 'Store', href: '/store', icon: ShoppingBag },
      { label: 'Profile', href: '/profile', icon: User },
    ]
  }
];

export default function Sidebar() {
  const pathname = usePathname();
  const { profile } = useUser();

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const xp = profile?.xp ?? 0;
  const level = profile?.level ?? 1;
  const currentThreshold = LEVEL_THRESHOLDS[Math.min(level - 1, LEVEL_THRESHOLDS.length - 1)] ?? 0;
  const nextThreshold = LEVEL_THRESHOLDS[Math.min(level, LEVEL_THRESHOLDS.length - 1)] ?? 100;
  const xpInLevel = xp - currentThreshold;
  const xpNeeded = nextThreshold - currentThreshold;
  const levelProgress = Math.min(Math.round((xpInLevel / xpNeeded) * 100), 100);
  const levelTitle = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)] ?? 'Novice';

  return (
    <aside
      className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 z-40"
      style={{
        background: 'var(--color-surface)',
        borderRight: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-1)',
      }}
    >
      {/* Logo */}
      <div className="p-6 pb-5">
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div
            className="w-9 h-9 flex items-center justify-center text-white font-bold text-base flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent) 100%)',
              borderRadius: 'var(--radius-sm)',
              boxShadow: 'var(--shadow-primary)',
            }}
          >
            P
          </div>
          <div>
            <span className="text-base font-bold" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>
              PrepQuest
            </span>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)', marginTop: '1px' }}>Verbal Hub</p>
          </div>
        </Link>
      </div>

      {/* User Card */}
      <div className="mx-4 mb-5 p-4" style={{
        background: 'linear-gradient(135deg, rgba(109,93,252,0.06) 0%, rgba(139,92,246,0.06) 100%)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid rgba(109,93,252,0.12)',
      }}>
        <div className="flex items-center gap-3 mb-3">
          <div
            className="w-9 h-9 flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
              borderRadius: 'var(--radius-full)',
            }}
          >
            {initials}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>
              {profile?.full_name ?? 'Student'}
            </p>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
              Level {level} · {levelTitle}
            </p>
          </div>
        </div>

        {/* XP Progress */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>XP Progress</span>
            <span className="text-xs font-semibold" style={{ color: 'var(--color-primary)' }}>{levelProgress}%</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(109,93,252,0.12)' }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${levelProgress}%`,
                background: 'linear-gradient(90deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
              }}
            />
          </div>
        </div>

        {/* Stats Row */}
        <div className="flex items-center gap-2 mt-3 pt-3" style={{ borderTop: '1px solid rgba(109,93,252,0.12)' }}>
          {[
            { icon: Flame, value: profile?.streak ?? 0, color: '#F59E0B', label: 'streak' },
            { icon: Coins, value: profile?.coins ?? 0, color: '#22C55E', label: 'coins' },
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-1.5 flex-1">
              <s.icon size={13} style={{ color: s.color }} />
              <span className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>{s.value}</span>
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-6 overflow-y-auto py-2 scrollbar-hide">
        {navSections.map((section) => (
          <div key={section.label}>
            <p
              className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider"
              style={{ color: 'var(--color-text-muted)', letterSpacing: '0.08em' }}
            >
              {section.label}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group relative',
                      isActive ? 'text-[var(--color-primary)]' : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] hover:bg-[var(--color-surface-secondary)]'
                    )}
                    style={isActive ? {
                      background: 'var(--color-primary-subtle)',
                      color: 'var(--color-primary)',
                    } : {}}
                  >
                    {isActive && (
                      <div
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full"
                        style={{ background: 'var(--color-primary)' }}
                      />
                    )}
                    <Icon size={17} strokeWidth={isActive ? 2.5 : 2} className="flex-shrink-0" />
                    <span className={cn('text-sm flex-1', isActive ? 'font-semibold' : 'font-medium')}>
                      {item.label}
                    </span>
                    {item.badge && (
                      <span
                        className="text-xs font-semibold px-2 py-0.5"
                        style={{
                          background: isActive ? 'rgba(109,93,252,0.15)' : 'var(--color-primary-subtle)',
                          color: 'var(--color-primary)',
                          borderRadius: 'var(--radius-full)',
                        }}
                      >
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom — Rank Card */}
      <div className="p-4 mt-auto" style={{ borderTop: '1px solid var(--color-border)' }}>
        <div className="flex items-center gap-3 p-3" style={{
          background: 'var(--color-surface-secondary)',
          borderRadius: 'var(--radius-lg)',
        }}>
          <div className="w-8 h-8 flex items-center justify-center flex-shrink-0" style={{
            background: 'linear-gradient(135deg, #F59E0B, #FCD34D)',
            borderRadius: 'var(--radius-sm)',
          }}>
            <Trophy size={15} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>Bronze League</p>
            <div className="flex items-center gap-1 mt-1">
              <TrendingUp size={11} style={{ color: 'var(--color-success)' }} />
              <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Rising fast</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
