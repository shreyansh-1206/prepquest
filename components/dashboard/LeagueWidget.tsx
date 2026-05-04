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
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.5 }} 
      className="bg-white border-4 border-black p-6">
      <div className="flex items-center justify-between mb-5 border-b-4 border-black pb-3">
        <h3 className="text-sm font-black uppercase tracking-widest text-black">Ranked League</h3>
        <Link href="/battles" className="bg-black text-white px-2 py-1 text-[9px] font-black uppercase tracking-widest border-2 border-black">
          VIEW <ChevronRight size={10} strokeWidth={4} className="inline" />
        </Link>
      </div>

      <div className="flex items-center gap-5 mb-8 border-4 border-black p-4 bg-black/5">
        <div className="text-5xl border-4 border-black bg-white p-2">
          {currentLeague.icon}
        </div>
        <div className="flex-1">
          <div className="text-xl font-black uppercase tracking-tighter text-black">{currentLeague.name} League</div>
          <div className="text-[10px] font-black font-mono text-black/50 uppercase tracking-widest">Rank #{currentLeague.rank} of {currentLeague.totalPlayers}</div>
          {nextLeague && (
            <div className="flex items-center gap-1.5 mt-2 bg-white border-2 border-black px-2 py-0.5 inline-flex">
              <TrendingUp size={12} strokeWidth={3} className="text-black" />
              <span className="text-[9px] font-black uppercase tracking-tighter text-black">{xpToNext} XP TO {nextLeague.name}</span>
            </div>
          )}
        </div>
      </div>

      {/* League Tiers */}
      <div className="grid grid-cols-5 gap-2 mb-4">
        {leagues.map((league, i) => (
          <motion.div key={league.id}
            className={`flex flex-col items-center gap-1 p-2 border-2 border-black transition-all ${
              league.name === currentLeague.name ? 'bg-[var(--primary)]' : 'bg-white opacity-40'
            }`}>
            <span className="text-xl">{league.icon}</span>
            <span className="text-[7px] font-black uppercase tracking-tighter text-black">{league.name}</span>
          </motion.div>
        ))}
      </div>

      {nextLeague && (
        <div className="h-4 bg-black/10 border-2 border-black overflow-hidden relative">
          <motion.div className="h-full bg-[var(--primary)] border-r-2 border-black" initial={{ width: 0 }}
            animate={{ width: `${Math.min(progress, 100)}%` }}
            transition={{ duration: 1, ease: 'easeOut', delay: 0.5 }} />
        </div>
      )}
    </motion.div>
  );
}
