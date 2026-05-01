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
  { label: 'Question Bank', href: '/admin/questions', icon: HelpCircle },
  { label: 'AI Upload', href: '/admin/upload', icon: Upload },
  { label: 'Test Builder', href: '/admin/test-builder', icon: FlaskConical },
  { label: 'Classes', href: '/admin/classes', icon: GraduationCap },
  { label: 'Student Analytics', href: '/admin/analytics', icon: BarChart3 },
  { label: 'Users', href: '/admin/users', icon: Users },
  { label: 'Rewards', href: '/admin/rewards', icon: Trophy },
  { label: 'Community', href: '/admin/community', icon: MessageSquare },
  { label: 'AI Coach', href: '/admin/ai-coach', icon: Bot },
  { label: 'Notifications', href: '/admin/notifications', icon: Bell },
];

const superAdminNav = [
  { label: 'Overview', href: '/super-admin', icon: LayoutDashboard },
  { label: 'Admin Mgmt', href: '/super-admin/admins', icon: Shield },
  { label: 'User Analytics', href: '/super-admin/analytics', icon: BarChart3 },
  { label: 'Revenue', href: '/super-admin/revenue', icon: Trophy },
  { label: 'Subscriptions', href: '/super-admin/subscriptions', icon: Users },
  { label: 'Content', href: '/super-admin/content', icon: FileText },
  { label: 'Notifications', href: '/super-admin/notifications', icon: Bell },
  { label: 'Settings', href: '/super-admin/settings', icon: Settings },
];

export default function AdminLayout({ children, role }: AdminLayoutProps) {
  const pathname = usePathname();
  const navItems = role === 'super_admin' ? superAdminNav : adminNav;
  const roleLabel = role === 'super_admin' ? 'Super Admin' : 'Admin Panel';
  const roleColor = role === 'super_admin' ? 'from-amber-500 to-rose-500' : 'from-cyan-500 to-blue-500';

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Sidebar */}
      <aside className="hidden lg:flex flex-col w-60 h-screen bg-[#111227]/80 backdrop-blur-xl border-r border-white/5 fixed left-0 top-0 z-40">
        {/* Logo */}
        <div className="p-5 pb-3">
          <Link href={role === 'super_admin' ? '/super-admin' : '/admin'} className="flex items-center gap-2.5">
            <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${roleColor} flex items-center justify-center text-white font-bold text-sm`}>
              {role === 'super_admin' ? '⚡' : '🛡️'}
            </div>
            <div>
              <h1 className="text-sm font-bold text-white">PrepQuest</h1>
              <p className="text-[9px] text-slate-500">{roleLabel}</p>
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
                  'flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-all duration-200 relative text-sm',
                  isActive ? 'text-white' : 'text-slate-400 hover:text-white hover:bg-white/5'
                )}>
                {isActive && (
                  <motion.div layoutId={`${role}Indicator`}
                    className={`absolute inset-0 bg-gradient-to-r ${role === 'super_admin' ? 'from-amber-500/15 to-rose-500/10' : 'from-cyan-500/15 to-blue-500/10'} rounded-lg border ${role === 'super_admin' ? 'border-amber-500/20' : 'border-cyan-500/20'}`}
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }} />
                )}
                <Icon size={16} className="relative z-10" />
                <span className="text-xs font-medium relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-white/5">
          <Link href="/dashboard" className="flex items-center gap-2 text-slate-500 hover:text-white transition-colors px-3 py-2">
            <ChevronLeft size={14} />
            <span className="text-xs">Student View</span>
          </Link>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-60 min-h-screen">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 backdrop-blur-xl bg-[#0a0b14]/80 border-b border-white/5 px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3 lg:hidden">
            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${roleColor} flex items-center justify-center text-white text-xs font-bold`}>
              {role === 'super_admin' ? '⚡' : '🛡️'}
            </div>
            <span className="text-sm font-bold">{roleLabel}</span>
          </div>
          <div className="hidden lg:block text-sm text-slate-500">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</div>
          <div className="flex items-center gap-3">
            <button className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-slate-400 hover:text-white transition-colors relative">
              <Bell size={16} />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-rose-500" />
            </button>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center text-sm">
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
