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
    <aside className="hidden md:flex flex-col w-64 h-screen bg-black border-r-4 border-black fixed left-0 top-0 z-40 text-white shadow-[8px_0px_0px_var(--primary)]">
      {/* Logo */}
      <div className="p-8 pb-6 border-b-4 border-[var(--primary)]">
        <Link href="/dashboard" className="flex items-center gap-4 group">
          <div className="w-12 h-12 bg-[var(--primary)] flex items-center justify-center text-black font-black text-xl border-4 border-black shadow-[4px_4px_0px_#fff] group-hover:shadow-none group-hover:translate-x-[2px] group-hover:translate-y-[2px] transition-all rotate-[-3deg]">P</div>
          <div>
            <h1 className="text-xl font-black uppercase tracking-widest text-[var(--primary)]">PrepQuest</h1>
            <p className="text-[10px] text-white/40 font-mono font-black uppercase tracking-[0.2em]">Tier: Alpha</p>
          </div>
        </Link>
      </div>

      {/* User Mini Card */}
      <div className="mx-4 my-6 p-4 bg-white border-4 border-black shadow-[6px_6px_0px_var(--primary)] text-black rotate-[1deg]">
        <div className="flex items-center gap-3 mb-4 border-b-4 border-black pb-3">
          <div className="w-10 h-10 bg-black flex items-center justify-center text-sm font-black text-[var(--primary)] border-2 border-black shadow-[2px_2px_0px_#888]">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-black uppercase tracking-tighter truncate">{profile?.full_name ?? 'Student'}</p>
            <p className="text-[10px] font-black font-mono text-black/40 uppercase tracking-widest">LVL {profile?.level ?? 1}</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1">
          {[
            { icon: Flame, value: profile?.streak ?? 0, label: 'STRK', color: 'text-[#ff6b6b]' },
            { icon: Star, value: profile?.xp ?? 0, label: 'XP', color: 'text-[#b68cf2]' },
            { icon: Coins, value: profile?.coins ?? 0, label: 'GOLD', color: 'text-[#ffda4d]' }
          ].map((stat, i) => (
            <div key={i} className="flex flex-col items-center p-1 border-2 border-black bg-black/5">
              <stat.icon size={12} strokeWidth={4} className={stat.color} />
              <span className="text-[10px] font-black font-mono">{stat.value}</span>
              <span className="text-[7px] font-black text-black/40 uppercase">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 space-y-8 overflow-y-auto py-6 scrollbar-hide">
        {navSections.map((section) => (
          <div key={section.label} className="space-y-2">
            <h3 className="px-3 text-[9px] font-black text-[var(--primary)] uppercase tracking-[0.3em] font-mono border-l-4 border-[var(--primary)] ml-1">
              {section.label}
            </h3>
            <div className="space-y-1.5">
              {section.items.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-4 px-4 py-3 transition-all relative group border-4',
                      isActive 
                        ? 'text-black bg-[var(--primary)] border-black shadow-[4px_4px_0px_#fff] translate-x-[2px] translate-y-[2px]' 
                        : 'text-white/60 border-transparent hover:text-white hover:bg-white/5'
                    )}
                  >
                    <Icon size={18} strokeWidth={isActive ? 4 : 2} />
                    <span className="text-xs font-black uppercase tracking-widest">{item.label}</span>
                    {item.badge && (
                      <span className={cn('ml-auto text-[8px] font-black px-2 py-0.5 border-2 border-black uppercase tracking-tighter', isActive ? 'bg-white text-black' : 'bg-[var(--primary)] text-black')}>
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

      {/* Bottom Section */}
      <div className="p-6 border-t-4 border-black mt-auto bg-[var(--primary)] text-black">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-black flex items-center justify-center border-2 border-black">
            <Trophy size={16} className="text-[var(--primary)]" strokeWidth={4} />
          </div>
          <div className="flex-1">
            <div className="flex justify-between text-[9px] font-black font-mono uppercase tracking-widest mb-1">
              <span>RANK: BRONZE</span>
              <span>{((profile?.xp ?? 0) % 1000) / 10}%</span>
            </div>
            <div className="h-2 bg-black/20 border border-black">
              <div className="h-full bg-black" style={{ width: '45%' }} />
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
