'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  Zap,
  ShoppingBag,
  User,
} from 'lucide-react';
import { cn } from '@/lib/cn';

const navItems = [
  { label: 'DASHBOARD', href: '/dashboard', icon: LayoutDashboard },
  { label: 'PRACTICE', href: '/practice', icon: BookOpen },
  { label: 'QUIZ', href: '/quiz', icon: Zap },
  { label: 'STORE', href: '/store', icon: ShoppingBag },
  { label: 'PROFILE', href: '/profile', icon: User },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden">
      <div className="bg-white border-t-4 border-black">
        <div className="flex items-center justify-around p-2 gap-1">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex flex-col items-center gap-1 py-2 px-1 flex-1 transition-all relative border-2 border-transparent',
                  isActive
                    ? 'bg-[var(--primary)] border-2 border-black shadow-[3px_3px_0px_#000] translate-x-[1px] translate-y-[1px]'
                    : 'text-black/40 hover:text-black'
                )}
              >
                <Icon size={20} strokeWidth={isActive ? 4 : 2} className="relative z-10" />
                <span className={`text-[8px] font-black relative z-10 uppercase tracking-widest font-mono ${isActive ? 'text-black' : 'text-black/40'}`}>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
      <div className="bg-white h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
