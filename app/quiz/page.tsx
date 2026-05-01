'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap, Lock, Star, Coins, Trophy, Clock } from 'lucide-react';
import { quizzes } from '@/lib/mock-data/questions';
import { cn } from '@/lib/cn';
import { DIFFICULTY_COLORS } from '@/lib/constants';

export default function QuizPage() {
  return (
    <div className="max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
          <Zap size={24} className="text-amber-400" /> Quiz Arena
        </h1>
        <p className="text-sm text-slate-400">Test your skills and earn XP & coins!</p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {quizzes.map((quiz, i) => {
          const diffColors = DIFFICULTY_COLORS[quiz.difficulty];
          return (
            <motion.div
              key={quiz.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              whileHover={quiz.unlocked ? { y: -4, scale: 1.02 } : {}}
            >
              {quiz.unlocked ? (
                <Link href={`/quiz/${quiz.id}`} className="block glass-card p-5 h-full group relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-purple-500/10 to-transparent rounded-bl-full" />
                  <div className="flex items-start justify-between mb-3 relative">
                    <div className={`text-[9px] px-2 py-0.5 rounded-full capitalize ${diffColors.bg} ${diffColors.text}`}>
                      {quiz.difficulty}
                    </div>
                    {quiz.bestScore !== undefined && (
                      <div className="flex items-center gap-1 text-emerald-400">
                        <Trophy size={11} />
                        <span className="text-[10px] font-bold">{quiz.bestScore}%</span>
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold text-sm mb-1">{quiz.title}</h3>
                  <div className="flex flex-wrap gap-2 text-[10px] text-slate-500 mb-3">
                    <span className="capitalize">{quiz.category}</span>
                    <span>·</span>
                    <span>{quiz.questionCount} Q</span>
                    <span>·</span>
                    <span className="flex items-center gap-0.5"><Clock size={9} /> {quiz.duration}m</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-purple-400">
                      <Star size={11} />
                      <span className="text-[10px] font-bold">+{quiz.xpReward} XP</span>
                    </div>
                    <div className="flex items-center gap-1 text-yellow-400">
                      <Coins size={11} />
                      <span className="text-[10px] font-bold">+{quiz.coinReward}</span>
                    </div>
                  </div>
                  {quiz.attempts > 0 && (
                    <div className="text-[9px] text-slate-600 mt-2">{quiz.attempts} attempt{quiz.attempts > 1 ? 's' : ''}</div>
                  )}
                </Link>
              ) : (
                <div className="glass-card p-5 h-full opacity-50 relative">
                  <div className="absolute inset-0 flex items-center justify-center z-10">
                    <div className="flex items-center gap-2 bg-slate-900/90 px-4 py-2 rounded-xl">
                      <Lock size={14} className="text-slate-400" />
                      <span className="text-xs text-slate-400">Complete study first</span>
                    </div>
                  </div>
                  <div className={`text-[9px] px-2 py-0.5 rounded-full capitalize inline-block mb-3 ${diffColors.bg} ${diffColors.text}`}>
                    {quiz.difficulty}
                  </div>
                  <h3 className="font-semibold text-sm mb-1">{quiz.title}</h3>
                  <div className="text-[10px] text-slate-500">{quiz.questionCount} questions · {quiz.duration}m</div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
