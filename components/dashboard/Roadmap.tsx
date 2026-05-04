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
      className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]"
    >
      <h3 className="text-sm font-black uppercase tracking-widest text-black mb-1">Your Roadmap</h3>
      <p className="text-[10px] font-black font-mono text-black/40 mb-6 uppercase tracking-widest">Mastery Journey Path</p>

      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[13px] top-2 bottom-2 w-1.5 bg-black" />

        <div className="space-y-6">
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
                className="flex gap-5 relative group"
              >
                {/* Dot */}
                <div className={`w-8 h-8 border-4 border-black flex items-center justify-center flex-shrink-0 z-10 transition-transform group-hover:scale-110 ${
                  isCompleted
                    ? 'bg-[#d1ff4d] shadow-[3px_3px_0px_#000]'
                    : isCurrent
                    ? 'bg-[#ffda4d] shadow-[3px_3px_0px_#000]'
                    : 'bg-white opacity-40 shadow-[3px_3px_0px_#000]'
                }`}>
                  {isCompleted ? (
                    <Check size={16} strokeWidth={4} className="text-black" />
                  ) : isCurrent ? (
                    <Circle size={10} strokeWidth={4} className="text-black fill-black" />
                  ) : (
                    <Lock size={12} strokeWidth={4} className="text-black" />
                  )}
                </div>

                {/* Content */}
                <div className={`flex-1 border-2 border-black p-3 bg-white shadow-[4px_4px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all ${isUpcoming ? 'opacity-40 grayscale' : ''}`}>
                  <div className="flex items-center gap-3 mb-1">
                    <span className={`text-xs font-black uppercase tracking-tight text-black ${isCurrent ? 'underline decoration-4 decoration-[#ffda4d]' : ''}`}>
                      {milestone.title}
                    </span>
                    {isCurrent && (
                      <span className="text-[8px] bg-black text-white px-2 py-0.5 font-black uppercase tracking-widest">
                        LIVE NOW
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] font-bold text-black/60 font-mono uppercase tracking-tight leading-tight mb-2">{milestone.description}</p>
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-1.5 bg-[var(--primary)] border-2 border-black px-1.5 py-0.5 shadow-[2px_2px_0px_#000]">
                      <Star size={10} strokeWidth={4} fill="currentColor" className="text-black" />
                      <span className="text-[9px] font-black uppercase tracking-tighter text-black">+{milestone.xpReward} XP</span>
                    </div>
                    {isCompleted && milestone.date && (
                      <span className="text-[9px] font-black font-mono text-black/40 uppercase tracking-widest">{milestone.date}</span>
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
