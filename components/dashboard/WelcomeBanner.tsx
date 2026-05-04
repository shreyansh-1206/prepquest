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
  const minutesSpent = profile?.daily_minutes_spent ?? 0;
  const goalProgress = Math.min(Math.round((minutesSpent / dailyGoal) * 100), 100);
  const firstName = profile?.full_name?.split(' ')[0] ?? 'Student';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.2, 0, 0, 1] }}
      className="col-span-full bg-white border-4 border-black p-8 md:p-10 relative overflow-hidden group text-black shadow-[12px_12px_0px_#111111]"
    >
      {/* Decorative brutalist shapes */}
      <div className="absolute -top-10 -right-10 w-40 h-40 bg-[var(--primary)] border-8 border-black rotate-12 opacity-20" />
      <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-[var(--secondary)] border-4 border-black -rotate-6 opacity-30" />

      <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="flex-1 text-center md:text-left">
          <div className="flex flex-col md:flex-row items-center gap-6 mb-2">
            <div className="w-20 h-20 bg-black border-4 border-black flex items-center justify-center text-[var(--primary)] font-black text-4xl shadow-[6px_6px_0px_#ffffff] rotate-[-2deg]">
              {firstName[0]?.toUpperCase() ?? '?'}
            </div>
            <div>
              <h2 className="text-3xl md:text-5xl font-black font-display text-black uppercase tracking-tighter">
                {greeting}, <span className="text-[var(--primary)] drop-shadow-[2px_2px_0px_#000]">{firstName}</span>!
              </h2>
              <p className="text-black font-bold font-mono text-sm mt-2 max-w-xl uppercase tracking-tight leading-relaxed">
                {profile?.streak
                  ? <>You&apos;re on a <span className="bg-black text-[var(--primary)] px-2 py-0.5"> {profile.streak}-DAY STREAK </span>! Only <span className="underline decoration-4 decoration-[var(--secondary)]">{10 - (profile.streak % 10)} days</span> until your next mystery reward.</>
                  : "Welcome to the arena! Your journey to the top companies starts here."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 mt-10">
            <div className="flex items-center gap-3 bg-white border-4 border-black shadow-[4px_4px_0px_#111111] px-5 py-2.5 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all">
              <Flame size={20} className="text-black" strokeWidth={4} />
              <span className="text-base font-black uppercase tracking-widest">{profile?.streak ?? 0} Days</span>
            </div>
            <div className="flex items-center gap-3 bg-white border-4 border-black shadow-[4px_4px_0px_#111111] px-5 py-2.5 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all">
              <Sparkles size={20} className="text-black" strokeWidth={4} />
              <span className="text-base font-black uppercase tracking-widest">Level {profile?.level ?? 1}</span>
            </div>
            <div className="flex items-center gap-3 bg-white border-4 border-black shadow-[4px_4px_0px_#111111] px-5 py-2.5 hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all">
              <Trophy size={20} className="text-black" strokeWidth={4} />
              <span className="text-base font-black uppercase tracking-widest">Gold League</span>
            </div>
          </div>
        </div>

        {/* Daily Progress Visual */}
        <div className="flex flex-col items-center gap-4 bg-white p-6 border-4 border-black shadow-[8px_8px_0px_#111111] rotate-[1deg]">
          <div className="relative w-28 h-28">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="42" fill="none" stroke="#000" strokeWidth="16" className="opacity-10" />
              <motion.circle
                cx="50" cy="50" r="42" fill="none" stroke="black" strokeWidth="16"
                strokeLinecap="butt"
                strokeDasharray="263.89"
                initial={{ strokeDashoffset: 263.89 }}
                animate={{ strokeDashoffset: 263.89 * (1 - goalProgress / 100) }}
                transition={{ duration: 1.5, ease: 'easeOut', delay: 0.5 }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black font-display text-black">{goalProgress}%</span>
              <span className="text-[10px] text-black font-black uppercase tracking-widest font-mono">Goal</span>
            </div>
          </div>
          <div className="text-center border-t-2 border-black pt-3 w-full">
             <div className="flex items-center justify-center gap-2 text-xs font-black text-black uppercase tracking-widest">
               <Target size={16} strokeWidth={4} /> Daily Target
             </div>
             <p className="text-[10px] text-black font-black mt-1 font-mono uppercase tracking-tighter">{minutesSpent} / {dailyGoal} MINS COMPLETED</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
