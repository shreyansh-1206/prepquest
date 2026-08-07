'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, BookOpen, Zap, User, History, Shield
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
      className="hidden md:flex flex-col w-60 h-screen fixed left-0 top-0 z-40"
      style={{
        background: '#111111',
        borderRight: '2px solid #111111',
      }}
    >
      {/* Logo Container */}
      <div className="p-5 flex items-center justify-between" style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <Link href="/dashboard" className="flex items-center gap-3">
          <div
            className="w-8 h-8 flex items-center justify-center text-white font-black text-sm flex-shrink-0"
            style={{
              background: 'var(--color-primary)',
              borderRadius: '0px',
            }}
          >
            P
          </div>
          <div>
            <span className="text-sm font-black tracking-tight text-white">
              PrepQuest
            </span>
            <p className="text-[10px] font-mono font-medium text-white/45">AI Assessment</p>
          </div>
        </Link>
      </div>

      {/* User Card */}
      <div className="mx-3 my-4 p-3" style={{
        background: 'rgba(255,255,255,0.06)',
        border: '1px solid rgba(255,255,255,0.1)',
      }}>
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 flex items-center justify-center text-white text-xs font-black flex-shrink-0"
            style={{
              background: 'var(--color-primary)',
              borderRadius: '0px',
            }}
          >
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-white truncate">
              {profile?.full_name ?? 'User'}
            </p>
            <span className="text-[10px] font-mono font-medium text-white/50 inline-block">
              {roleDisplay}
            </span>
          </div>
        </div>
      </div>

      {/* Admin Panel Quick Link */}
      {profile?.role && ['admin', 'super_admin'].includes(profile.role) && (
        <div className="px-3 mb-4">
          <Link
            href="/admin"
            className="w-full py-2 px-3 flex items-center justify-center gap-2 text-xs font-black uppercase tracking-wider text-black bg-[var(--color-secondary)] border border-black"
          >
            <Shield size={14} />
            <span>Teacher Console</span>
          </Link>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-2 space-y-4 overflow-y-auto py-2 scrollbar-hide">
        {navSections.map((section) => (
          <div key={section.label}>
            <p
              className="px-3 mb-1.5 text-[9px] font-mono font-bold uppercase tracking-widest text-white/30"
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
                      'flex items-center gap-2.5 px-3 py-2 transition-all duration-100 relative cursor-pointer font-bold text-xs',
                      isActive ? 'text-white' : 'text-white/60 hover:text-white hover:bg-white/5'
                    )}
                    style={{
                      background: isActive ? 'var(--color-primary)' : 'transparent',
                      borderLeft: isActive ? '3px solid var(--color-secondary)' : '3px solid transparent',
                    }}
                  >
                    <Icon size={15} strokeWidth={2.5} className="flex-shrink-0" />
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
