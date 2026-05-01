'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Target, Sparkles } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';

export default function WelcomeBanner() {
  const { profile } = useUser();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  const dailyGoal = profile?.daily_goal ?? 30;
  // Calculate goal progress from today's study time (mock for now, can be wired to quiz_attempts)
  const goalProgress = Math.min(Math.round((profile?.streak ?? 0) * 10), 100);
  const firstName = profile?.full_name?.split(' ')[0] ?? 'Student';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="col-span-full glass-card p-6 md:p-8 relative overflow-hidden"
    >
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 via-transparent to-cyan-500/5 pointer-events-none" />

      <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center text-white font-bold text-lg">
              {firstName[0]?.toUpperCase() ?? '?'}
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-bold">
                {greeting}, <span className="gradient-text">{firstName}</span>!
              </h2>
              <p className="text-slate-400 text-sm mt-0.5">
                {profile?.streak
                  ? <>Keep your <span className="text-amber-400 font-medium">{profile.streak}-day streak</span> going! You&apos;re doing great.</>
                  : "Welcome back! Start a quiz to build your streak."}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-4">
            <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 rounded-full px-3 py-1.5">
              <Flame size={14} className="text-amber-400 animate-fire" />
              <span className="text-xs font-bold text-amber-400">{profile?.streak ?? 0} days</span>
            </div>
            <div className="flex items-center gap-1.5 bg-purple-500/10 border border-purple-500/20 rounded-full px-3 py-1.5">
              <Sparkles size={14} className="text-purple-400" />
              <span className="text-xs font-bold text-purple-400">Level {profile?.level ?? 1}</span>
            </div>
          </div>
        </div>

        {/* Daily Goal Ring */}
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80">
              <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(139,92,246,0.1)" strokeWidth="6" />
              <motion.circle
                cx="40" cy="40" r="34" fill="none" stroke="url(#goalGradient)" strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 34}`}
                initial={{ strokeDashoffset: 2 * Math.PI * 34 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 34 * (1 - goalProgress / 100) }}
                transition={{ duration: 1.5, ease: 'easeOut', delay: 0.3 }}
              />
              <defs>
                <linearGradient id="goalGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-lg font-bold">{goalProgress}%</span>
              <span className="text-[9px] text-slate-500">Daily Goal</span>
            </div>
          </div>
          <div className="hidden md:block">
            <Target size={14} className="text-slate-500 mb-1" />
            <p className="text-xs text-slate-400">{dailyGoal} min target</p>
            <p className="text-[10px] text-slate-600">{Math.round(dailyGoal * goalProgress / 100)} min done</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
