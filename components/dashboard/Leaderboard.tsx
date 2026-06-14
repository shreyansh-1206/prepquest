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
  }, []);

  const rankConfig = [
    { bg: 'rgba(245,158,11,0.1)', color: '#F59E0B', border: 'rgba(245,158,11,0.25)' },
    { bg: 'rgba(148,163,184,0.1)', color: '#94A3B8', border: 'rgba(148,163,184,0.25)' },
    { bg: 'rgba(234,88,12,0.1)', color: '#EA8C0A', border: 'rgba(234,88,12,0.25)' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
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
            <Trophy size={16} style={{ color: '#F59E0B' }} />
          </div>
          <div>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Leaderboard</h3>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Top by XP this week</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-12 skeleton rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {leaders.map((entry, i) => {
            const rank = rankConfig[i];
            const isYou = entry.id === user?.id;
            return (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.05 * i }}
                className="flex items-center gap-3 px-3 py-2.5"
                style={{
                  background: isYou ? 'var(--color-primary-subtle)' : 'var(--color-surface-secondary)',
                  borderRadius: 'var(--radius-lg)',
                  border: `1px solid ${isYou ? 'rgba(109,93,252,0.2)' : 'var(--color-border)'}`,
                }}
              >
                {/* Rank */}
                <div
                  className="w-7 h-7 flex items-center justify-center text-xs font-bold flex-shrink-0"
                  style={{
                    background: rank ? rank.bg : 'var(--color-surface-secondary)',
                    color: rank ? rank.color : 'var(--color-text-muted)',
                    border: `1px solid ${rank ? rank.border : 'var(--color-border)'}`,
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  {i === 0 ? <Crown size={13} /> : i + 1}
                </div>

                {/* Avatar */}
                <div
                  className="w-8 h-8 flex items-center justify-center text-sm font-semibold text-white flex-shrink-0"
                  style={{
                    background: `linear-gradient(135deg, var(--color-primary), var(--color-secondary))`,
                    borderRadius: 'var(--radius-full)',
                  }}
                >
                  {entry.full_name?.charAt(0)?.toUpperCase() ?? 'U'}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-semibold truncate" style={{ color: isYou ? 'var(--color-primary)' : 'var(--color-text-primary)' }}>
                    {entry.full_name ?? 'Anonymous'} {isYou && <span style={{ fontWeight: 400, color: 'var(--color-text-muted)' }}>(you)</span>}
                  </div>
                  <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Level {entry.level}</div>
                </div>

                {/* XP */}
                <div className="text-xs font-semibold flex-shrink-0" style={{ color: isYou ? 'var(--color-primary)' : 'var(--color-text-secondary)' }}>
                  {entry.xp.toLocaleString()} XP
                </div>
              </motion.div>
            );
          })}

          {leaders.length === 0 && (
            <p className="text-center text-sm py-8" style={{ color: 'var(--color-text-muted)' }}>
              No data yet. Be the first!
            </p>
          )}
        </div>
      )}
    </motion.div>
  );
}
