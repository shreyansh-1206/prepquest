'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Target, Sparkles, Trophy } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';

export default function WelcomeBanner() {
  const { profile } = useUser();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const dailyGoal = profile?.daily_goal ?? 30;
  const goalProgress = Math.min(Math.round((profile?.streak ?? 0) * 10), 100);
  const firstName = profile?.full_name?.split(' ')[0] ?? 'Student';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.2, 0, 0, 1] }}
      className="col-span-full glass-card p-8 md:p-10 relative overflow-hidden group"
    >
      {/* Premium Iridescent Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-cyan-500/10 opacity-50 group-hover:opacity-100 transition-opacity duration-700" />
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-purple-500/20 rounded-full blur-[100px] animate-float" />
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-cyan-500/10 rounded-full blur-[100px] animate-float" style={{ animationDelay: '1s' }} />

      <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex-1 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-4 mb-2">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white font-bold text-2xl shadow-xl shadow-purple-500/20">
              {firstName[0]?.toUpperCase() ?? '?'}
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold font-display">
                {greeting}, <span className="gradient-text">{firstName}</span>!
              </h2>
              <p className="text-slate-400 text-sm mt-1 max-w-md">
                {profile?.streak
                  ? <>You&apos;re on a <span className="text-amber-400 font-bold">{profile.streak}-day streak</span>! Only {10 - (profile.streak % 10)} days until your next mystery reward.</>
                  : "Welcome to the arena! Your journey to the top companies starts here."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center md:justify-start items-center gap-3 mt-6">
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl px-4 py-2 group/stat">
              <Flame size={16} className="text-amber-400 animate-fire" />
              <span className="text-sm font-bold">{profile?.streak ?? 0} Days</span>
            </div>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl px-4 py-2">
              <Sparkles size={16} className="text-purple-400" />
              <span className="text-sm font-bold">Level {profile?.level ?? 1}</span>
            </div>
            <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-2xl px-4 py-2">
              <Trophy size={16} className="text-cyan-400" />
              <span className="text-sm font-bold">Gold League</span>
            </div>
          </div>
        </div>

        {/* Daily Progress Visual */}
        <div className="flex flex-col items-center gap-3">
          <div className="relative w-28 h-28">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="44" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
              <motion.circle
                cx="50" cy="50" r="44" fill="none" stroke="url(#bannerGradient)" strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray="276.46"
                initial={{ strokeDashoffset: 276.46 }}
                animate={{ strokeDashoffset: 276.46 * (1 - goalProgress / 100) }}
                transition={{ duration: 1.5, ease: 'easeOut', delay: 0.5 }}
              />
              <defs>
                <linearGradient id="bannerGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold font-display">{goalProgress}%</span>
              <span className="text-[8px] text-slate-500 uppercase tracking-wider font-bold">Today</span>
            </div>
          </div>
          <div className="text-center">
             <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-slate-400">
               <Target size={14} className="text-purple-400" /> Daily Target
             </div>
             <p className="text-[10px] text-slate-500 mt-1">{dailyGoal} mins of study</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
