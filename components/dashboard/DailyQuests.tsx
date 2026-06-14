'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { dailyQuests } from '@/lib/mock-data/game';
import { Check, Clock, Zap } from 'lucide-react';

export default function DailyQuests() {
  const completed = dailyQuests.filter(q => q.completed).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, duration: 0.5 }}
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
          <div className="w-8 h-8 flex items-center justify-center" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-sm)' }}>
            <Zap size={16} style={{ color: 'var(--color-primary)' }} />
          </div>
          <div>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Daily Quests</h3>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{completed}/{dailyQuests.length} completed</p>
          </div>
        </div>
        <div
          className="flex items-center gap-1.5 px-2.5 py-1"
          style={{
            background: 'rgba(245,158,11,0.08)',
            borderRadius: 'var(--radius-full)',
            border: '1px solid rgba(245,158,11,0.2)',
          }}
        >
          <Clock size={11} style={{ color: '#F59E0B' }} />
          <span className="text-xs font-medium" style={{ color: '#B45309' }}>8h left</span>
        </div>
      </div>

      {/* Quest List */}
      <div className="space-y-3">
        {dailyQuests.map((quest, i) => (
          <motion.div
            key={quest.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 + i * 0.04 }}
            className="flex items-start gap-3 p-3"
            style={{
              background: quest.completed ? 'rgba(34,197,94,0.05)' : 'var(--color-surface-secondary)',
              borderRadius: 'var(--radius-lg)',
              border: `1px solid ${quest.completed ? 'rgba(34,197,94,0.2)' : 'var(--color-border)'}`,
            }}
          >
            {/* Quest Icon */}
            <div
              className="w-9 h-9 flex items-center justify-center text-lg flex-shrink-0"
              style={{
                background: quest.completed ? 'rgba(34,197,94,0.1)' : 'var(--color-surface)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border)',
              }}
            >
              {quest.icon}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-xs font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>
                  {quest.title}
                </span>
                {quest.completed && (
                  <div className="w-4 h-4 flex items-center justify-center flex-shrink-0" style={{ background: 'var(--color-success)', borderRadius: 'var(--radius-full)' }}>
                    <Check size={9} className="text-white" />
                  </div>
                )}
              </div>
              <p className="text-xs mb-2" style={{ color: 'var(--color-text-muted)' }}>{quest.description}</p>

              {/* Progress bar */}
              {!quest.completed && (
                <div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-border)' }}>
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: 'var(--color-primary)' }}
                      initial={{ width: 0 }}
                      animate={{ width: `${(quest.progress / quest.target) * 100}%` }}
                      transition={{ duration: 0.8, delay: 0.3 + i * 0.04 }}
                    />
                  </div>
                  <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>{quest.progress}/{quest.target}</p>
                </div>
              )}
            </div>

            {/* Rewards */}
            <div className="flex flex-col gap-1 flex-shrink-0 text-right">
              <span className="text-xs font-medium" style={{ color: 'var(--color-primary)', background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-full)', padding: '2px 8px' }}>
                +{quest.xpReward} XP
              </span>
              <span className="text-xs font-medium" style={{ color: '#16A34A', background: 'rgba(34,197,94,0.08)', borderRadius: 'var(--radius-full)', padding: '2px 8px' }}>
                +{quest.coinReward} 🪙
              </span>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
