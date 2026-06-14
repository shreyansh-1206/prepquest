'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Check, Lock, Star, ArrowLeft, Map, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import { useGame } from '@/lib/context/GameContext';

export default function JourneyPage() {
  const { journey, completeSubstage } = useGame();

  return (
    <AppShell>
      <div className="max-w-3xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-semibold mb-3 transition-colors"
            style={{ color: 'var(--color-text-secondary)' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--color-primary)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-secondary)'}>
            <ArrowLeft size={14} /> Back to Dashboard
          </Link>
          <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
            <Map size={24} style={{ color: 'var(--color-primary)' }} /> PrepQuest Road
          </h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Complete stages to unlock advanced mock challenges and earn rewards</p>
        </motion.div>

        {/* Journey Path */}
        <div className="relative">
          {/* Vertical connector line */}
          <div className="absolute left-6 top-0 bottom-0 w-0.5" style={{ background: 'var(--color-border)' }} />

          <div className="space-y-6">
            {journey.map((stage, i) => {
              const isCompleted = stage.status === 'completed';
              const isCurrent = stage.status === 'current';
              const isLocked = stage.status === 'locked';

              return (
                <motion.div key={stage.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className={`relative pl-14 ${isLocked ? 'opacity-50' : ''}`}
                >
                  {/* Stage node */}
                  <div className="absolute left-[13px] w-8 h-8 rounded-full flex items-center justify-center z-10 border text-white shadow-sm" style={{
                    background: isCompleted ? 'var(--color-success)' : isCurrent ? 'var(--color-primary)' : 'var(--color-surface)',
                    borderColor: isCompleted ? 'var(--color-success)' : isCurrent ? 'var(--color-primary)' : 'var(--color-border)',
                  }}>
                    {isCompleted ? <Check size={14} /> :
                     isCurrent ? <span className="text-sm">{stage.icon}</span> :
                     <Lock size={12} style={{ color: 'var(--color-text-muted)' }} />}
                  </div>

                  <div className="p-5" style={{
                    background: 'var(--color-surface)',
                    borderRadius: 'var(--radius-xl)',
                    border: `1px solid ${isCurrent ? 'var(--color-primary)' : 'var(--color-border)'}`,
                    boxShadow: isCurrent ? 'var(--shadow-3)' : 'var(--shadow-2)'
                  }}>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{stage.icon}</span>
                          <h3 className="font-bold text-base" style={{ color: 'var(--color-text-primary)' }}>{stage.name}</h3>
                          {isCurrent && (
                            <span className="text-[9px] font-bold px-2 py-0.5 uppercase tracking-wider" style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)', borderRadius: 'var(--radius-full)' }}>Current</span>
                          )}
                        </div>
                        <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>{stage.description}</p>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5" style={{ background: 'rgba(245,158,11,0.1)', color: '#D97706', borderRadius: 'var(--radius-full)' }}>
                        <Star size={10} />
                        <span>+{stage.xpReward} XP</span>
                      </div>
                    </div>

                    {/* Substages */}
                    <div className="space-y-1.5 mt-4">
                      {stage.substages.map((sub, si) => (
                        <button 
                          key={si} 
                          onClick={() => !sub.completed && isCurrent && completeSubstage(stage.id, si)}
                          disabled={sub.completed || !isCurrent}
                          className="flex items-center gap-2 w-full text-left p-1.5 transition-colors duration-150 rounded-lg hover:bg-slate-50 disabled:hover:bg-transparent"
                        >
                          <div className="w-4 h-4 rounded-md border flex items-center justify-center flex-shrink-0" style={{
                            background: sub.completed ? 'var(--color-success)' : 'transparent',
                            borderColor: sub.completed ? 'var(--color-success)' : 'var(--color-border)',
                            color: 'white'
                          }}>
                            {sub.completed ? <Check size={10} /> : null}
                          </div>
                          <span className="text-xs font-semibold" style={{
                            color: sub.completed ? 'var(--color-text-muted)' : 'var(--color-text-primary)',
                            textDecoration: sub.completed ? 'line-through' : 'none'
                          }}>{sub.name}</span>
                          {!sub.completed && isCurrent && <ArrowRight size={12} className="ml-auto" style={{ color: 'var(--color-text-muted)' }} />}
                        </button>
                      ))}
                    </div>

                    {/* Progress bar for current */}
                    {isCurrent && (
                      <div className="mt-4 pt-3 border-t" style={{ borderColor: 'var(--color-border)' }}>
                        <div className="flex justify-between text-[10px] font-semibold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
                          <span>{stage.substages.filter(s => s.completed).length}/{stage.substages.length} Completed</span>
                          <span>{Math.round((stage.substages.filter(s => s.completed).length / stage.substages.length) * 100)}%</span>
                        </div>
                        <div className="h-1.5 bg-slate-100 overflow-hidden" style={{ borderRadius: 'var(--radius-full)' }}>
                          <motion.div className="h-full" style={{ background: 'var(--color-primary)' }}
                            initial={{ width: 0 }}
                            animate={{ width: `${(stage.substages.filter(s => s.completed).length / stage.substages.length) * 100}%` }}
                            transition={{ duration: 0.5, ease: 'easeOut' }} />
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
