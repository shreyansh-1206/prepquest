'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  Zap,
  ShoppingBag,
  User,
} from 'lucide-react';
import { cn } from '@/lib/cn';

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Practice', href: '/practice', icon: BookOpen },
  { label: 'Quiz', href: '/quiz', icon: Zap },
  { label: 'Store', href: '/store', icon: ShoppingBag },
  { label: 'Profile', href: '/profile', icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <div className="bg-white border-t-4 border-black">
        <div className="flex items-center justify-around px-2 py-1">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex flex-col items-center gap-0.5 py-2 px-3 transition-all duration-200 relative min-w-[60px] border-2 border-transparent',
                  isActive
                    ? 'bg-[var(--primary)] border-black shadow-[2px_2px_0px_#111111] text-black'
                    : 'text-black/40 hover:text-black'
                )}
              >
                <Icon size={20} strokeWidth={isActive ? 3 : 2} className="relative z-10" />
                <span className={`text-[10px] font-bold relative z-10 uppercase tracking-wider ${isActive ? 'text-black' : 'text-black/40'}`}>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
      {/* Safe area padding for iPhone notch */}
      <div className="bg-white h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
