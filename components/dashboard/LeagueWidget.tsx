'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { leagues, currentLeague } from '@/lib/mock-data/game';
import { useUser } from '@/lib/context/UserContext';
import { ChevronRight, TrendingUp } from 'lucide-react';
import Link from 'next/link';

export default function LeagueWidget() {
  const { profile } = useUser();
  const userXP = profile?.xp ?? 0;
  const currentIdx = leagues.findIndex(l => l.name === currentLeague.name);
  const nextLeague = leagues[currentIdx + 1];
  const xpToNext = nextLeague ? nextLeague.minXP - userXP : 0;
  const progress = nextLeague ? ((userXP - currentLeague.minXP) / (nextLeague.minXP - currentLeague.minXP)) * 100 : 100;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.5 }} className="glass-card p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold">Ranked League</h3>
        <Link href="/battles" className="text-[10px] text-purple-400 hover:text-purple-300 flex items-center gap-0.5">
          View <ChevronRight size={10} />
        </Link>
      </div>

      <div className="flex items-center gap-4 mb-4">
        <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 2, repeat: Infinity }}
          className="text-4xl">{currentLeague.icon}</motion.div>
        <div className="flex-1">
          <div className="text-lg font-bold" style={{ color: currentLeague.color }}>{currentLeague.name} League</div>
          <div className="text-[10px] text-slate-500">Rank #{currentLeague.rank} of {currentLeague.totalPlayers}</div>
          {nextLeague && (
            <div className="flex items-center gap-1 mt-1">
              <TrendingUp size={10} className="text-emerald-400" />
              <span className="text-[9px] text-emerald-400">{xpToNext} XP to {nextLeague.name}</span>
            </div>
          )}
        </div>
      </div>

      {/* League Tiers */}
      <div className="flex items-center justify-between gap-1 mb-2">
        {leagues.map((league, i) => (
          <motion.div key={league.id} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 + i * 0.06 }}
            className={`flex flex-col items-center gap-0.5 flex-1 p-1.5 rounded-lg transition-all ${
              league.name === currentLeague.name ? 'bg-white/5 border border-white/10' : 'opacity-40'
            }`}>
            <span className="text-sm">{league.icon}</span>
            <span className="text-[7px] text-slate-500">{league.name}</span>
          </motion.div>
        ))}
      </div>

      {nextLeague && (
        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
          <motion.div className="h-full rounded-full progress-gradient" initial={{ width: 0 }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ duration: 1, ease: 'easeOut', delay: 0.5 }} />
        </div>
      )}
    </motion.div>
  );
}
