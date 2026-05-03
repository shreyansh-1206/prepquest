'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Crown } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';

type LeaderEntry = {
  id: string;
  full_name: string | null;
  xp: number;
  level: number;
  avatar_url: string | null;
};

export default function Leaderboard() {
  const [leaders, setLeaders] = useState<LeaderEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useUser();
  const supabase = createClient();

  useEffect(() => {
    async function fetchLeaders() {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, xp, level, avatar_url')
        .order('xp', { ascending: false })
        .limit(5);

      if (!error && data) setLeaders(data as LeaderEntry[]);
      setLoading(false);
    }
    fetchLeaders();
  }, [supabase]);

  const rankColors = ['text-amber-400', 'text-slate-300', 'text-orange-400'];
  const rankBgs   = ['bg-amber-500/10', 'bg-slate-500/10', 'bg-orange-500/10'];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
      className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Trophy size={16} className="text-amber-400" /> Global Leaderboard
        </h3>
        <span className="text-[10px] text-slate-500">By XP</span>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-10 bg-white/5 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {leaders.map((entry, i) => (
            <motion.div key={entry.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.05 * i }}
              className={`flex items-center gap-3 p-2.5 rounded-xl transition-all ${
                entry.id === user?.id ? 'bg-purple-500/10 border border-purple-500/20' : 'hover:bg-white/5'
              }`}>
              <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold flex-shrink-0 ${
                i < 3 ? rankBgs[i] : 'bg-white/5'
              } ${i < 3 ? rankColors[i] : 'text-slate-500'}`}>
                {i === 0 ? <Crown size={12} /> : i + 1}
              </div>
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-purple-500/30 to-blue-500/30 border border-white/10 flex items-center justify-center text-[10px] font-bold text-purple-300 flex-shrink-0">
                {entry.full_name?.charAt(0) ?? 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium text-slate-200 truncate">
                  {entry.full_name ?? 'Anonymous'} {entry.id === user?.id && <span className="text-purple-400">(You)</span>}
                </div>
                <div className="text-[9px] text-slate-500">Level {entry.level}</div>
              </div>
              <div className="text-xs font-bold text-purple-400 flex-shrink-0">
                {entry.xp.toLocaleString()} XP
              </div>
            </motion.div>
          ))}
          {leaders.length === 0 && (
            <p className="text-center text-slate-500 text-xs py-6">No data yet. Be the first!</p>
          )}
        </div>
      )}
    </motion.div>
  );
}
