'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { roadmapMilestones } from '@/lib/mock-data/dashboard';
import { Check, Circle, Lock, Star } from 'lucide-react';

export default function Roadmap() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.65, duration: 0.5 }}
      className="glass-card p-5"
    >
      <h3 className="text-sm font-semibold mb-1">Your Roadmap</h3>
      <p className="text-[10px] text-slate-500 mb-4">Milestones on your prep journey</p>

      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[11px] top-2 bottom-2 w-0.5 bg-gradient-to-b from-purple-500/40 via-purple-500/20 to-white/5" />

        <div className="space-y-4">
          {roadmapMilestones.slice(0, 7).map((milestone, i) => {
            const isCompleted = milestone.status === 'completed';
            const isCurrent = milestone.status === 'current';
            const isUpcoming = milestone.status === 'upcoming';

            return (
              <motion.div
                key={milestone.id}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + i * 0.05 }}
                className="flex gap-3 relative"
              >
                {/* Dot */}
                <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 z-10 ${
                  isCompleted
                    ? 'bg-purple-500 shadow-lg shadow-purple-500/30'
                    : isCurrent
                    ? 'bg-purple-500/20 border-2 border-purple-500 animate-pulse-glow'
                    : 'bg-white/5 border border-white/10'
                }`}>
                  {isCompleted ? (
                    <Check size={12} className="text-white" />
                  ) : isCurrent ? (
                    <Circle size={8} className="text-purple-400 fill-purple-400" />
                  ) : (
                    <Lock size={8} className="text-slate-600" />
                  )}
                </div>

                {/* Content */}
                <div className={`flex-1 pb-1 ${isUpcoming ? 'opacity-50' : ''}`}>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-medium ${isCurrent ? 'text-purple-400' : ''}`}>
                      {milestone.title}
                    </span>
                    {isCurrent && (
                      <span className="text-[8px] bg-purple-500/20 text-purple-400 px-1.5 py-0.5 rounded-full font-medium">
                        IN PROGRESS
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5">{milestone.description}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <Star size={9} className="text-amber-400" />
                    <span className="text-[9px] text-amber-400 font-medium">+{milestone.xpReward} XP</span>
                    {isCompleted && milestone.date && (
                      <span className="text-[9px] text-slate-600 ml-2">{milestone.date}</span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
