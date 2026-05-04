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
    { icon: Star, label: 'Total XP', value: xp.toLocaleString(), bg: 'bg-[#b68cf2]' },
    { icon: Coins, label: 'Coins', value: (profile?.coins ?? 0).toLocaleString(), bg: 'bg-[#ffda4d]' },
    { icon: Flame, label: 'Current Streak', value: `${profile?.streak ?? 0} days`, bg: 'bg-[#ff8c42]' },
    { icon: Trophy, label: 'Best Streak', value: `${profile?.longest_streak ?? 0} days`, bg: 'bg-[#4ef0d3]' },
    { icon: Zap, label: 'Level', value: `Level ${level}`, bg: 'bg-[#ff6b6b]' },
    { icon: Target, label: 'Daily Goal', value: `${profile?.daily_goal ?? 30} min`, bg: 'bg-[#d1ff4d]' },
  ];

  const earnedAchievements = achievements.filter(a => a.earned);

  return (
    <div className="max-w-3xl mx-auto">
      {/* Profile Header */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="bg-white border-4 border-black p-6 md:p-8 mb-6 shadow-[8px_8px_0px_#111111] text-center">
        <motion.div animate={{ scale: [1, 1.04, 1] }} transition={{ duration: 3, repeat: Infinity }}
          className="w-24 h-24 rounded-none bg-black border-4 border-black flex items-center justify-center text-3xl font-display font-bold text-[var(--primary)] mx-auto mb-4 shadow-[4px_4px_0px_var(--primary)]">
          {initials}
        </motion.div>
        <h1 className="text-3xl font-display font-bold text-black">{profile?.full_name ?? 'Student'}</h1>
        <p className="text-sm font-bold font-mono text-black/60 mb-4">{profile?.email ?? ''}</p>
        <div className="inline-flex items-center gap-2 bg-[var(--primary)] border-2 border-black shadow-[2px_2px_0px_#111111] rounded-none px-4 py-1.5 mb-6">
          <span className="text-sm font-bold text-black uppercase tracking-wider">Level {level}</span>
          <span className="text-xs text-black/60">·</span>
          <span className="text-xs font-bold font-mono text-black">{LEVEL_TITLES[level - 1] || 'Novice'}</span>
        </div>
        <div className="max-w-xs mx-auto">
          <div className="flex justify-between text-[10px] font-bold font-mono text-black/60 mb-2">
            <span>{xp.toLocaleString()} XP</span>
            <span>{nextThreshold.toLocaleString()} XP</span>
          </div>
          <div className="h-4 border-2 border-black bg-black/5 rounded-none overflow-hidden">
            <motion.div className="h-full border-r-2 border-black bg-[var(--primary)]" initial={{ width: 0 }} animate={{ width: `${Math.min(progress, 100)}%` }}
              transition={{ duration: 1, ease: 'easeOut' }} />
          </div>
        </div>
        <div className="flex items-center justify-center gap-1 mt-3 text-xs font-bold font-mono text-black/40">
          <Calendar size={12} strokeWidth={3} />
          <span>Joined {profile?.created_at ? new Date(profile.created_at).toLocaleDateString('en', { month: 'long', year: 'numeric' }) : '—'}</span>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <h2 className="text-xl font-display font-bold text-black mb-4">Your Stats</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.04 }}
                className={`${stat.bg} border-2 border-black p-4 flex items-center gap-3 shadow-[4px_4px_0px_#111111]`}>
                <div className="w-10 h-10 bg-white border-2 border-black flex items-center justify-center shadow-[2px_2px_0px_#111111]"><Icon size={18} strokeWidth={3} className="text-black" /></div>
                <div>
                  <div className="text-base font-bold font-display text-black">{stat.value}</div>
                  <div className="text-[9px] font-bold font-mono text-black/60 uppercase">{stat.label}</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Achievements */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h2 className="text-xl font-display font-bold text-black mb-4">Achievements <span className="text-sm font-mono font-bold text-black/40">({earnedAchievements.length}/{achievements.length})</span></h2>
        <div className="bg-white border-2 border-black p-5 mb-6 shadow-[4px_4px_0px_#111111]">
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
            {achievements.map(a => (
              <div key={a.id} className={cn('flex flex-col items-center gap-1 p-2 border-2 border-transparent hover:border-black hover:shadow-[2px_2px_0px_#111111] transition-all cursor-default', !a.earned && 'opacity-30')} title={a.title}>
                <span className="text-2xl drop-shadow-[1px_1px_0px_#111111]">{a.earned ? a.icon : '🔒'}</span>
                <span className="text-[8px] font-bold font-mono text-black/60 text-center truncate w-full">{a.title}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Join Class + Settings */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h2 className="text-xl font-display font-bold text-black mb-4">Account</h2>
        <div className="bg-white border-2 border-black shadow-[4px_4px_0px_#111111] overflow-hidden">
          {[
            { icon: Target, label: 'Daily Goal', value: `${profile?.daily_goal ?? 30} min`, href: '/onboarding' },
            { icon: BookOpen, label: 'Join a Class', value: 'Enter invite code', href: '/join-class' },
            { icon: Settings, label: 'Edit Preferences', value: '', href: '/onboarding' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.label} href={item.href} className="flex items-center gap-3 px-5 py-4 border-b-2 border-black last:border-0 hover:bg-[var(--primary)] transition-colors text-black group">
                <Icon size={18} strokeWidth={3} className="text-black" />
                <span className="flex-1 text-sm font-bold">{item.label}</span>
                {item.value && <span className="text-xs font-bold font-mono text-black/60 bg-black/5 border border-black/20 px-2 py-0.5">{item.value}</span>}
                <ChevronRight size={16} strokeWidth={3} className="text-black/40 group-hover:text-black group-hover:translate-x-1 transition-all" />
              </Link>
            );
          })}
          <button onClick={() => signOut()} className="w-full flex items-center gap-3 px-5 py-4 hover:bg-[#ff6b6b] transition-colors text-black font-bold border-t-2 border-black">
            <LogOut size={18} strokeWidth={3} />
            <span className="text-sm font-bold">Log Out</span>
          </button>
        </div>
      </motion.div>
    </div>
  );
}
