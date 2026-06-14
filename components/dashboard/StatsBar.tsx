'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Coins, Flame, Trophy, TrendingUp, CheckCircle } from 'lucide-react';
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
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(Math.floor(startValue + (value - startValue) * eased));
      if (progress < 1) animationFrameId = requestAnimationFrame(step);
    };

    animationFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animationFrameId);
  }, [value]);

  return <>{display.toLocaleString()}</>;
}

export default function StatsBar() {
  const { profile } = useUser();

  const stats = [
    {
      icon: Star,
      label: 'Total XP',
      value: profile?.xp ?? 0,
      accent: 'var(--color-primary)',
      accentBg: 'var(--color-primary-subtle)',
      change: '+120 today',
      positive: true,
    },
    {
      icon: Coins,
      label: 'Coins',
      value: profile?.coins ?? 0,
      accent: '#22C55E',
      accentBg: 'rgba(34,197,94,0.08)',
      change: '+50 earned',
      positive: true,
    },
    {
      icon: Flame,
      label: 'Day Streak',
      value: profile?.streak ?? 0,
      accent: '#F59E0B',
      accentBg: 'rgba(245,158,11,0.08)',
      suffix: 'd',
      change: 'Keep going!',
      positive: true,
    },
    {
      icon: Trophy,
      label: 'Level',
      value: profile?.level ?? 1,
      accent: '#8B5CF6',
      accentBg: 'rgba(139,92,246,0.08)',
      change: 'Bronze league',
      positive: true,
    },
  ];

  return (
    <div className="col-span-full grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 + i * 0.05, duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden"
            style={{
              background: 'var(--color-surface)',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-2)',
              padding: '20px',
            }}
          >
            {/* Icon */}
            <div
              className="w-10 h-10 flex items-center justify-center mb-4"
              style={{
                background: stat.accentBg,
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <Icon size={18} style={{ color: stat.accent }} />
            </div>

            {/* Value */}
            <div className="text-2xl font-bold mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <AnimatedNumber value={stat.value} />
              {stat.suffix && <span className="text-lg ml-0.5">{stat.suffix}</span>}
            </div>

            {/* Label */}
            <p className="text-xs font-medium mb-3" style={{ color: 'var(--color-text-muted)' }}>{stat.label}</p>

            {/* Change indicator */}
            <div className="flex items-center gap-1">
              <TrendingUp size={11} style={{ color: 'var(--color-success)' }} />
              <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>{stat.change}</span>
            </div>

            {/* Accent corner */}
            <div
              className="absolute top-0 right-0 w-16 h-16 opacity-5 rounded-full"
              style={{ background: stat.accent, transform: 'translate(30%, -30%)' }}
            />
          </motion.div>
        );
      })}
    </div>
  );
}
