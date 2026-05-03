'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Check, Lock, Swords, Star, ChevronRight, ArrowLeft, Map, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import { useGame } from '@/lib/context/GameContext';
import { useUser } from '@/lib/context/UserContext';

export default function JourneyPage() {
  const { journey, completeSubstage } = useGame();
  const { profile } = useUser();

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors mb-4">
            <ArrowLeft size={16} /> Dashboard
          </Link>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Map size={24} className="text-amber-400" /> Placement Journey</h1>
          <p className="text-sm text-slate-400">Your path from beginner to interview-ready</p>
        </motion.div>

        {/* Journey Path */}
        <div className="relative">
          {/* Vertical connector line */}
          <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-emerald-500 via-purple-500 to-white/5" />

          <div className="space-y-6">
            {journey.map((stage, i) => {
              const isCompleted = stage.status === 'completed';
              const isCurrent = stage.status === 'current';
              const isLocked = stage.status === 'locked';

              return (
                <motion.div key={stage.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.1, duration: 0.5 }}
                  className={`relative pl-16 ${isLocked ? 'opacity-40' : ''}`}
                >
                  {/* Stage node */}
                  <div className={`absolute left-4 w-9 h-9 rounded-full flex items-center justify-center z-10 border-2 ${
                    isCompleted ? 'bg-emerald-500 border-emerald-400 shadow-lg shadow-emerald-500/30' :
                    isCurrent ? 'bg-purple-500/20 border-purple-500 animate-pulse-glow' :
                    'bg-slate-800 border-slate-600'
                  }`}>
                    {isCompleted ? <Check size={16} className="text-white" /> :
                     isCurrent ? <span className="text-lg">{stage.icon}</span> :
                     <Lock size={14} className="text-slate-500" />}
                  </div>

                  <div className={`glass-card p-5 ${isCurrent ? 'border-purple-500/30 shadow-lg shadow-purple-500/10' : ''}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{stage.icon}</span>
                          <h3 className="font-semibold">{stage.name}</h3>
                          {isCurrent && (
                            <span className="text-[8px] bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full font-bold">CURRENT</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 mt-0.5">{stage.description}</p>
                      </div>
                      <div className="flex items-center gap-1 text-xs">
                        <Star size={11} className="text-amber-400" />
                        <span className="text-amber-400 font-bold">+{stage.xpReward}</span>
                      </div>
                    </div>

                    {/* Substages */}
                    <div className="space-y-1.5 mt-3">
                      {stage.substages.map((sub, si) => (
                        <button 
                          key={si} 
                          onClick={() => !sub.completed && isCurrent && completeSubstage(stage.id, si)}
                          disabled={sub.completed || !isCurrent}
                          className={`flex items-center gap-2 w-full text-left transition-all ${!sub.completed && isCurrent ? 'hover:bg-white/5 p-1 rounded-lg' : ''}`}
                        >
                          <div className={`w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 ${
                            sub.completed ? 'bg-emerald-500/20' : 'bg-white/5'
                          }`}>
                            {sub.completed ? <Check size={9} className="text-emerald-400" /> :
                             <div className="w-1.5 h-1.5 rounded-full bg-slate-600" />}
                          </div>
                          <span className={`text-xs ${sub.completed ? 'text-slate-300 line-through' : 'text-slate-400'}`}>{sub.name}</span>
                          {!sub.completed && isCurrent && <ArrowRight size={10} className="ml-auto text-slate-600" />}
                        </button>
                      ))}
                    </div>

                    {/* Boss Battle Button */}
                    {stage.bossUnlocked && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
                        className="mt-4">
                        <Link href="/battles"
                          className="flex items-center justify-center gap-2 py-2.5 bg-gradient-to-r from-rose-500/20 to-amber-500/20 border border-rose-500/20 rounded-xl text-rose-400 text-xs font-medium hover:bg-rose-500/25 transition-all group">
                          <Swords size={14} className="group-hover:rotate-12 transition-transform" />
                          Boss Battle Available!
                          <ChevronRight size={12} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                      </motion.div>
                    )}

                    {/* Progress bar for current */}
                    {isCurrent && (
                      <div className="mt-3">
                        <div className="flex justify-between text-[9px] text-slate-500 mb-1">
                          <span>{stage.substages.filter(s => s.completed).length}/{stage.substages.length} completed</span>
                          <span>{Math.round((stage.substages.filter(s => s.completed).length / stage.substages.length) * 100)}%</span>
                        </div>
                        <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                          <motion.div className="h-full rounded-full" style={{ background: stage.color }}
                            initial={{ width: 0 }}
                            animate={{ width: `${(stage.substages.filter(s => s.completed).length / stage.substages.length) * 100}%` }}
                            transition={{ duration: 1, ease: 'easeOut' }} />
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
