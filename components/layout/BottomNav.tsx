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
      <div className="bg-[#111227]/95 backdrop-blur-xl border-t border-purple-500/10">
        <div className="flex items-center justify-around px-2 py-1">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'flex flex-col items-center gap-0.5 py-2 px-3 rounded-xl transition-all duration-300 relative min-w-[60px]',
                  isActive
                    ? 'text-purple-400'
                    : 'text-slate-500 hover:text-slate-300'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="bottomNavIndicator"
                    className="absolute inset-0 bg-purple-500/10 rounded-xl"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon size={20} className="relative z-10" />
                <span className="text-[10px] font-medium relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </div>
      {/* Safe area padding for iPhone notch */}
      <div className="bg-[#111227]/95 h-[env(safe-area-inset-bottom)]" />
    </nav>
  );
}
