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
      className="col-span-full glass-card p-8 md:p-10 relative overflow-hidden group bg-white text-black"
    >
      {/* Decorative brutalist shapes */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-[var(--primary)] border-8 border-black rotate-12 opacity-10" />
      <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-[var(--secondary)] border-4 border-black -rotate-6 opacity-20" />

      <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex-1 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-4 mb-2">
            <div className="w-14 h-14 rounded-none bg-black flex items-center justify-center text-[var(--primary)] font-bold text-2xl shadow-[4px_4px_0px_#ffffff]">
              {firstName[0]?.toUpperCase() ?? '?'}
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold font-display text-black">
                {greeting}, <span>{firstName}</span>!
              </h2>
              <p className="text-black/70 font-bold font-mono text-xs mt-1 max-w-md">
                {profile?.streak
                  ? <>You&apos;re on a <span className="bg-black text-[var(--primary)] px-1"> {profile.streak}-day streak </span>! Only {10 - (profile.streak % 10)} days until your next mystery reward.</>
                  : "Welcome to the arena! Your journey to the top companies starts here."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center md:justify-start items-center gap-3 mt-6">
            <div className="flex items-center gap-2 bg-white border-2 border-black shadow-[2px_2px_0px_#111111] rounded-none px-4 py-2 group/stat">
              <Flame size={16} className="text-black" strokeWidth={3} />
              <span className="text-sm font-bold">{profile?.streak ?? 0} Days</span>
            </div>
            <div className="flex items-center gap-2 bg-white border-2 border-black shadow-[2px_2px_0px_#111111] rounded-none px-4 py-2">
              <Sparkles size={16} className="text-black" strokeWidth={3} />
              <span className="text-sm font-bold">Level {profile?.level ?? 1}</span>
            </div>
            <div className="flex items-center gap-2 bg-white border-2 border-black shadow-[2px_2px_0px_#111111] rounded-none px-4 py-2">
              <Trophy size={16} className="text-black" strokeWidth={3} />
              <span className="text-sm font-bold">Gold League</span>
            </div>
          </div>
        </div>

        {/* Daily Progress Visual */}
        <div className="flex flex-col items-center gap-3 bg-white p-4 border-2 border-black shadow-[4px_4px_0px_#111111]">
          <div className="relative w-24 h-24">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="44" fill="none" stroke="#e5e7eb" strokeWidth="12" />
              <motion.circle
                cx="50" cy="50" r="44" fill="none" stroke="black" strokeWidth="12"
                strokeLinecap="butt"
                strokeDasharray="276.46"
                initial={{ strokeDashoffset: 276.46 }}
                animate={{ strokeDashoffset: 276.46 * (1 - goalProgress / 100) }}
                transition={{ duration: 1.5, ease: 'easeOut', delay: 0.5 }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold font-display text-black">{goalProgress}%</span>
              <span className="text-[8px] text-black/60 uppercase tracking-wider font-bold">Today</span>
            </div>
          </div>
          <div className="text-center">
             <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-black">
               <Target size={14} strokeWidth={3} /> Daily Target
             </div>
             <p className="text-[10px] text-black/60 mt-1 font-mono font-bold">{dailyGoal} mins of study</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
