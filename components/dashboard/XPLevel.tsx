'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, ChevronUp } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';
import { LEVEL_THRESHOLDS, LEVEL_TITLES } from '@/lib/constants';
import { createClient } from '@/lib/supabase/client';

type RecentAttempt = {
  id: string;
  xp_earned: number;
  completed_at: string;
  quizzes: { title: string } | null;
};

export default function XPLevel() {
  const { profile } = useUser();
  const supabase = createClient();
  const [recentActivity, setRecentActivity] = useState<RecentAttempt[]>([]);

  const level = profile?.level ?? 1;
  const xp = profile?.xp ?? 0;
  const currentThreshold = LEVEL_THRESHOLDS[level - 1] || 0;
  const nextThreshold = LEVEL_THRESHOLDS[level] || LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1];
  const progress = nextThreshold > currentThreshold
    ? ((xp - currentThreshold) / (nextThreshold - currentThreshold)) * 100
    : 100;
  const xpToNext = Math.max(0, nextThreshold - xp);

  useEffect(() => {
    async function fetchRecent() {
      if (!profile?.id) return;
      const { data } = await supabase
        .from('quiz_attempts')
        .select('id, xp_earned, completed_at, quizzes(title)')
        .eq('student_id', profile.id)
        .order('completed_at', { ascending: false })
        .limit(4);

      if (data) setRecentActivity(data as unknown as RecentAttempt[]);
    }
    fetchRecent();
  }, [profile?.id, supabase]);

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.5 }}
      className="clay-card p-6"
    >
      <h3 className="text-sm font-bold text-[var(--color-text-primary)] mb-5 border-b border-[var(--color-border)] pb-2">XP &amp; Level</h3>

      {/* Level Badge */}
      <div className="flex items-center gap-4 mb-6">
        <motion.div
          animate={{ rotate: [0, -2, 2, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="w-14 h-14 bg-[var(--color-primary-subtle)] border border-[var(--color-primary-muted)] rounded-2xl flex items-center justify-center text-[var(--color-primary)] shadow-sm"
        >
          <div className="text-center">
            <div className="text-xl font-bold">{level}</div>
          </div>
        </motion.div>
        <div className="flex-1">
          <div className="text-sm font-bold text-[var(--color-text-primary)]">{LEVEL_TITLES[level - 1] || 'Novice'}</div>
          <div className="text-xs text-[var(--color-text-muted)] font-medium mb-2">{xpToNext} XP to Level {level + 1}</div>
          <div className="h-3 bg-[var(--color-surface-secondary)] border border-[var(--color-border)] rounded-full overflow-hidden relative">
            <motion.div
              className="h-full bg-[var(--color-primary)] rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(progress, 100)}%` }}
              transition={{ duration: 1, ease: 'easeOut', delay: 0.5 }}
            />
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="space-y-3">
        <div className="text-xs font-semibold text-[var(--color-text-secondary)] mb-2">Recent XP Gains</div>
        <div className="space-y-2">
          {recentActivity.length > 0 ? (
            recentActivity.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.05 }}
                className="flex items-center justify-between p-3 border border-[var(--color-border)] bg-[var(--color-surface-secondary)] rounded-2xl hover:bg-[var(--color-border-subtle)] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-6 h-6 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg flex items-center justify-center flex-shrink-0 shadow-sm">
                    <ChevronUp size={14} className="text-[var(--color-primary)]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--color-text-primary)] truncate">
                      {item.quizzes?.title ?? 'Quiz completed'}
                    </div>
                    <div className="text-[10px] font-medium text-[var(--color-text-muted)]">{timeAgo(item.completed_at)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-[var(--color-primary)] font-bold flex-shrink-0 ml-2">
                  <Star size={12} fill="currentColor" />
                  <span className="text-xs">+{item.xp_earned}</span>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="text-xs text-center py-5 border border-dashed border-[var(--color-border)] rounded-2xl text-[var(--color-text-muted)] font-medium">Take a quiz to earn XP!</div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
