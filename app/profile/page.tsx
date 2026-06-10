'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useUser } from '@/lib/context/UserContext';
import { Star, Coins, Flame, Trophy, Calendar, Target, BookOpen, Zap, Settings, LogOut, ChevronRight, ArrowRight } from 'lucide-react';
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
    <div className="max-w-3xl mx-auto space-y-10">
      {/* Profile Header */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} 
        className="bg-white border-4 border-black p-8 md:p-12 shadow-[12px_12px_0px_#000] text-center relative overflow-hidden group">
        <div className="absolute top-0 right-0 w-32 h-32 bg-black/5 -rotate-45 translate-x-16 -translate-y-16 group-hover:bg-[var(--primary)] transition-colors" />
        
        <motion.div animate={{ scale: [1, 1.05, 1], rotate: [0, -2, 0, 2, 0] }} transition={{ duration: 5, repeat: Infinity }}
          className="w-32 h-32 bg-black border-4 border-black flex items-center justify-center text-4xl font-black text-[var(--primary)] mx-auto mb-6 shadow-[6px_6px_0px_var(--primary)] relative z-10">
          {initials}
        </motion.div>
        
        <h1 className="text-4xl font-black uppercase tracking-tighter text-black mb-2 relative z-10">{profile?.full_name || 'Anonymous Operative'}</h1>
        <p className="text-xs font-black font-mono text-black/40 mb-6 uppercase tracking-widest bg-black/5 inline-block px-3 py-1 border-2 border-black relative z-10">{profile?.email || 'unlinked@sector.void'}</p>
        
        <div className="flex flex-col items-center gap-6 relative z-10">
          <div className="inline-flex items-center gap-3 bg-[var(--primary)] border-4 border-black shadow-[4px_4px_0px_#000] px-6 py-2">
            <span className="text-sm font-black text-black uppercase tracking-widest font-mono">Rank: {LEVEL_TITLES[level - 1] || 'Novice'}</span>
            <span className="w-2 h-2 bg-black rounded-full animate-ping" />
            <span className="text-sm font-black text-black uppercase tracking-widest font-mono">Lvl {level}</span>
          </div>

          <div className="w-full max-w-sm">
            <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-black/60 mb-2 font-mono">
              <span>{xp.toLocaleString()} XP EARNED</span>
              <span>GOAL: {nextThreshold.toLocaleString()} XP</span>
            </div>
            <div className="h-6 border-4 border-black bg-black/5 overflow-hidden shadow-[4px_4px_0px_#000]">
              <motion.div className="h-full bg-[var(--primary)] border-r-4 border-black" 
                initial={{ width: 0 }} animate={{ width: `${Math.min(progress, 100)}%` }}
                transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }} />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mt-8 text-[10px] font-black uppercase tracking-widest text-black/30 font-mono">
          <Calendar size={14} strokeWidth={4} />
          <span>Activation: {profile?.created_at ? new Date(profile.created_at).toLocaleDateString('en', { month: 'long', year: 'numeric' }) : 'UNKNOWN'}</span>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <h2 className="text-2xl font-black uppercase tracking-tighter text-black mb-6 flex items-center gap-3">
          <Target size={24} strokeWidth={4} /> Performance Metrics
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-10">
          {stats.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div key={stat.label} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 + i * 0.05 }}
                className={cn(
                  "border-4 border-black p-6 flex flex-col gap-4 shadow-[6px_6px_0px_#000] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[8px_8px_0px_#000] transition-all",
                  stat.bg
                )}>
                <div className="w-12 h-12 bg-white border-4 border-black flex items-center justify-center shadow-[3px_3px_0px_#000] group-hover:rotate-6 transition-transform">
                  <Icon size={20} strokeWidth={4} className="text-black" />
                </div>
                <div>
                  <div className="text-2xl font-black text-black font-mono leading-none">{stat.value}</div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-black/60 mt-1">{stat.label}</div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Achievements Section */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <h2 className="text-2xl font-black uppercase tracking-tighter text-black mb-6 flex items-center justify-between">
          <span className="flex items-center gap-3"><Trophy size={24} strokeWidth={4} /> Commendations</span>
          <span className="text-xs font-black font-mono text-black/40">[{earnedAchievements.length}/{achievements.length}] COLLECTED</span>
        </h2>
        <div className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_#000]">
          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-4">
            {achievements.map(a => (
              <div key={a.id} 
                className={cn(
                  'aspect-square flex flex-col items-center justify-center gap-2 border-4 border-black transition-all group cursor-help', 
                  a.earned ? 'bg-[var(--primary)] shadow-[4px_4px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]' : 'opacity-20 bg-black/5 border-dashed grayscale'
                )} 
                title={a.title}>
                <span className="text-3xl filter drop-shadow-[2px_2px_0px_#000] group-hover:scale-110 transition-transform">{a.earned ? a.icon : '🔒'}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Account Control */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <h2 className="text-2xl font-black uppercase tracking-tighter text-black mb-6 flex items-center gap-3">
          <Settings size={24} strokeWidth={4} /> System Protocols
        </h2>
        <div className="bg-white border-4 border-black shadow-[10px_10px_0px_#000] divide-y-4 divide-black overflow-hidden">
          {[
            { icon: Target, label: 'Optimization: Daily Goal', value: `${profile?.daily_goal ?? 30} MIN/DAY`, href: '/onboarding?reconfigure=true&step=3' },
            { icon: BookOpen, label: 'Access: Network Join', value: 'ENTER NODE CODE', href: '/join-class' },
            { icon: Settings, label: 'Config: User Preferences', value: 'RECONFIGURE', href: '/onboarding?reconfigure=true' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.label} href={item.href} className="flex items-center gap-4 px-8 py-6 hover:bg-[var(--primary)] transition-colors text-black group relative">
                <Icon size={20} strokeWidth={4} className="text-black" />
                <span className="flex-1 text-sm font-black uppercase tracking-widest">{item.label}</span>
                {item.value && <span className="text-[10px] font-black font-mono text-black bg-black/5 border-2 border-black px-3 py-1 shadow-[2px_2px_0px_#000] group-hover:bg-white">{item.value}</span>}
                <ChevronRight size={20} strokeWidth={4} className="text-black/40 group-hover:text-black group-hover:translate-x-2 transition-all" />
              </Link>
            );
          })}
          <button onClick={() => signOut()} className="w-full flex items-center gap-4 px-8 py-6 bg-[#ff6b6b] hover:bg-black hover:text-white transition-all text-black group">
            <LogOut size={20} strokeWidth={4} />
            <span className="text-sm font-black uppercase tracking-widest">Terminate Session</span>
            <div className="flex-1" />
            <ArrowRight size={20} strokeWidth={4} className="group-hover:translate-x-2 transition-transform" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
