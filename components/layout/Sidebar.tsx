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
    <aside className="hidden md:flex flex-col w-64 h-screen bg-[#111227]/80 backdrop-blur-xl border-r border-purple-500/10 fixed left-0 top-0 z-40">
      {/* Logo */}
      <div className="p-6 pb-4">
        <Link href="/dashboard" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center text-white font-bold text-lg">P</div>
          <div>
            <h1 className="text-lg font-bold gradient-text">PrepQuest</h1>
            <p className="text-[10px] text-slate-500 -mt-0.5">Level Up Your Game</p>
          </div>
        </Link>
      </div>

      {/* User Mini Card */}
      <div className="mx-4 mb-4 p-3 rounded-xl bg-purple-500/5 border border-purple-500/10">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center text-xs font-bold text-white">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold truncate">{profile?.full_name ?? 'Student'}</p>
            <p className="text-[10px] text-slate-500">Level {profile?.level ?? 1}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-0.5 text-amber-400">
              <Flame size={11} />
              <span className="text-xs font-bold">{profile?.streak ?? 0}</span>
            </div>
            <span className="text-[9px] text-slate-500">Streak</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-0.5 text-purple-400">
              <Star size={11} />
              <span className="text-xs font-bold">{profile?.xp ?? 0}</span>
            </div>
            <span className="text-[9px] text-slate-500">XP</span>
          </div>
          <div className="flex flex-col items-center">
            <div className="flex items-center gap-0.5 text-yellow-400">
              <Coins size={11} />
              <span className="text-xs font-bold">{profile?.coins ?? 0}</span>
            </div>
            <span className="text-[9px] text-slate-500">Coins</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-6 overflow-y-auto py-4 scrollbar-hide">
        {navSections.map((section) => (
          <div key={section.label} className="space-y-1">
            <h3 className="px-4 text-[10px] font-bold text-slate-600 uppercase tracking-widest mb-2">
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
                    'flex items-center gap-3 px-4 py-2 rounded-xl transition-all duration-300 relative group',
                    isActive ? 'text-white' : 'text-slate-500 hover:text-slate-200 hover:bg-white/5'
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="sidebarIndicator"
                      className="absolute inset-0 bg-gradient-to-r from-purple-500/10 to-cyan-500/5 rounded-xl border border-purple-500/20"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <Icon size={16} className={cn('relative z-10', isActive ? 'text-purple-400' : 'group-hover:text-purple-400')} />
                  <span className="text-xs font-medium relative z-10">{item.label}</span>
                  {item.badge && (
                    <span className="ml-auto relative z-10 bg-gradient-to-r from-purple-500 to-pink-500 text-[7px] font-bold px-1.5 py-0.5 rounded-full text-white">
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
      <div className="p-4 border-t border-purple-500/10">
        <div className="flex items-center gap-2 text-slate-500">
          <Trophy size={14} />
          <span className="text-xs">Lv {profile?.level ?? 1} · {(profile?.xp ?? 0).toLocaleString()} XP total</span>
        </div>
      </div>
    </aside>
  );
}
