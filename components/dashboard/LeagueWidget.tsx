'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { leagues, currentLeague } from '@/lib/mock-data/game';
import { useUser } from '@/lib/context/UserContext';
import { TrendingUp } from 'lucide-react';

export default function LeagueWidget() {
  const { profile } = useUser();
  const userXP = profile?.xp ?? 0;
  const currentIdx = leagues.findIndex(l => l.name === currentLeague.name);
  const nextLeague = leagues[currentIdx + 1];
  const xpToNext = nextLeague ? nextLeague.minXP - userXP : 0;
  const progress = nextLeague ? ((userXP - currentLeague.minXP) / (nextLeague.minXP - currentLeague.minXP)) * 100 : 100;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ delay: 0.35, duration: 0.5 }} 
      className="clay-card p-6"
    >
      <div className="flex items-center justify-between mb-5 border-b border-[var(--color-border)] pb-3">
        <h3 className="text-sm font-bold text-[var(--color-text-primary)]">Ranked League</h3>
      </div>

      <div className="flex items-center gap-5 mb-8 border border-[var(--color-border)] p-4 bg-[var(--color-surface-secondary)] rounded-2xl">
        <div className="text-3xl bg-[var(--color-surface)] border border-[var(--color-border)] rounded-2xl p-2.5 flex items-center justify-center shadow-sm">
          {currentLeague.icon}
        </div>
        <div className="flex-1">
          <div className="text-base font-bold text-[var(--color-text-primary)]">{currentLeague.name} League</div>
          <div className="text-xs text-[var(--color-text-muted)] font-medium mt-0.5">Rank #{currentLeague.rank} of {currentLeague.totalPlayers}</div>
          {nextLeague && (
            <div className="flex items-center gap-1.5 mt-2 bg-[var(--color-surface)] border border-[var(--color-border)] px-2.5 py-1 inline-flex rounded-full shadow-sm">
              <TrendingUp size={12} className="text-[var(--color-primary)]" />
              <span className="text-[10px] font-bold text-[var(--color-text-secondary)]">{xpToNext} XP to {nextLeague.name}</span>
            </div>
          )}
        </div>
      </div>

      {/* League Tiers */}
      <div className="grid grid-cols-5 gap-2 mb-4">
        {leagues.map((league, i) => (
          <motion.div 
            key={league.id}
            className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all ${
              league.name === currentLeague.name 
                ? 'bg-[var(--color-primary-subtle)] border-[var(--color-primary)] shadow-sm' 
                : 'bg-[var(--color-surface-secondary)] border-[var(--color-border)] opacity-60'
            }`}
          >
            <span className="text-xl">{league.icon}</span>
            <span className="text-[9px] font-bold text-[var(--color-text-secondary)]">{league.name}</span>
          </motion.div>
        ))}
      </div>

      {nextLeague && (
        <div className="h-3 bg-[var(--color-surface-secondary)] border border-[var(--color-border)] rounded-full overflow-hidden relative">
          <motion.div 
            className="h-full bg-[var(--color-primary)] rounded-full" 
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ duration: 1, ease: 'easeOut', delay: 0.5 }} 
          />
        </div>
      )}
    </motion.div>
  );
}
