'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, BookOpen, Zap, User, History, Shield, Sparkles
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useUser } from '@/lib/context/UserContext';

const navSections = [
  {
    label: 'Main Navigation',
    items: [
      { label: 'Dashboard',    href: '/dashboard',          icon: LayoutDashboard },
      { label: 'Assessments',  href: '/quiz',               icon: Zap },
      { label: 'Practice Bank',href: '/practice',           icon: BookOpen },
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
      }}
    >
      {/* Logo Container */}
      <div className="p-5 border-b flex items-center justify-between" style={{ borderColor: 'var(--color-border)' }}>
        <Link href="/dashboard" className="flex items-center gap-3">
          <div
            className="w-8 h-8 flex items-center justify-center text-white font-bold text-sm flex-shrink-0 shadow-sm"
            style={{
              background: 'var(--color-primary)',
              borderRadius: 'var(--radius-pill)',
            }}
          >
            P
          </div>
          <div>
            <span className="text-sm font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
              PrepQuest
            </span>
            <p className="text-[10px] font-medium" style={{ color: 'var(--color-text-muted)' }}>SaaS Assessment</p>
          </div>
        </Link>
      </div>

      {/* User Card */}
      <div className="mx-4 my-4 p-3" style={{
        background: 'var(--color-surface-secondary)',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--color-border)',
      }}>
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 flex items-center justify-center text-white text-xs font-bold flex-shrink-0 shadow-sm"
            style={{
              background: 'var(--color-primary)',
              borderRadius: 'var(--radius-pill)',
            }}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>
              {profile?.full_name ?? 'User'}
            </p>
            <span className="text-[10px] font-medium mono-chip inline-block" style={{ color: 'var(--color-text-muted)' }}>
              {roleDisplay}
            </span>
          </div>
        </div>
      </div>

      {/* Admin Panel Quick Link */}
      {profile?.role && ['admin', 'super_admin'].includes(profile.role) && (
        <div className="px-4 mb-4">
          <Link
            href="/admin"
            className="btn-saas-primary w-full py-2 text-xs font-bold"
          >
            <Shield size={13} />
            <span>Teacher Console</span>
          </Link>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-5 overflow-y-auto py-2 scrollbar-hide">
        {navSections.map((section) => (
          <div key={section.label}>
            <p
              className="px-3 mb-1.5 text-[10px] font-bold uppercase tracking-wider mono-chip"
              style={{ color: 'var(--color-text-muted)' }}
            >
              {section.label}
            </p>
            <div className="space-y-1">
              {section.items.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-3.5 py-2 rounded-full transition-all duration-150 relative cursor-pointer',
                      isActive ? 'font-bold' : 'font-medium hover:bg-[var(--color-surface-secondary)]'
                    )}
                    style={{
                      background: isActive ? 'var(--color-primary-subtle)' : 'transparent',
                      color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                    }}
                  >
                    <Icon size={15} strokeWidth={isActive ? 2.5 : 2} className="flex-shrink-0" />
                    <span className="text-xs flex-1">
                      {item.label}
                    </span>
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
