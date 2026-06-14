'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Zap } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';

export default function StreakTracker() {
  const { profile } = useUser();
  const [activeDays, setActiveDays] = useState<Set<string>>(new Set());
  const supabase = createClient();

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
      setActiveDays(new Set(data.map(a => new Date(a.completed_at).toISOString().split('T')[0])));
    }
    fetchActivity();
  }, [profile?.id]);

  const streak = profile?.streak ?? 0;
  const longest = profile?.longest_streak ?? 0;
  const today = new Date().toISOString().split('T')[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      style={{
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-2)',
        padding: '24px',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 flex items-center justify-center" style={{ background: 'rgba(245,158,11,0.1)', borderRadius: 'var(--radius-sm)' }}>
            <Flame size={16} style={{ color: '#F59E0B' }} />
          </div>
          <div>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Streak Tracker</h3>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Best: {longest} days</p>
          </div>
        </div>
      </div>

      {/* Streak number */}
      <div className="flex items-center gap-4 mb-6">
        <div
          className="w-16 h-16 flex flex-col items-center justify-center flex-shrink-0"
          style={{
            background: 'linear-gradient(135deg, #F59E0B, #FCD34D)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: '0 4px 12px rgba(245,158,11,0.35)',
          }}
        >
          <span className="text-2xl font-bold text-white leading-none">{streak}</span>
          <span className="text-xs text-white/80 font-medium">days</span>
        </div>
        <div>
          <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
            {streak > 0 ? 'Keep it up! 🔥' : 'Start your streak!'}
          </p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
            {streak > 0 ? `${streak} day${streak > 1 ? 's' : ''} in a row` : 'Take a quiz today to begin'}
          </p>
        </div>
      </div>

      {/* 14-day grid */}
      <div className="p-4" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)' }}>
        <p className="text-xs font-medium mb-3" style={{ color: 'var(--color-text-muted)' }}>Last 14 days</p>
        <div className="grid grid-cols-7 gap-2">
          {days14.map(dateStr => {
            const isActive = activeDays.has(dateStr);
            const isToday = dateStr === today;
            return (
              <motion.div
                key={dateStr}
                whileHover={{ scale: 1.1 }}
                title={dateStr}
                className="aspect-square flex items-center justify-center"
                style={{
                  borderRadius: 'var(--radius-sm)',
                  background: isActive
                    ? 'linear-gradient(135deg, #F59E0B, #FCD34D)'
                    : isToday
                    ? 'rgba(109,93,252,0.08)'
                    : 'var(--color-surface)',
                  border: isToday && !isActive ? '1.5px dashed rgba(109,93,252,0.4)' : '1px solid var(--color-border)',
                  boxShadow: isActive ? '0 2px 8px rgba(245,158,11,0.3)' : 'none',
                }}
              >
                {isActive && <Zap size={11} style={{ color: 'white' }} />}
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
