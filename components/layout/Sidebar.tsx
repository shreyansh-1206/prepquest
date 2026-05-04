'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, BookOpen, Zap, ShoppingBag, User, Trophy,
  Flame, Coins, Star, Swords, Users, Bot, Map,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useUser } from '@/lib/context/UserContext';

const navSections = [
  {
    label: 'Main',
    items: [
      { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
      { label: 'Journey', href: '/journey', icon: Map },
      { label: 'Skill Tree', href: '/skill-tree', icon: Trophy },
    ]
  },
  {
    label: 'Prep Arena',
    items: [
      { label: 'Practice', href: '/practice', icon: BookOpen },
      { label: 'Quiz Arena', href: '/quiz', icon: Zap, badge: 'LIVE' },
      { label: 'Battles', href: '/battles', icon: Swords, badge: 'BETA' },
    ]
  },
  {
    label: 'Community & AI',
    items: [
      { label: 'AI Coach', href: '/ai-coach', icon: Bot },
      { label: 'Community', href: '/community', icon: Users },
    ]
  },
  {
    label: 'Personal',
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

  return (
    <aside className="hidden md:flex flex-col w-64 h-screen bg-[var(--sidebar)] border-r-2 border-[var(--text-primary)] fixed left-0 top-0 z-40 text-white">
      {/* Logo */}
      <div className="p-6 pb-4">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-none bg-[var(--primary)] flex items-center justify-center text-[var(--sidebar)] font-bold text-lg border-2 border-[var(--sidebar)] shadow-[2px_2px_0px_#ffffff]">P</div>
          <div>
            <h1 className="text-lg font-bold text-[var(--primary)]">PrepQuest</h1>
            <p className="text-[10px] text-white font-mono font-bold">Level Up</p>
          </div>
        </Link>
      </div>

      {/* User Mini Card */}
      <div className="mx-4 mb-4 p-3 rounded-none bg-white border-2 border-[var(--text-primary)] shadow-[4px_4px_0px_#d1ff4d] text-black">
        <div className="flex items-center gap-2 mb-2 border-b-2 border-black pb-2">
          <div className="w-8 h-8 rounded-none bg-black flex items-center justify-center text-xs font-bold text-[var(--primary)]">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold truncate">{profile?.full_name ?? 'Student'}</p>
            <p className="text-[10px] font-mono font-bold text-black/60">Level {profile?.level ?? 1}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center mt-2">
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-0.5 text-black">
              <Flame size={12} strokeWidth={3} />
              <span className="text-xs font-bold">{profile?.streak ?? 0}</span>
            </div>
            <span className="text-[9px] font-bold text-black/60 uppercase">Streak</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-0.5 text-black">
              <Star size={12} strokeWidth={3} />
              <span className="text-xs font-bold">{profile?.xp ?? 0}</span>
            </div>
            <span className="text-[9px] font-bold text-black/60 uppercase">XP</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-0.5 text-black">
              <Coins size={12} strokeWidth={3} />
              <span className="text-xs font-bold">{profile?.coins ?? 0}</span>
            </div>
            <span className="text-[9px] font-bold text-black/60 uppercase">Coins</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-6 overflow-y-auto py-4 scrollbar-hide">
        {navSections.map((section) => (
          <div key={section.label} className="space-y-1">
            <h3 className="px-4 text-[10px] font-bold text-white/90 uppercase tracking-[0.2em] mb-2 font-mono border-l-2 border-[var(--primary)] ml-1">
              {section.label}
            </h3>
            {section.items.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-4 py-2.5 transition-all duration-300 relative group border-l-4 border-transparent',
                    isActive ? 'text-black bg-[var(--primary)] font-bold border-black' : 'text-white hover:text-[var(--primary)] hover:bg-white/5'
                  )}
                >
                  <Icon size={16} strokeWidth={isActive ? 3 : 2} className="relative z-10" />
                  <span className="text-xs relative z-10">{item.label}</span>
                  {item.badge && (
                    <span className={cn('ml-auto relative z-10 text-[7px] font-bold px-1.5 py-0.5 rounded-none border-2 border-black', isActive ? 'bg-white text-black' : 'bg-[var(--primary)] text-black')}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className="p-4 border-t-2 border-white/20 mt-auto bg-white/5">
        <div className="flex items-center gap-2 text-white/90">
          <Trophy size={14} className="text-[var(--primary)]" strokeWidth={3} />
          <span className="text-xs font-mono font-bold uppercase tracking-tight">Lv {profile?.level ?? 1} · {(profile?.xp ?? 0).toLocaleString()} XP</span>
        </div>
      </div>
    </aside>
  );
}
