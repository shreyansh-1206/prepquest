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
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Flame size={16} className="text-orange-400" /> Streak
        </h3>
        <span className="text-[10px] text-slate-500">Longest: {longest} days</span>
      </div>

      {/* Streak number */}
      <div className="flex items-center gap-3 mb-5">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500/20 to-amber-500/20 border border-orange-500/20 flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-orange-400">{streak}</span>
          <span className="text-[8px] text-slate-500 uppercase">days</span>
        </div>
        <div>
          <p className="text-xs font-bold text-white">{streak > 0 ? 'Keep it up! 🔥' : 'Start your streak!'}</p>
          <p className="text-[10px] text-slate-500 mt-0.5">
            {streak > 0 ? `${streak} day${streak > 1 ? 's' : ''} in a row` : 'Take a quiz today'}
          </p>
        </div>
      </div>

      {/* Last 14 days dots */}
      <div>
        <p className="text-[10px] text-slate-500 mb-2">Last 14 days</p>
        <div className="grid grid-cols-7 gap-1.5">
          {days14.map(dateStr => {
            const isActive = activeDays.has(dateStr);
            const isToday = dateStr === new Date().toISOString().split('T')[0];
            return (
              <motion.div
                key={dateStr}
                whileHover={{ scale: 1.2 }}
                title={dateStr}
                className={cn(
                  'w-6 h-6 rounded-md flex items-center justify-center transition-all cursor-default',
                  isActive ? 'bg-orange-500/80 shadow-lg shadow-orange-500/20' : 'bg-white/5',
                  isToday && !isActive && 'ring-1 ring-orange-500/40'
                )}
              >
                {isActive && <Zap size={10} className="text-white" />}
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
