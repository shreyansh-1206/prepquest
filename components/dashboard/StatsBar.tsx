'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Coins, Flame, Trophy } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';

function AnimatedNumber({ value, duration = 1.5 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    const start = 0;
    const startTime = Date.now();
    const timer = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / (duration * 1000), 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.floor(start + (value - start) * eased));
      if (progress >= 1) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [value, duration]);
  return <>{display.toLocaleString()}</>;
}

export default function StatsBar() {
  const { profile } = useUser();

  const stats = [
    { icon: Star, label: 'Total XP', value: profile?.xp ?? 0, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/20' },
    { icon: Coins, label: 'Coins', value: profile?.coins ?? 0, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
    { icon: Flame, label: 'Streak', value: profile?.streak ?? 0, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20', suffix: ' days' },
    { icon: Trophy, label: 'Level', value: profile?.level ?? 1, color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
  ];

  return (
    <div className="col-span-full grid grid-cols-2 md:grid-cols-4 gap-3">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05, duration: 0.4 }}
            whileHover={{ scale: 1.03, y: -2 }}
            className={`glass-card p-4 flex items-center gap-3 cursor-default`}
          >
            <div className={`w-10 h-10 rounded-xl ${stat.bg} border ${stat.border} flex items-center justify-center flex-shrink-0`}>
              <Icon size={18} className={stat.color} />
            </div>
            <div>
              <div className={`text-lg font-bold ${stat.color}`}>
                <AnimatedNumber value={stat.value} />
                {stat.suffix || ''}
              </div>
              <div className="text-[10px] text-slate-500">{stat.label}</div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
