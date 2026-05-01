'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { weakTopics } from '@/lib/mock-data/dashboard';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function WeakTopics() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.6, duration: 0.5 }}
      className="glass-card p-5"
    >
      <div className="flex items-center gap-2 mb-1">
        <AlertTriangle size={14} className="text-amber-400" />
        <h3 className="text-sm font-semibold">Weak Topics</h3>
      </div>
      <p className="text-[10px] text-slate-500 mb-3">Areas that need more practice</p>

      <div className="space-y-3">
        {weakTopics.map((topic, i) => (
          <motion.div
            key={topic.topic}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.65 + i * 0.05 }}
          >
            <div className="flex items-center justify-between mb-1">
              <div>
                <span className="text-xs font-medium">{topic.topic}</span>
                <span className="text-[9px] text-slate-600 ml-1.5">({topic.category})</span>
              </div>
              <span className={`text-[10px] font-bold ${
                topic.score < 40 ? 'text-rose-400' : topic.score < 55 ? 'text-amber-400' : 'text-cyan-400'
              }`}>
                {topic.score}%
              </span>
            </div>
            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
              <motion.div
                className={`h-full rounded-full ${
                  topic.score < 40 ? 'bg-rose-500' : topic.score < 55 ? 'bg-amber-500' : 'bg-cyan-500'
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${topic.score}%` }}
                transition={{ duration: 0.8, delay: 0.7 + i * 0.05 }}
              />
            </div>
            <div className="text-[9px] text-slate-600 mt-0.5">
              {topic.correctAnswers}/{topic.totalQuestions} correct
            </div>
          </motion.div>
        ))}
      </div>

      <Link
        href="/practice"
        className="flex items-center justify-center gap-1.5 mt-4 py-2 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-400 text-[11px] font-medium hover:bg-amber-500/15 transition-colors"
      >
        Practice Weak Areas <ArrowRight size={12} />
      </Link>
    </motion.div>
  );
}
