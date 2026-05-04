'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Coins, Flame, Trophy } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';

function AnimatedNumber({ value, duration = 1.5 }: { value: number; duration?: number }) {
  const [display, setDisplay] = useState(0);
  
  useEffect(() => {
    let startTimestamp: number | null = null;
    let animationFrameId: number;
    const startValue = display;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / (duration * 1000), 1);
      
      // Quartic ease-out for a very premium feel
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = Math.floor(startValue + (value - startValue) * eased);
      
      setDisplay(current);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(step);
      }
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [value, duration]);
  
  return <>{display.toLocaleString()}</>;
}

export default function StatsBar() {
  const { profile } = useUser();

  const stats = [
    { icon: Star, label: 'TOTAL XP', value: profile?.xp ?? 0, bg: 'bg-[#b68cf2]' },
    { icon: Coins, label: 'COINS', value: profile?.coins ?? 0, bg: 'bg-[#ffda4d]' },
    { icon: Flame, label: 'STREAK', value: profile?.streak ?? 0, bg: 'bg-[#ff6b6b]', suffix: ' DAYS' },
    { icon: Trophy, label: 'LEVEL', value: profile?.level ?? 1, bg: 'bg-[#d1ff4d]' },
  ];

  return (
    <div className="col-span-full grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.05, duration: 0.4 }}
            className="bg-white border-4 border-black p-5 flex items-center gap-5 cursor-default shadow-[8px_8px_0px_#111111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[6px_6px_0px_#111111] transition-all"
          >
            <div className={`w-14 h-14 border-4 border-black ${stat.bg} flex items-center justify-center flex-shrink-0 shadow-[4px_4px_0px_#000] rotate-[-2deg]`}>
              <Icon size={24} strokeWidth={4} className="text-black" />
            </div>
            <div>
              <div className="text-2xl font-black font-display text-black uppercase tracking-tighter leading-none">
                <AnimatedNumber value={stat.value} />
                {stat.suffix || ''}
              </div>
              <div className="text-[10px] font-black font-mono text-black/40 uppercase tracking-widest mt-1">{stat.label}</div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
