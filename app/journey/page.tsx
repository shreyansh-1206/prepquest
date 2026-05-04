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
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-bold font-mono text-black/60 hover:text-black transition-colors mb-4 border-b-2 border-transparent hover:border-black">
            <ArrowLeft size={16} strokeWidth={3} /> Dashboard
          </Link>
          <h1 className="text-3xl font-display font-bold flex items-center gap-2 text-black"><Map size={28} strokeWidth={3} className="text-black" /> Placement Journey</h1>
          <p className="text-sm font-bold font-mono text-black/60 mt-1">Your path from beginner to interview-ready</p>
        </motion.div>

        {/* Journey Path */}
        <div className="relative">
          {/* Vertical connector line */}
          <div className="absolute left-8 top-0 bottom-0 w-1 bg-black" />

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
                  <div className={`absolute left-[26px] w-10 h-10 rounded-none flex items-center justify-center z-10 border-2 border-black shadow-[2px_2px_0px_#111111] ${
                    isCompleted ? 'bg-[#d1ff4d]' :
                    isCurrent ? 'bg-[var(--primary)]' :
                    'bg-white'
                  }`}>
                    {isCompleted ? <Check size={20} strokeWidth={3} className="text-black" /> :
                     isCurrent ? <span className="text-xl">{stage.icon}</span> :
                     <Lock size={16} strokeWidth={3} className="text-black/40" />}
                  </div>

                  <div className={`bg-white border-2 border-black p-5 text-black shadow-[4px_4px_0px_#111111] ${isCurrent ? 'shadow-[8px_8px_0px_#111111] border-4' : ''}`}>
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl drop-shadow-[1px_1px_0px_#111111]">{stage.icon}</span>
                          <h3 className="font-bold text-lg font-display">{stage.name}</h3>
                          {isCurrent && (
                            <span className="text-[10px] bg-black text-[var(--primary)] px-2 py-0.5 rounded-none font-bold shadow-[2px_2px_0px_#ffffff] tracking-wider">CURRENT</span>
                          )}
                        </div>
                        <p className="text-xs font-mono font-bold text-black/60 mt-1">{stage.description}</p>
                      </div>
                      <div className="flex items-center gap-1 text-xs border border-black bg-[#ffda4d] px-1.5 py-0.5 shadow-[1px_1px_0px_#111111]">
                        <Star size={11} strokeWidth={3} className="text-black" />
                        <span className="text-black font-bold">+{stage.xpReward}</span>
                      </div>
                    </div>

                    {/* Substages */}
                    <div className="space-y-1.5 mt-3">
                      {stage.substages.map((sub, si) => (
                        <button 
                          key={si} 
                          onClick={() => !sub.completed && isCurrent && completeSubstage(stage.id, si)}
                          disabled={sub.completed || !isCurrent}
                          className={`flex items-center gap-2 w-full text-left transition-all ${!sub.completed && isCurrent ? 'hover:bg-black/5 p-1' : 'p-1'}`}
                        >
                          <div className={`w-4 h-4 rounded-none border border-black flex items-center justify-center flex-shrink-0 ${
                            sub.completed ? 'bg-[#d1ff4d]' : 'bg-white'
                          }`}>
                            {sub.completed ? <Check size={10} strokeWidth={3} className="text-black" /> :
                             <div className="w-1.5 h-1.5 rounded-none bg-black/20" />}
                          </div>
                          <span className={`text-xs font-bold ${sub.completed ? 'text-black/40 line-through' : 'text-black'}`}>{sub.name}</span>
                          {!sub.completed && isCurrent && <ArrowRight size={12} strokeWidth={3} className="ml-auto text-black" />}
                        </button>
                      ))}
                    </div>

                    {/* Boss Battle Button */}
                    {stage.bossUnlocked && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
                        className="mt-4">
                        <Link href="/battles"
                          className="flex items-center justify-center gap-2 py-3 bg-[#ff6b6b] border-2 border-black rounded-none text-black text-xs font-bold hover:bg-[#ff6b6b]/90 transition-all group shadow-[2px_2px_0px_#111111] hover:shadow-[4px_4px_0px_#111111]">
                          <Swords size={16} strokeWidth={3} className="group-hover:rotate-12 transition-transform" />
                          Boss Battle Available!
                          <ChevronRight size={14} strokeWidth={3} className="group-hover:translate-x-1 transition-transform" />
                        </Link>
                      </motion.div>
                    )}

                    {/* Progress bar for current */}
                    {isCurrent && (
                      <div className="mt-3">
                        <div className="flex justify-between text-[9px] font-bold font-mono text-black/60 mb-1">
                          <span>{stage.substages.filter(s => s.completed).length}/{stage.substages.length} completed</span>
                          <span>{Math.round((stage.substages.filter(s => s.completed).length / stage.substages.length) * 100)}%</span>
                        </div>
                        <div className="h-2 border-2 border-black bg-black/5 rounded-none overflow-hidden">
                          <motion.div className="h-full border-r-2 border-black bg-[var(--primary)]"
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
