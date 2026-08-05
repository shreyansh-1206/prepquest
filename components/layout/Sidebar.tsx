'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, BookOpen, Zap, User, History, Shield,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useUser } from '@/lib/context/UserContext';

const navSections = [
  {
    label: 'Main Navigation',
    items: [
      { label: 'Dashboard',    href: '/dashboard',          icon: LayoutDashboard },
      { label: 'Assessments',  href: '/quiz',               icon: Zap, badge: 'Live' },
      { label: 'Practice',     href: '/practice',           icon: BookOpen },
      { label: 'My History',   href: '/dashboard/history',  icon: History },
    ]
  },
  {
    label: 'Account',
    items: [
      { label: 'Profile',   href: '/profile',  icon: User },
    ]
  }
];

export default function Sidebar() {
  const pathname = usePathname();
  const { profile } = useUser();

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const roleDisplay = profile?.role === 'super_admin' ? 'Super Admin' : profile?.role === 'admin' ? 'Teacher / Admin' : 'Student';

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
            <p className="text-xs" style={{ color: 'var(--color-text-muted)', marginTop: '1px' }}>Assessment Platform</p>
          </div>
        </Link>
      </div>

      {/* User Card */}
      <div className="mx-4 mb-5 p-3.5" style={{
        background: 'var(--color-surface-secondary)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--color-border)',
      }}>
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 flex items-center justify-center text-white text-sm font-bold flex-shrink-0"
            style={{
              background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
              borderRadius: 'var(--radius-full)',
            }}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>
              {profile?.full_name ?? 'User'}
            </p>
            <p className="text-xs truncate" style={{ color: 'var(--color-text-muted)' }}>
              {roleDisplay}
            </p>
          </div>
        </div>
      </div>

      {/* Admin Panel Quick Link */}
      {profile?.role && ['admin', 'super_admin'].includes(profile.role) && (
        <div className="px-4 mb-4">
          <Link
            href="/admin"
            className="flex items-center justify-center gap-2 w-full py-2 px-3 text-xs font-semibold rounded-xl text-white transition-all duration-150 shadow-sm hover:opacity-90"
            style={{
              background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-secondary) 100%)',
            }}
          >
            <Shield size={14} />
            <span>Teacher Console</span>
          </Link>
        </div>
      )}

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
    </aside>
  );
}
