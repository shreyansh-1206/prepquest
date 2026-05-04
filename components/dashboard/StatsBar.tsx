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
    { icon: Star, label: 'Total XP', value: profile?.xp ?? 0, color: 'text-black', bg: 'bg-[#b68cf2]', border: 'border-black' },
    { icon: Coins, label: 'Coins', value: profile?.coins ?? 0, color: 'text-black', bg: 'bg-[#ffda4d]', border: 'border-black' },
    { icon: Flame, label: 'Streak', value: profile?.streak ?? 0, color: 'text-black', bg: 'bg-[#ff6b6b]', border: 'border-black', suffix: ' days' },
    { icon: Trophy, label: 'Level', value: profile?.level ?? 1, color: 'text-black', bg: 'bg-[#d1ff4d]', border: 'border-black' },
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
            className={`bg-white border-2 border-black p-4 flex items-center gap-3 cursor-default shadow-[4px_4px_0px_#111111]`}
          >
            <div className={`w-12 h-12 rounded-none ${stat.bg} border-2 ${stat.border} flex items-center justify-center flex-shrink-0 shadow-[2px_2px_0px_#111111]`}>
              <Icon size={20} className={stat.color} strokeWidth={3} />
            </div>
            <div>
              <div className={`text-xl font-bold font-display ${stat.color}`}>
                <AnimatedNumber value={stat.value} />
                {stat.suffix || ''}
              </div>
              <div className="text-[10px] text-black/60 uppercase font-bold font-mono tracking-wider">{stat.label}</div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
