'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, FileText, HelpCircle, Trophy, BarChart3, Users,
  Settings, Shield, MessageSquare, Bot, FileSearch, Bell, ChevronLeft,
  Upload, FlaskConical, GraduationCap
} from 'lucide-react';
import { cn } from '@/lib/cn';

interface AdminLayoutProps {
  children: React.ReactNode;
  role: 'admin' | 'super_admin';
}

const adminNav = [
  { label: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { label: 'Users', href: '/admin/users', icon: Users },
  { label: 'Content', href: '/admin/content', icon: FileText },
  { label: 'Analytics', href: '/admin/analytics', icon: BarChart3 },
  { label: 'Notifications', href: '/admin/notifications', icon: Bell },
];

const superAdminNav = [
  { label: 'Overview', href: '/super-admin', icon: LayoutDashboard },
  { label: 'Users', href: '/super-admin/users', icon: Users },
  { label: 'Content', href: '/super-admin/content', icon: FileText },
  { label: 'Monetization', href: '/super-admin/monetization', icon: Trophy },
  { label: 'Analytics', href: '/super-admin/analytics', icon: BarChart3 },
  { label: 'Admin Mgmt', href: '/super-admin/admins', icon: Shield },
  { label: 'Notifications', href: '/super-admin/notifications', icon: Bell },
  { label: 'Settings', href: '/super-admin/settings', icon: Settings },
];

export default function AdminLayout({ children, role }: AdminLayoutProps) {
  const pathname = usePathname();
  const navItems = role === 'super_admin' ? superAdminNav : adminNav;
  const roleLabel = role === 'super_admin' ? 'Super Admin' : 'Admin Panel';
  const roleColor = role === 'super_admin' ? 'from-amber-500 to-rose-500' : 'from-cyan-500 to-blue-500';

  return (
    <div className="min-h-screen bg-[var(--bg-deep)]">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-60 h-screen bg-[var(--sidebar)] border-r-2 border-black fixed left-0 top-0 z-40 text-white">
        {/* Logo */}
        <div className="p-5 pb-3">
          <Link href={role === 'super_admin' ? '/super-admin' : '/admin'} className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-none bg-[var(--primary)] border-2 border-black shadow-[2px_2px_0px_#ffffff] flex items-center justify-center text-black font-bold text-sm`}>
              {role === 'super_admin' ? '⚡' : '🛡️'}
            </div>
            <div>
              <h1 className="text-sm font-bold text-[var(--primary)] uppercase tracking-tight">PrepQuest</h1>
              <p className="text-[9px] text-white font-mono font-bold tracking-widest">{roleLabel}</p>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
          {navItems.map(item => {
            const isActive = pathname === item.href || (item.href !== '/admin' && item.href !== '/super-admin' && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}
                className={cn(
                  'flex items-center gap-2.5 px-3 py-2.5 transition-all duration-200 relative text-sm border-l-4 border-transparent',
                  isActive ? 'text-black bg-[var(--primary)] font-bold border-black' : 'text-white hover:text-[var(--primary)] hover:bg-white/5'
                )}>
                <Icon size={16} strokeWidth={isActive ? 3 : 2} className="relative z-10" />
                <span className="text-xs relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t-2 border-white/20 mt-auto bg-white/5">
          <Link href="/dashboard" className="flex items-center gap-2 text-white/90 hover:text-[var(--primary)] transition-colors px-3 py-2">
            <ChevronLeft size={14} strokeWidth={3} />
            <span className="text-xs font-mono font-bold uppercase">Student View</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-60 min-h-screen">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-[var(--bg-deep)] border-b-2 border-black px-6 py-3 flex items-center justify-between text-black">
          <div className="flex items-center gap-3 lg:hidden">
            <div className={`w-8 h-8 rounded-none bg-[var(--primary)] border-2 border-black flex items-center justify-center text-black text-xs font-bold`}>
              {role === 'super_admin' ? '⚡' : '🛡️'}
            </div>
            <span className="text-sm font-bold">{roleLabel}</span>
          </div>
          <div className="hidden lg:block text-sm text-black/60 font-bold font-mono">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</div>
          <div className="flex items-center gap-3">
            <button className="w-8 h-8 rounded-none bg-white border-2 border-black flex items-center justify-center text-black hover:bg-[var(--primary)] transition-colors relative shadow-[2px_2px_0px_#111111]">
              <Bell size={16} strokeWidth={3} />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 border-2 border-black rounded-none bg-rose-500" />
            </button>
            <div className="w-8 h-8 rounded-none bg-black border-2 border-black flex items-center justify-center text-sm shadow-[2px_2px_0px_#111111]">
              {role === 'super_admin' ? '👑' : '🛡️'}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 md:p-6">{children}</div>
      </main>
    </div>
  );
}
