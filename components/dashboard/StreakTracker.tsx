'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Zap } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { cn } from '@/lib/cn';

export default function StreakTracker() {
  const { profile } = useUser();
  const [activeDays, setActiveDays] = useState<Set<string>>(new Set());
  const supabase = createClient();

  // Build last-14-days labels
  const days14 = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    return d.toISOString().split('T')[0];
  });

  useEffect(() => {
    async function fetchActivity() {
      if (!profile?.id) return;
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - 13);

      const { data } = await supabase
        .from('quiz_attempts')
        .select('completed_at')
        .eq('student_id', profile.id)
        .gte('completed_at', cutoff.toISOString());

      if (!data) return;
      const set = new Set(data.map(a => new Date(a.completed_at).toISOString().split('T')[0]));
      setActiveDays(set);
    }
    fetchActivity();
  }, [profile?.id, supabase]);

  const streak = profile?.streak ?? 0;
  const longest = profile?.longest_streak ?? 0;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} 
      className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-black">
          <Flame size={20} strokeWidth={3} className="text-black" /> Streak Tracker
        </h3>
        <span className="text-[10px] font-black font-mono text-black/40 uppercase tracking-widest">Record: {longest} DAYS</span>
      </div>

      {/* Streak number */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 bg-[var(--primary)] border-4 border-black flex flex-col items-center justify-center shadow-[4px_4px_0px_#111111] rotate-[-3deg]">
          <span className="text-2xl font-black text-black leading-none">{streak}</span>
          <span className="text-[9px] font-black text-black uppercase tracking-tighter">DAYS</span>
        </div>
        <div className="flex-1">
          <p className="text-sm font-black text-black uppercase tracking-tight">{streak > 0 ? 'KEEP IT UP! 🔥' : 'START YOUR STREAK!'}</p>
          <p className="text-[10px] font-black font-mono text-black/50 mt-1 uppercase tracking-widest">
            {streak > 0 ? `${streak} day${streak > 1 ? 's' : ''} in a row` : 'Take a quiz today'}
          </p>
        </div>
      </div>

      {/* Last 14 days dots */}
      <div className="bg-black/5 border-2 border-black p-4">
        <p className="text-[10px] font-black uppercase tracking-widest text-black mb-3 font-mono">Last 14 Days Activity</p>
        <div className="grid grid-cols-7 gap-2">
          {days14.map(dateStr => {
            const isActive = activeDays.has(dateStr);
            const isToday = dateStr === new Date().toISOString().split('T')[0];
            return (
              <motion.div
                key={dateStr}
                whileHover={{ scale: 1.1, y: -2 }}
                title={dateStr}
                className={cn(
                  'aspect-square border-2 border-black flex items-center justify-center transition-all cursor-default shadow-[2px_2px_0px_#111111]',
                  isActive ? 'bg-[var(--primary)]' : 'bg-white',
                  isToday && !isActive && 'border-dashed'
                )}
              >
                {isActive && <Zap size={10} strokeWidth={4} className="text-black" />}
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
