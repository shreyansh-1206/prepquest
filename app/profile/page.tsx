'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useUser } from '@/lib/context/UserContext';
import { Star, Coins, Flame, Trophy, Calendar, Target, BookOpen, Zap, Settings, LogOut, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/cn';
import { achievements } from '@/lib/mock-data/dashboard';
import { LEVEL_TITLES, LEVEL_THRESHOLDS } from '@/lib/constants';
import Link from 'next/link';

export default function ProfilePage() {
  const { profile, signOut } = useUser();

  const level = profile?.level ?? 1;
  const xp = profile?.xp ?? 0;
  const nextThreshold = LEVEL_THRESHOLDS[level] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
  const currentThreshold = LEVEL_THRESHOLDS[level - 1] || 0;
  const progress = nextThreshold > currentThreshold
    ? Math.round(((xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100)
    : 100;

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  const stats = [
    { icon: Star, label: 'Total XP', value: xp.toLocaleString(), color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { icon: Coins, label: 'Coins', value: (profile?.coins ?? 0).toLocaleString(), color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { icon: Flame, label: 'Current Streak', value: `${profile?.streak ?? 0} days`, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { icon: Trophy, label: 'Best Streak', value: `${profile?.longest_streak ?? 0} days`, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { icon: Zap, label: 'Level', value: `Level ${level}`, color: 'text-rose-400', bg: 'bg-rose-500/10' },
    { icon: Target, label: 'Daily Goal', value: `${profile?.daily_goal ?? 30} min`, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  ];

  const earnedAchievements = achievements.filter(a => a.earned);

  return (
    <div className="max-w-3xl mx-auto">
      {/* Profile Header */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 md:p-8 mb-6 text-center">
        <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 3, repeat: Infinity }}
          className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center text-2xl font-bold text-white mx-auto mb-4 shadow-lg shadow-purple-500/20">
          {initials}
        </motion.div>
        <h1 className="text-xl font-bold">{profile?.full_name ?? 'Student'}</h1>
        <p className="text-sm text-slate-400 mb-3">{profile?.email ?? ''}</p>
        <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 rounded-full px-4 py-1.5 mb-4">
          <span className="text-sm font-bold text-purple-400">Level {level}</span>
          <span className="text-xs text-slate-500">·</span>
          <span className="text-xs text-slate-400">{LEVEL_TITLES[level - 1] || 'Novice'}</span>
        </div>
        <div className="max-w-xs mx-auto">
          <div className="flex justify-between text-[10px] text-slate-500 mb-1">
            <span>{xp.toLocaleString()} XP</span>
            <span>{nextThreshold.toLocaleString()} XP</span>
          </div>
          <div className="h-2 bg-white/5 rounded-full overflow-hidden">
            <motion.div className="h-full rounded-full progress-gradient" initial={{ width: 0 }} animate={{ width: `${Math.min(progress, 100)}%` }}
              transition={{ duration: 1, ease: 'easeOut' }} />
          </div>
        </div>
        <div className="flex items-center justify-center gap-1 mt-2 text-[10px] text-slate-500">
          <Calendar size={10} />
          <span>Joined {profile?.created_at ? new Date(profile.created_at).toLocaleDateString('en', { month: 'long', year: 'numeric' }) : '—'}</span>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <h2 className="text-sm font-semibold mb-3">Your Stats</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.04 }}
                className="glass-card p-4 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg ${stat.bg} flex items-center justify-center`}><Icon size={16} className={stat.color} /></div>
                <div>
                  <div className={`text-sm font-bold ${stat.color}`}>{stat.value}</div>
                  <div className="text-[9px] text-slate-500">{stat.label}</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Achievements */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h2 className="text-sm font-semibold mb-3">Achievements ({earnedAchievements.length}/{achievements.length})</h2>
        <div className="glass-card p-5 mb-6">
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
            {achievements.map(a => (
              <div key={a.id} className={cn('flex flex-col items-center gap-1 p-2', !a.earned && 'opacity-30')} title={a.title}>
                <span className="text-2xl">{a.earned ? a.icon : '🔒'}</span>
                <span className="text-[8px] text-slate-400 text-center truncate w-full">{a.title}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Join Class + Settings */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h2 className="text-sm font-semibold mb-3">Account</h2>
        <div className="glass-card overflow-hidden">
          {[
            { icon: Target, label: 'Daily Goal', value: `${profile?.daily_goal ?? 30} min`, href: '/onboarding' },
            { icon: BookOpen, label: 'Join a Class', value: 'Enter invite code', href: '/join-class' },
            { icon: Settings, label: 'Edit Preferences', value: '', href: '/onboarding' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.label} href={item.href} className="flex items-center gap-3 px-5 py-4 border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors">
                <Icon size={16} className="text-slate-400" />
                <span className="flex-1 text-sm">{item.label}</span>
                {item.value && <span className="text-xs text-slate-500">{item.value}</span>}
                <ChevronRight size={14} className="text-slate-600" />
              </Link>
            );
          })}
          <button onClick={() => signOut()} className="w-full flex items-center gap-3 px-5 py-4 hover:bg-rose-500/5 transition-colors text-rose-400">
            <LogOut size={16} />
            <span className="text-sm">Log Out</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
