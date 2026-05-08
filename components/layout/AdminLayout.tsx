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

  return (
    <div className="min-h-screen bg-[var(--bg-deep)]">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 h-screen bg-[var(--sidebar)] border-r-2 border-black fixed left-0 top-0 z-40 text-white">
        {/* Logo */}
        <div className="p-6 pb-4">
          <Link href={role === 'super_admin' ? '/super-admin' : '/admin'} className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-none bg-[var(--primary)] border-2 border-black shadow-[2px_2px_0px_#ffffff] flex items-center justify-center text-black font-black text-lg rotate-[-3deg]`}>
              {role === 'super_admin' ? '⚡' : '🛡️'}
            </div>
            <div>
              <h1 className="text-base font-black text-[var(--primary)] uppercase tracking-tighter leading-none">PrepQuest</h1>
              <p className="text-[10px] text-white font-black font-mono tracking-widest uppercase mt-1 opacity-60">{roleLabel}</p>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 space-y-1 mt-4 overflow-y-auto">
          {navItems.map(item => {
            const isActive = pathname === item.href || (item.href !== '/admin' && item.href !== '/super-admin' && pathname.startsWith(item.href));
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href}
                className={cn(
                  'flex items-center gap-3 px-4 py-3.5 transition-all relative text-sm border-2 border-transparent',
                  isActive 
                    ? 'text-black bg-[var(--primary)] font-black border-black shadow-[4px_4px_0px_#ffffff] translate-x-[-2px] translate-y-[-2px]' 
                    : 'text-white/70 hover:text-[var(--primary)] hover:bg-white/5 uppercase tracking-widest font-black text-[10px]'
                )}>
                <Icon size={18} strokeWidth={isActive ? 4 : 2} className="relative z-10" />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t-2 border-black mt-auto bg-black/40">
          <Link href="/dashboard" className="flex items-center justify-center gap-3 bg-white text-black border-2 border-black px-4 py-3 hover:bg-[var(--primary)] transition-all font-black uppercase text-xs tracking-widest shadow-[2px_2px_0px_#ffffff] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]">
            <ChevronLeft size={16} strokeWidth={3} />
            STUDENT VIEW
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-64 min-h-screen">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white border-b-2 border-black px-8 py-4 flex items-center justify-between text-black">
          <div className="flex items-center gap-4 lg:hidden">
            <div className={`w-10 h-10 rounded-none bg-[var(--primary)] border-2 border-black shadow-[2px_2px_0px_#222] flex items-center justify-center text-black font-black`}>
              {role === 'super_admin' ? '⚡' : '🛡️'}
            </div>
            <span className="text-sm font-black uppercase tracking-widest">{roleLabel}</span>
          </div>
          <div className="hidden lg:block text-xs text-black font-black font-mono uppercase tracking-widest bg-black/5 px-4 py-2 border-2 border-black">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
          <div className="flex items-center gap-4">
            <Link href={role === 'super_admin' ? '/super-admin/notifications' : '/admin/notifications'} className="w-11 h-11 bg-white border-2 border-black flex items-center justify-center text-black hover:bg-[var(--primary)] transition-colors relative shadow-[2px_2px_0px_#222] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]">
              <Bell size={20} strokeWidth={3} />
              <span className="absolute -top-2 -right-2 w-6 h-6 border-2 border-black bg-[#ff6b6b] text-[10px] font-black flex items-center justify-center">3</span>
            </Link>
            <div className="w-11 h-11 bg-black border-2 border-black flex items-center justify-center text-xl shadow-[2px_2px_0px_#d1ff4d] rotate-[3deg]">
              {role === 'super_admin' ? '👑' : '🛡️'}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6 lg:p-10">{children}</div>
      </main>
    </div>
  );
}
