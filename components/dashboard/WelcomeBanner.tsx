'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Target, Sparkles, Trophy, Star, TrendingUp } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';
import { LEVEL_THRESHOLDS, LEVEL_TITLES } from '@/lib/constants';

export default function WelcomeBanner() {
  const { profile } = useUser();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const dailyGoal = profile?.daily_goal ?? 30;
  const minutesSpent = profile?.daily_minutes_spent ?? 0;
  const goalProgress = Math.min(Math.round((minutesSpent / dailyGoal) * 100), 100);
  const firstName = profile?.full_name?.split(' ')[0] ?? 'there';

  const xp = profile?.xp ?? 0;
  const level = profile?.level ?? 1;
  const currentThreshold = LEVEL_THRESHOLDS[Math.min(level - 1, LEVEL_THRESHOLDS.length - 1)] ?? 0;
  const nextThreshold = LEVEL_THRESHOLDS[Math.min(level, LEVEL_THRESHOLDS.length - 1)] ?? 100;
  const xpInLevel = xp - currentThreshold;
  const xpNeeded = nextThreshold - currentThreshold;
  const levelProgress = Math.min(Math.round((xpInLevel / xpNeeded) * 100), 100);
  const levelTitle = LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)] ?? 'Novice';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="col-span-full relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, var(--color-primary) 0%, #8B5CF6 50%, #A78BFA 100%)',
        borderRadius: 'var(--radius-2xl)',
        padding: '32px',
        minHeight: '220px',
        boxShadow: 'var(--shadow-primary-lg)',
      }}
    >
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-16 -right-16 w-64 h-64 opacity-10 rounded-full"
          style={{ background: 'white' }}
        />
        <div
          className="absolute -bottom-8 -left-8 w-40 h-40 opacity-10 rounded-full"
          style={{ background: 'white' }}
        />
        <div className="absolute inset-0 bg-dots-pattern opacity-20" />
      </div>

      <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        {/* Left: Greeting */}
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <div
              className="w-12 h-12 flex items-center justify-center text-lg font-bold text-white flex-shrink-0"
              style={{
                background: 'rgba(255,255,255,0.2)',
                borderRadius: 'var(--radius-md)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(255,255,255,0.3)',
              }}
            >
              {firstName[0]?.toUpperCase() ?? '?'}
            </div>
            <div>
              <p className="text-sm text-white/70 font-medium">{greeting},</p>
              <h2 className="text-2xl md:text-3xl font-bold text-white" style={{ letterSpacing: '-0.03em', lineHeight: 1.1 }}>
                {firstName}! 👋
              </h2>
            </div>
          </div>

          <p className="text-white/70 text-sm mt-2 max-w-md">
            {profile?.streak
              ? <>You&apos;re on a <span className="font-semibold text-white">{profile.streak}-day streak</span>! Keep going to unlock your next reward.</>
              : "Welcome back! Your next achievement is just a practice session away."}
          </p>

          {/* Stat Pills */}
          <div className="flex flex-wrap items-center gap-2 mt-5">
            {[
              { icon: Flame, value: `${profile?.streak ?? 0} days`, label: 'Streak', bg: 'rgba(245,158,11,0.2)', border: 'rgba(245,158,11,0.3)' },
              { icon: Star, value: `Lvl ${level}`, label: levelTitle, bg: 'rgba(255,255,255,0.15)', border: 'rgba(255,255,255,0.25)' },
              { icon: Trophy, value: 'Bronze', label: 'League', bg: 'rgba(255,255,255,0.15)', border: 'rgba(255,255,255,0.25)' },
            ].map((stat, i) => (
              <div
                key={i}
                className="flex items-center gap-2 px-3 py-2"
                style={{
                  background: stat.bg,
                  border: `1px solid ${stat.border}`,
                  borderRadius: 'var(--radius-full)',
                  backdropFilter: 'blur(8px)',
                }}
              >
                <stat.icon size={13} className="text-white" />
                <span className="text-sm font-semibold text-white">{stat.value}</span>
                <span className="text-xs text-white/60">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Daily Goal Ring */}
        <div
          className="flex-shrink-0 flex flex-col items-center gap-4 p-5"
          style={{
            background: 'rgba(255,255,255,0.12)',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid rgba(255,255,255,0.2)',
            backdropFilter: 'blur(12px)',
            minWidth: '180px',
          }}
        >
          {/* Circular Progress */}
          <div className="relative w-24 h-24">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="10" />
              <motion.circle
                cx="50" cy="50" r="40" fill="none"
                stroke="white" strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray="251.3"
                initial={{ strokeDashoffset: 251.3 }}
                animate={{ strokeDashoffset: 251.3 * (1 - goalProgress / 100) }}
                transition={{ duration: 1.5, ease: 'easeOut', delay: 0.3 }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-white">{goalProgress}%</span>
              <span className="text-xs text-white/60">daily</span>
            </div>
          </div>

          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1">
              <Target size={13} className="text-white/70" />
              <span className="text-xs font-semibold text-white">Daily Goal</span>
            </div>
            <p className="text-xs text-white/60">{minutesSpent} / {dailyGoal} mins</p>
          </div>

          {/* XP bar */}
          <div className="w-full">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs text-white/60">XP</span>
              <span className="text-xs font-semibold text-white">{levelProgress}%</span>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.2)' }}>
              <motion.div
                className="h-full rounded-full"
                style={{ background: 'white' }}
                initial={{ width: 0 }}
                animate={{ width: `${levelProgress}%` }}
                transition={{ duration: 1.2, ease: 'easeOut', delay: 0.5 }}
              />
            </div>
            <p className="text-xs text-white/50 mt-1">{xp.toLocaleString()} total XP</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
