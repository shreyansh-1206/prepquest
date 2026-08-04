'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, FileText, HelpCircle, Trophy, BarChart3, Users,
  Settings, Shield, Bell, ChevronLeft, Upload, GraduationCap, Zap,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useUser } from '@/lib/context/UserContext';

interface AdminLayoutProps {
  children: React.ReactNode;
  role?: 'admin' | 'super_admin';
}

const adminNav = [
  { label: 'Overview', href: '/admin', icon: LayoutDashboard },
  { label: 'AI Upload', href: '/admin/upload', icon: Upload },
  { label: 'Quizzes', href: '/admin/quizzes', icon: Zap },
  { label: 'Questions', href: '/admin/questions', icon: HelpCircle },
  { label: 'Classes', href: '/admin/classes', icon: GraduationCap },
  { label: 'Users & Performance', href: '/admin/users', icon: Users },
  { label: 'Content', href: '/admin/content', icon: FileText },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
  { label: 'Notifications', href: '/admin/notifications', icon: Bell },
];

const superAdminNav = [
  { label: 'Overview', href: '/super-admin', icon: LayoutDashboard },
  { label: 'AI Upload', href: '/admin/upload', icon: Upload },
  { label: 'Quizzes & Tests', href: '/admin/quizzes', icon: Zap },
  { label: 'Questions Bank', href: '/admin/questions', icon: HelpCircle },
  { label: 'Classes', href: '/admin/classes', icon: GraduationCap },
  { label: 'Student Performance', href: '/admin/users', icon: Users },
  { label: 'Content Management', href: '/admin/content', icon: FileText },
  { label: 'Monetization', href: '/super-admin/monetization', icon: Trophy },
  { label: 'Analytics', href: '/super-admin/analytics', icon: BarChart3 },
  { label: 'Admin Roles', href: '/super-admin/admins', icon: Shield },
  { label: 'Notifications', href: '/super-admin/notifications', icon: Bell },
  { label: 'Settings', href: '/super-admin/settings', icon: Settings },
];

