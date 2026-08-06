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
        borderRight: '2.5px solid var(--color-border)',
      }}
    >
      {/* Logo Container */}
      <div className="p-5 flex items-center justify-between" style={{ borderBottom: '2.5px solid var(--color-border)' }}>
        <Link href="/dashboard" className="flex items-center gap-3">
          <div
            className="w-9 h-9 flex items-center justify-center text-white font-black text-sm flex-shrink-0 shadow-[2px_2px_0px_#0F172A]"
            style={{
              background: 'var(--color-primary)',
              border: '2px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
            }}
          >
            P
          </div>
          <div>
            <span className="text-base font-black tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
              PrepQuest
            </span>
            <p className="text-[10px] font-extrabold" style={{ color: 'var(--color-text-muted)' }}>AI Assessment</p>
          </div>
        </Link>
      </div>

      {/* User Card */}
      <div className="mx-4 my-4 p-3.5 clay-card">
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 flex items-center justify-center text-white text-xs font-black flex-shrink-0 shadow-[2px_2px_0px_#0F172A]"
            style={{
              background: 'var(--color-secondary)',
              color: 'var(--color-ink)',
              border: '2px solid var(--color-border)',
              borderRadius: 'var(--radius-pill)',
            }}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold truncate" style={{ color: 'var(--color-text-primary)' }}>
              {profile?.full_name ?? 'User'}
            </p>
            <span className="text-[10px] font-black mono-chip inline-block" style={{ color: 'var(--color-text-muted)' }}>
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
            className="clay-btn-primary w-full py-2 text-xs font-black"
          >
            <Shield size={14} />
            <span>Teacher Console</span>
          </Link>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-5 overflow-y-auto py-2 scrollbar-hide">
        {navSections.map((section) => (
          <div key={section.label}>
            <p
              className="px-3 mb-2 text-[10px] font-black uppercase tracking-wider mono-chip"
              style={{ color: 'var(--color-text-muted)' }}
            >
              {section.label}
            </p>
            <div className="space-y-1.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 px-3.5 py-2.5 rounded-full transition-all duration-120 relative cursor-pointer font-black text-xs',
                      isActive ? 'shadow-[2px_2px_0px_#0F172A]' : 'hover:translate-x-1'
                    )}
                    style={{
                      background: isActive ? 'var(--color-primary)' : 'transparent',
                      color: isActive ? '#FFFFFF' : 'var(--color-text-primary)',
                      border: isActive ? '2px solid var(--color-border)' : '2px solid transparent',
                    }}
                  >
                    <Icon size={16} strokeWidth={2.5} className="flex-shrink-0" />
                    <span className="flex-1">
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
