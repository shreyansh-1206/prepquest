'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Swords, Shield, Trophy, Heart, Star, Coins, Users, ArrowLeft, Crown, Zap, Clock, Loader2 } from 'lucide-react';
import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import { DIFFICULTY_COLORS } from '@/lib/constants';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { leagues, currentLeague } from '@/lib/mock-data/game'; // Keep leagues purely structural for now as requested by typical gamification rank systems

// Minimal structural boss config since it's an event-based system
const bossBattles = [
  { id: 'b1', name: 'The Algorithm Overlord', description: 'Defeat the master of Sorting & Graph Theory to claim the Ruby Crown.', icon: '🦾', difficulty: 'hard' as const, hp: 5000, xpReward: 1500, coinReward: 500, questionCount: 30, timeLimit: 45, color: '#f43f5e', unlocked: true, defeated: false, attempts: 2, bestScore: 78 },
  { id: 'b2', name: 'System Architect', description: 'Survive the system design onslaught.', icon: '🏢', difficulty: 'legendary' as const, hp: 10000, xpReward: 3000, coinReward: 1200, questionCount: 50, timeLimit: 60, color: '#eab308', unlocked: false, defeated: false, attempts: 0, bestScore: null },
];

export default function BattlesPage() {
  const [tab, setTab] = useState<'bosses' | 'friends' | 'league'>('bosses');
  const [battles, setBattles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const { profile } = useUser();
  const supabase = createClient();

  useEffect(() => {
    async function loadBattles() {
      if (!profile?.id) return;
      const { data, error } = await supabase
        .from('battles')
        .select('*, player1:profiles!player1_id(full_name, avatar_url, level), player2:profiles!player2_id(full_name, avatar_url, level)')
        .or(`player1_id.eq.${profile.id},player2_id.eq.${profile.id}`)
        .order('created_at', { ascending: false });
      
      if (data) setBattles(data);
      setLoading(false);
    }
    if (tab === 'friends') loadBattles();
    else setLoading(false);
  }, [profile?.id, tab, supabase]);

  const handleCreateBattle = async () => {
    if (!profile?.id) return;
    setLoading(true);
    // Create a new random battle for demonstration
    await supabase.from('battles').insert({
      player1_id: profile.id,
      player2_id: null, // Open challenge
      status: 'pending',
      type: '1v1',
      wager: 50
    });
    // Refresh
    const { data } = await supabase
      .from('battles')
      .select('*, player1:profiles!player1_id(full_name, avatar_url, level), player2:profiles!player2_id(full_name, avatar_url, level)')
      .or(`player1_id.eq.${profile.id},player2_id.eq.${profile.id}`)
      .order('created_at', { ascending: false });
    if (data) setBattles(data);
    setLoading(false);
  };

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-bold font-mono text-black/60 hover:text-black transition-colors mb-4 border-b-2 border-transparent hover:border-black">
            <ArrowLeft size={16} strokeWidth={3} /> Dashboard
          </Link>
          <h1 className="text-3xl font-display font-bold flex items-center gap-2 text-black"><Swords size={28} strokeWidth={3} className="text-black" /> Battle Arena</h1>
          <p className="text-sm font-bold font-mono text-black/60 mt-1">Challenge bosses, compete with friends, climb the ranks</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { key: 'bosses' as const, label: 'Boss Battles', icon: Swords },
            { key: 'friends' as const, label: 'Friend Duels', icon: Users },
            { key: 'league' as const, label: 'Leagues', icon: Crown },
          ].map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-none border-2 text-xs font-bold transition-all ${
                tab === t.key ? 'bg-[var(--primary)] text-black border-black shadow-[2px_2px_0px_#111111]' : 'bg-white border-transparent text-black/60 hover:text-black hover:border-black'
              }`}>
              <t.icon size={16} strokeWidth={3} /> {t.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Boss Battles */}
          {tab === 'bosses' && (
            <motion.div key="bosses" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {bossBattles.map((boss, i) => {
                  const diffColors = DIFFICULTY_COLORS[boss.difficulty === 'legendary' ? 'hard' : boss.difficulty];
                  return (
                    <motion.div key={boss.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + i * 0.08 }}
                      whileHover={boss.unlocked ? { y: -4, scale: 1.02 } : {}}>
                      <div className={`bg-white border-2 border-black p-5 h-full relative overflow-hidden shadow-[4px_4px_0px_#111111] text-black transition-all ${!boss.unlocked ? 'opacity-40' : ''}`}>

                        <div className="relative">
                          <div className="flex items-start justify-between mb-3">
                            <motion.div animate={boss.unlocked && !boss.defeated ? { scale: [1, 1.1, 1] } : {}}
                              transition={{ duration: 2, repeat: Infinity }}
                              className="text-4xl">{boss.icon}</motion.div>
                            <div className="flex flex-col items-end gap-1">
                              <span className={`text-[9px] px-2 py-0.5 rounded-full capitalize ${diffColors.bg} ${diffColors.text}`}>
                                {boss.difficulty}
                              </span>
                              {boss.defeated && (
                                <span className="text-[9px] px-2 py-0.5 rounded-none border-2 border-black bg-[#d1ff4d] text-black flex items-center gap-0.5 font-bold shadow-[2px_2px_0px_#111111]">
                                  <Trophy size={10} strokeWidth={3} /> Defeated
                                </span>
                              )}
                            </div>
                          </div>

                          <h3 className="font-bold font-display text-lg mb-0.5">{boss.name}</h3>
                          <p className="text-xs font-mono font-bold text-black/60 mb-4">{boss.description}</p>

                          {/* HP Bar */}
                          {boss.unlocked && !boss.defeated && (
                            <div className="mb-3">
                              <div className="flex justify-between text-[9px] font-bold font-mono text-black/60 mb-1">
                                <span className="flex items-center gap-1"><Heart size={9} strokeWidth={3} className="text-[#ff6b6b]" /> BOSS HP</span>
                                <span>{boss.hp}</span>
                              </div>
                              <div className="h-2 bg-black/10 border border-black rounded-none overflow-hidden">
                                <motion.div className="h-full bg-[#ff6b6b] border-r border-black"
                                  initial={{ width: 0 }} animate={{ width: '100%' }}
                                  transition={{ duration: 1, delay: 0.3 + i * 0.1 }} />
                              </div>
                            </div>
                          )}

                          <div className="flex items-center gap-3 text-[10px] font-bold text-black/60 mb-3">
                            <span>{boss.questionCount}Q</span>
                            <span className="flex items-center gap-0.5"><Clock size={10} strokeWidth={3} /> {boss.timeLimit}m</span>
                            {boss.attempts > 0 && <span>{boss.attempts} attempts</span>}
                            {boss.bestScore !== null && <span className="text-black bg-[#d1ff4d] px-1 border border-black shadow-[1px_1px_0px_#111111]">Best: {boss.bestScore}%</span>}
                          </div>

                          <div className="flex items-center gap-3 mb-4">
                            <div className="flex items-center gap-1 text-black bg-[#b68cf2] px-1.5 py-0.5 border border-black shadow-[1px_1px_0px_#111111]">
                              <Star size={11} strokeWidth={3} /><span className="text-[10px] font-bold">+{boss.xpReward} XP</span>
                            </div>
                            <div className="flex items-center gap-1 text-black bg-[#ffda4d] px-1.5 py-0.5 border border-black shadow-[1px_1px_0px_#111111]">
                              <Coins size={11} strokeWidth={3} /><span className="text-[10px] font-bold">+{boss.coinReward}</span>
                            </div>
                          </div>

                          {boss.unlocked && !boss.defeated && (
                            <Link href="/quiz" className="w-full py-2.5 bg-black border-2 border-black rounded-none text-[var(--primary)] text-sm font-bold hover:shadow-[2px_2px_0px_#ffffff] hover:bg-black/90 transition-all flex items-center justify-center gap-2">
                              <Swords size={16} strokeWidth={3} /> Challenge Boss
                            </Link>
                          )}
                          {!boss.unlocked && (
                            <div className="text-center py-2.5 text-xs font-bold font-mono text-black/60 bg-black/5 border border-dashed border-black/20">🔒 Complete previous stages to unlock</div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {/* Friend Challenges */}
          {tab === 'friends' && (
            <motion.div key="friends" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <motion.button onClick={handleCreateBattle} disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className="w-full mb-4 py-4 bg-white border-4 border-black rounded-none shadow-[8px_8px_0px_#111111] text-black font-display font-bold text-lg flex items-center justify-center gap-2 hover:bg-[var(--primary)] transition-all disabled:opacity-50">
                {loading ? <Loader2 size={24} className="animate-spin" /> : <Zap size={24} strokeWidth={3} />} Challenge a Friend
              </motion.button>
              
              <div className="space-y-3">
                {battles.length === 0 && !loading && (
                  <div className="text-center py-10 text-black/40 font-bold font-mono uppercase tracking-widest">No active battles. Start one!</div>
                )}
                {battles.map((b, i) => {
                  const isP1 = b.player1_id === profile?.id;
                  const opponent = isP1 ? (b.player2 || { full_name: 'Open Challenge', level: '?' }) : b.player1;
                  return (
                    <motion.div key={b.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + i * 0.06 }}
                      className="bg-white border-2 border-black shadow-[4px_4px_0px_#111111] p-4 flex items-center gap-3">
                      <div className="w-12 h-12 rounded-none bg-black border-2 border-black flex items-center justify-center text-xl flex-shrink-0 shadow-[2px_2px_0px_#ffffff] text-[var(--primary)] font-bold">
                        {opponent?.full_name?.charAt(0) ?? '?'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-base font-bold text-black">{opponent.full_name}</div>
                        <div className="text-[10px] font-bold font-mono text-black/60">Wager: {b.wager} Coins · Status: <span className="uppercase">{b.status}</span></div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        {b.status === 'pending' && !isP1 && (
                          <Link href={`/battles/${b.id}`} className="px-3 py-1.5 bg-black text-[var(--primary)] border-2 border-black rounded-none text-xs font-bold hover:shadow-[2px_2px_0px_#ffffff] transition-all">Accept</Link>
                        )}
                        {b.status === 'pending' && isP1 && (
                          <span className="text-xs font-bold font-mono text-black/60 italic">Waiting...</span>
                        )}
                        {b.status === 'active' && (
                          <Link href={`/battles/${b.id}`} className="px-3 py-1.5 bg-[#ffda4d] text-black border-2 border-black rounded-none text-xs font-bold hover:shadow-[2px_2px_0px_#111111] transition-all">Play Now</Link>
                        )}
                        {b.status === 'completed' && b.winner_id === profile?.id && (
                          <div className="text-black bg-[#d1ff4d] border-2 border-black px-2 py-1 text-xs font-bold">Won! 🎉</div>
                        )}
                        {b.status === 'completed' && b.winner_id !== profile?.id && (
                          <div className="text-white bg-black border-2 border-black px-2 py-1 text-xs font-bold">Lost</div>
                        )}
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>
          )}

          {/* Leagues */}
          {tab === 'league' && (
            <motion.div key="league" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="bg-white border-4 border-black p-6 text-center mb-6 shadow-[8px_8px_0px_#111111]">
                <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 2, repeat: Infinity }}
                  className="text-7xl mb-4 drop-shadow-[4px_4px_0px_#111111]">{currentLeague.icon}</motion.div>
                <h2 className="text-3xl font-display font-bold text-black uppercase" style={{ color: currentLeague.color }}>{currentLeague.name} League</h2>
                <p className="text-sm font-bold font-mono text-black/60 mt-2 bg-black/5 inline-block px-3 py-1 border border-black/20">Rank #{currentLeague.rank} of {currentLeague.totalPlayers}</p>
                <div className="flex items-center justify-center gap-4 mt-6">
                  <div className="px-4 py-2 bg-[#d1ff4d] border-2 border-black shadow-[2px_2px_0px_#111111] rounded-none text-center">
                    <div className="text-sm font-bold text-black uppercase tracking-wider">Top {currentLeague.promotionZone}</div>
                    <div className="text-[9px] font-bold font-mono text-black/60">Promotion Zone</div>
                  </div>
                  <div className="px-4 py-2 bg-[#ff6b6b] border-2 border-black shadow-[2px_2px_0px_#111111] rounded-none text-center">
                    <div className="text-sm font-bold text-black uppercase tracking-wider">Bottom {100 - currentLeague.relegationZone}%</div>
                    <div className="text-[9px] font-bold font-mono text-black/60">Demotion Zone</div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {leagues.map((league, i) => (
                  <motion.div key={league.id} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.06 }}
                    className={`bg-white border-2 border-black shadow-[4px_4px_0px_#111111] p-4 flex items-center gap-4 ${
                      league.name === currentLeague.name ? 'bg-[var(--primary)]' : ''
                    }`}>
                    <span className="text-3xl drop-shadow-[2px_2px_0px_#111111]">{league.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xl font-bold font-display" style={{ color: league.name === currentLeague.name ? 'black' : league.color }}>{league.name}</span>
                        {league.name === currentLeague.name && (
                          <span className="text-[10px] bg-black text-white border-2 border-black px-1.5 py-0.5 rounded-none font-bold shadow-[2px_2px_0px_#ffffff]">YOU</span>
                        )}
                      </div>
                      <div className="text-xs font-bold font-mono text-black/60">{league.minXP}+ XP required</div>
                    </div>
                    {league.name === currentLeague.name && (
                      <div className="text-xl font-display font-bold text-black border-2 border-black bg-white px-2 py-1 shadow-[2px_2px_0px_#111111]">#{league.rank}</div>
                    )}
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