export default function AdminLayout({ children, role: propRole }: AdminLayoutProps) {
  const { profile } = useUser();
  const pathname = usePathname();
  const effectiveRole = profile?.role === 'super_admin' ? 'super_admin' : (propRole || 'admin');
  const navItems = effectiveRole === 'super_admin' ? superAdminNav : adminNav;
  const roleLabel = effectiveRole === 'super_admin' ? 'Super Admin' : 'Admin Panel';
  const roleHref = effectiveRole === 'super_admin' ? '/super-admin' : '/admin';

  return (
    <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>
      {/* Sidebar */}
      <aside
        className="hidden lg:flex flex-col w-64 h-screen fixed left-0 top-0 z-40"
        style={{
          background: 'var(--color-surface)',
          borderRight: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-1)',
        }}
      >
        {/* Logo */}
        <div className="p-6 pb-5">
          <Link href={roleHref} className="flex items-center gap-3">
            <div
              className="w-9 h-9 flex items-center justify-center text-white text-base"
              style={{
                background: effectiveRole === 'super_admin'
                  ? 'linear-gradient(135deg, #F59E0B, #FCD34D)'
                  : 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
                borderRadius: 'var(--radius-sm)',
                boxShadow: 'var(--shadow-primary)',
              }}
            >
              {effectiveRole === 'super_admin' ? '⚡' : '🛡️'}
            </div>
            <div>
              <p className="text-sm font-bold" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>PrepQuest</p>
              <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{roleLabel}</p>
            </div>
          </Link>
        </div>

        {/* Role Badge */}
        <div className="px-5 mb-5">
          <div
            className="flex items-center gap-2 px-3 py-2"
            style={{
              background: effectiveRole === 'super_admin' ? 'rgba(245,158,11,0.08)' : 'var(--color-primary-subtle)',
              borderRadius: 'var(--radius-sm)',
              border: `1px solid ${effectiveRole === 'super_admin' ? 'rgba(245,158,11,0.2)' : 'rgba(109,93,252,0.15)'}`,
            }}
          >
            <div
              className="w-2 h-2 rounded-full"
              style={{ background: effectiveRole === 'super_admin' ? '#F59E0B' : 'var(--color-primary)' }}
            />
            <span
              className="text-xs font-semibold"
              style={{ color: effectiveRole === 'super_admin' ? '#B45309' : 'var(--color-primary)' }}
            >
              {roleLabel} Access
            </span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto py-2 scrollbar-hide">
          {navItems.map(item => {
            const isActive = pathname === item.href || (item.href !== '/admin' && item.href !== '/super-admin' && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 transition-all duration-150 cursor-pointer relative',
                    isActive ? 'text-[var(--color-primary)]' : ''
                  )}
                  style={{
                    borderRadius: 'var(--radius-sm)',
                    background: isActive ? 'var(--color-primary-subtle)' : 'transparent',
                    color: isActive ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                  }}
                  onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'var(--color-surface-secondary)'; }}
                  onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                >
                  {isActive && (
                    <div
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r-full"
                      style={{ background: 'var(--color-primary)' }}
                    />
                  )}
                  <Icon size={16} strokeWidth={isActive ? 2.5 : 2} style={{ flexShrink: 0 }} />
                  <span className={cn('text-sm', isActive ? 'font-semibold' : 'font-medium')}>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 mt-auto" style={{ borderTop: '1px solid var(--color-border)' }}>
          <Link href="/dashboard">
            <div
              className="flex items-center gap-2 px-3 py-2.5 transition-all duration-150 cursor-pointer"
              style={{
                background: 'var(--color-surface-secondary)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border)',
              }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-primary-subtle)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'var(--color-surface-secondary)')}
            >
              <ChevronLeft size={15} style={{ color: 'var(--color-text-secondary)' }} />
              <span className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Student View</span>
            </div>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 min-h-screen">
        {/* Admin Top Bar */}
        <header
          className="sticky top-0 z-30 px-6 lg:px-8 h-16 flex items-center justify-between gap-4"
          style={{
            background: 'rgba(255,255,255,0.92)',
            borderBottom: '1px solid var(--color-border)',
            backdropFilter: 'blur(12px)',
            WebkitBackdropFilter: 'blur(12px)',
          }}
        >
          {/* Mobile logo */}
          <div className="flex items-center gap-3 lg:hidden">
            <div
              className="w-8 h-8 flex items-center justify-center text-sm"
              style={{
                background: effectiveRole === 'super_admin'
                  ? 'linear-gradient(135deg, #F59E0B, #FCD34D)'
                  : 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              {effectiveRole === 'super_admin' ? '⚡' : '🛡️'}
            </div>
            <span className="font-semibold text-sm" style={{ color: 'var(--color-text-primary)' }}>{roleLabel}</span>
          </div>

          {/* Date — Desktop */}
          <div className="hidden lg:flex items-center gap-2 text-sm" style={{ color: 'var(--color-text-muted)' }}>
            <GraduationCap size={15} />
            <span>
              {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
            </span>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            <Link href={effectiveRole === 'super_admin' ? '/super-admin/notifications' : '/admin/notifications'}>
              <button
                className="relative w-9 h-9 flex items-center justify-center transition-all hover:scale-105"
                style={{
                  background: 'var(--color-surface-secondary)',
                  borderRadius: 'var(--radius-sm)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <Bell size={16} style={{ color: 'var(--color-text-secondary)' }} />
                <span
                  className="absolute -top-1 -right-1 w-4 h-4 text-white flex items-center justify-center"
                  style={{
                    background: 'var(--color-danger)',
                    borderRadius: 'var(--radius-full)',
                    fontSize: '9px',
                    fontWeight: 700,
                    border: '2px solid white',
                  }}
                >3</span>
              </button>
            </Link>
            <div
              className="w-9 h-9 flex items-center justify-center text-sm"
              style={{
                background: effectiveRole === 'super_admin'
                  ? 'linear-gradient(135deg, #F59E0B, #FCD34D)'
                  : 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
                borderRadius: 'var(--radius-full)',
              }}
            >
              {effectiveRole === 'super_admin' ? '👑' : '🛡️'}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
