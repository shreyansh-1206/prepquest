'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useUser } from '@/lib/context/UserContext';
import { Star, Coins, Flame, Trophy, Calendar, Target, BookOpen, Zap, Settings, LogOut, ChevronRight } from 'lucide-react';
import { achievements } from '@/lib/mock-data/dashboard';
import { LEVEL_TITLES, LEVEL_THRESHOLDS } from '@/lib/constants';
import Link from 'next/link';

export default function ProfilePage() {
  const { profile, signOut } = useUser();
  const level = profile?.level ?? 1;
  const xp = profile?.xp ?? 0;
  const nextThreshold = LEVEL_THRESHOLDS[level] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
  const currentThreshold = LEVEL_THRESHOLDS[level - 1] || 0;
  const progress = nextThreshold > currentThreshold ? Math.round(((xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100) : 100;
  const initials = profile?.full_name ? profile.full_name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) : '?';
  const earnedAchievements = achievements.filter((a: any) => a.earned);

  const stats = [
    { icon: Star,   label: 'Total XP',      value: xp.toLocaleString(),               color: 'var(--color-primary)' },
    { icon: Coins,  label: 'Coins',          value: (profile?.coins ?? 0).toLocaleString(), color: '#B45309' },
    { icon: Flame,  label: 'Day Streak',     value: `${profile?.streak ?? 0} days`,    color: '#EF4444' },
    { icon: Trophy, label: 'Best Streak',    value: `${profile?.longest_streak ?? 0} days`, color: '#F59E0B' },
    { icon: Zap,    label: 'Level',          value: `Level ${level}`,                  color: '#8B5CF6' },
    { icon: Target, label: 'Daily Goal',     value: `${profile?.daily_goal ?? 30} min`, color: '#22C55E' },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Profile Header */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden p-8 text-center"
        style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-2xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-3)' }}>
        {/* Gradient bg decoration */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at top, rgba(109,93,252,0.06) 0%, transparent 60%)' }} />
        
        {/* Avatar */}
        <div className="w-20 h-20 flex items-center justify-center text-2xl font-bold text-white mx-auto mb-4"
          style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-full)', boxShadow: 'var(--shadow-primary)' }}>
          {initials}
        </div>

        <h1 className="text-xl font-bold mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>
          {profile?.full_name || 'Anonymous'}
        </h1>
        <p className="text-xs mb-4" style={{ color: 'var(--color-text-muted)' }}>{profile?.email}</p>

        {/* Level badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 mb-5"
          style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-full)', border: '1px solid rgba(109,93,252,0.2)' }}>
          <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--color-primary)' }} />
          <span className="text-xs font-semibold" style={{ color: 'var(--color-primary)' }}>
            {LEVEL_TITLES[level - 1] || 'Novice'} · Level {level}
          </span>
        </div>

        {/* XP Progress */}
        <div className="max-w-sm mx-auto">
          <div className="flex justify-between text-xs mb-2" style={{ color: 'var(--color-text-muted)' }}>
            <span>{xp.toLocaleString()} XP</span>
            <span>Goal: {nextThreshold.toLocaleString()} XP</span>
          </div>
          <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-secondary)' }}>
            <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))' }}
              initial={{ width: 0 }} animate={{ width: `${Math.min(progress, 100)}%` }} transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }} />
          </div>
        </div>

        {/* Joined date */}
        <p className="flex items-center justify-center gap-1.5 text-xs mt-4" style={{ color: 'var(--color-text-muted)' }}>
          <Calendar size={12} />
          Joined {profile?.created_at ? new Date(profile.created_at).toLocaleDateString('en', { month: 'long', year: 'numeric' }) : '—'}
        </p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <h2 className="text-base font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
          <Target size={16} style={{ color: 'var(--color-primary)' }} /> Performance
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div key={stat.label} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 + i * 0.04 }}
                className="p-4" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-1)' }}>
                <Icon size={18} style={{ color: stat.color, marginBottom: '8px' }} />
                <div className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>{stat.value}</div>
                <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{stat.label}</div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Achievements */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
            <Trophy size={16} style={{ color: '#F59E0B' }} /> Achievements
          </h2>
          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{earnedAchievements.length}/{achievements.length} collected</span>
        </div>
        <div className="p-5" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-1)' }}>
          <div className="grid grid-cols-5 sm:grid-cols-8 gap-3">
            {achievements.map((a: any) => (
              <div key={a.id} title={a.title} className="aspect-square flex items-center justify-center text-2xl transition-all duration-150 cursor-help"
                style={{ background: a.earned ? 'var(--color-primary-subtle)' : 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: `1px solid ${a.earned ? 'rgba(109,93,252,0.2)' : 'var(--color-border)'}`, opacity: a.earned ? 1 : 0.35, filter: a.earned ? 'none' : 'grayscale(1)' }}>
                {a.earned ? a.icon : '🔒'}
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Account Settings */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h2 className="text-base font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
          <Settings size={16} style={{ color: 'var(--color-text-muted)' }} /> Account
        </h2>
        <div className="overflow-hidden" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-1)' }}>
          {[
            { icon: Target,   label: 'Daily Goal',       value: `${profile?.daily_goal ?? 30} min/day`, href: '/onboarding?reconfigure=true&step=3' },
            { icon: BookOpen, label: 'Join a Class',      value: 'Enter code',                           href: '/join-class' },
            { icon: Settings, label: 'Reconfigure Setup', value: 'Update preferences',                   href: '/onboarding?reconfigure=true' },
          ].map((item, i) => {
            const Icon = item.icon;
            return (
              <Link key={item.label} href={item.href}>
                <div className="flex items-center gap-4 px-5 py-4 transition-colors duration-150 group"
                  style={{ borderBottom: '1px solid var(--color-border)' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <div className="w-8 h-8 flex items-center justify-center flex-shrink-0" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-sm)' }}>
                    <Icon size={14} style={{ color: 'var(--color-text-secondary)' }} />
                  </div>
                  <span className="flex-1 text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{item.label}</span>
                  <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{item.value}</span>
                  <ChevronRight size={14} style={{ color: 'var(--color-text-muted)' }} className="transition-transform duration-150 group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
          <button onClick={() => signOut()} className="w-full flex items-center gap-4 px-5 py-4 transition-colors duration-150 group"
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.05)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
            <div className="w-8 h-8 flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-sm)' }}>
              <LogOut size={14} style={{ color: 'var(--color-danger)' }} />
            </div>
            <span className="text-sm font-medium" style={{ color: 'var(--color-danger)' }}>Sign out</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
