'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { bossBattles, BossBattle, friendChallenges, leagues, currentLeague } from '@/lib/mock-data/game';
import { Swords, Shield, Trophy, Heart, Star, Coins, Users, ChevronRight, ArrowLeft, Crown, Zap, Clock } from 'lucide-react';
import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import { DIFFICULTY_COLORS } from '@/lib/constants';

export default function BattlesPage() {
  const [tab, setTab] = useState<'bosses' | 'friends' | 'league'>('bosses');

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors mb-4">
            <ArrowLeft size={16} /> Dashboard
          </Link>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Swords size={24} className="text-rose-400" /> Battle Arena</h1>
          <p className="text-sm text-slate-400">Challenge bosses, compete with friends, climb the ranks</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { key: 'bosses' as const, label: 'Boss Battles', icon: Swords },
            { key: 'friends' as const, label: 'Friend Duels', icon: Users },
            { key: 'league' as const, label: 'Leagues', icon: Crown },
          ].map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium transition-all ${
                tab === t.key ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' : 'bg-white/5 text-slate-400 hover:bg-white/10'
              }`}>
              <t.icon size={14} /> {t.label}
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
                      <div className={`glass-card p-5 h-full relative overflow-hidden ${!boss.unlocked ? 'opacity-40' : ''}`}>
                        {/* Glow */}
                        <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-10"
                          style={{ background: boss.color }} />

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
                                <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 flex items-center gap-0.5">
                                  <Trophy size={8} /> Defeated
                                </span>
                              )}
                            </div>
                          </div>

                          <h3 className="font-bold text-sm mb-0.5">{boss.name}</h3>
                          <p className="text-[10px] text-slate-400 mb-3">{boss.description}</p>

                          {/* HP Bar */}
                          {boss.unlocked && !boss.defeated && (
                            <div className="mb-3">
                              <div className="flex justify-between text-[9px] text-slate-500 mb-1">
                                <span className="flex items-center gap-1"><Heart size={9} className="text-rose-400" /> HP</span>
                                <span>{boss.hp}</span>
                              </div>
                              <div className="h-2 bg-rose-500/10 rounded-full overflow-hidden">
                                <motion.div className="h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-500"
                                  initial={{ width: 0 }} animate={{ width: '100%' }}
                                  transition={{ duration: 1, delay: 0.3 + i * 0.1 }} />
                              </div>
                            </div>
                          )}

                          <div className="flex items-center gap-3 text-[10px] text-slate-500 mb-3">
                            <span>{boss.questionCount}Q</span>
                            <span className="flex items-center gap-0.5"><Clock size={9} /> {boss.timeLimit}m</span>
                            {boss.attempts > 0 && <span>{boss.attempts} attempts</span>}
                            {boss.bestScore !== null && <span className="text-emerald-400">Best: {boss.bestScore}%</span>}
                          </div>

                          <div className="flex items-center gap-3 mb-3">
                            <div className="flex items-center gap-1 text-purple-400">
                              <Star size={11} /><span className="text-[10px] font-bold">+{boss.xpReward} XP</span>
                            </div>
                            <div className="flex items-center gap-1 text-yellow-400">
                              <Coins size={11} /><span className="text-[10px] font-bold">+{boss.coinReward}</span>
                            </div>
                          </div>

                          {boss.unlocked && !boss.defeated && (
                            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                              className="w-full py-2.5 bg-gradient-to-r from-rose-500 to-amber-500 rounded-xl text-white text-sm font-semibold hover:shadow-lg hover:shadow-rose-500/20 transition-all flex items-center justify-center gap-2">
                              <Swords size={14} /> Challenge Boss
                            </motion.button>
                          )}
                          {!boss.unlocked && (
                            <div className="text-center py-2.5 text-xs text-slate-500">🔒 Complete previous stages to unlock</div>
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
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className="w-full mb-4 py-4 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 border border-purple-500/20 rounded-2xl text-purple-400 font-medium flex items-center justify-center gap-2 hover:border-purple-500/30 transition-all">
                <Zap size={18} /> Challenge a Friend
              </motion.button>
              <div className="space-y-3">
                {friendChallenges.map((fc, i) => (
                  <motion.div key={fc.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.06 }}
                    className="glass-card p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center text-xl flex-shrink-0">
                      {fc.challenger.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium">{fc.challenger.name}</div>
                      <div className="text-[10px] text-slate-500">Level {fc.challenger.level} · {fc.category}</div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      {fc.status === 'pending' && (
                        <button className="px-3 py-1.5 bg-purple-500/20 text-purple-400 rounded-lg text-[10px] font-medium">Accept</button>
                      )}
                      {fc.status === 'active' && (
                        <button className="px-3 py-1.5 bg-amber-500/20 text-amber-400 rounded-lg text-[10px] font-medium">Play Now</button>
                      )}
                      {fc.status === 'won' && (
                        <div>
                          <div className="text-emerald-400 text-xs font-bold">Won! 🎉</div>
                          <div className="text-[9px] text-slate-500">{fc.score?.you}-{fc.score?.them}</div>
                        </div>
                      )}
                      {fc.status === 'lost' && (
                        <div>
                          <div className="text-rose-400 text-xs font-bold">Lost</div>
                          <div className="text-[9px] text-slate-500">{fc.score?.you}-{fc.score?.them}</div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* Leagues */}
          {tab === 'league' && (
            <motion.div key="league" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
              <div className="glass-card p-6 text-center mb-6">
                <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 2, repeat: Infinity }}
                  className="text-6xl mb-3">{currentLeague.icon}</motion.div>
                <h2 className="text-xl font-bold" style={{ color: currentLeague.color }}>{currentLeague.name} League</h2>
                <p className="text-sm text-slate-400 mt-1">Rank #{currentLeague.rank} of {currentLeague.totalPlayers}</p>
                <div className="flex items-center justify-center gap-4 mt-4">
                  <div className="px-4 py-2 bg-emerald-500/10 rounded-xl text-center">
                    <div className="text-sm font-bold text-emerald-400">Top {currentLeague.promotionZone}</div>
                    <div className="text-[9px] text-slate-500">Promotion Zone</div>
                  </div>
                  <div className="px-4 py-2 bg-rose-500/10 rounded-xl text-center">
                    <div className="text-sm font-bold text-rose-400">Bottom {100 - currentLeague.relegationZone}%</div>
                    <div className="text-[9px] text-slate-500">Demotion Zone</div>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {leagues.map((league, i) => (
                  <motion.div key={league.id} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + i * 0.06 }}
                    className={`glass-card p-4 flex items-center gap-3 ${
                      league.name === currentLeague.name ? 'border-purple-500/30 bg-purple-500/5' : ''
                    }`}>
                    <span className="text-2xl">{league.icon}</span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold" style={{ color: league.color }}>{league.name}</span>
                        {league.name === currentLeague.name && (
                          <span className="text-[8px] bg-purple-500/20 text-purple-400 px-1.5 py-0.5 rounded-full font-bold">YOU</span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500">{league.minXP}+ XP required</div>
                    </div>
                    {league.name === currentLeague.name && (
                      <div className="text-xs font-bold text-purple-400">#{league.rank}</div>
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
