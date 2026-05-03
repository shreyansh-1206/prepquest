'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Zap, Star, Coins, Trophy, Clock, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { DIFFICULTY_COLORS } from '@/lib/constants';
import type { Quiz, QuizAttempt } from '@/lib/supabase/types';

type QuizWithStats = Quiz & {
  bestScore?: number;
  attemptsCount: number;
};

export default function QuizPage() {
  const { user } = useUser();
  const supabase = createClient();
  const [quizzes, setQuizzes] = useState<QuizWithStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) return;
      
      // Fetch active quizzes
      const { data: quizData } = await supabase
        .from('quizzes')
        .select('*')
        .eq('status', 'active');
        
      // Fetch user attempts
      const { data: attemptsData } = await supabase
        .from('quiz_attempts')
        .select('*')
        .eq('student_id', user.id);

      if (quizData) {
        const attempts = (attemptsData || []) as QuizAttempt[];
        const enrichedQuizzes = quizData.map(quiz => {
          const quizAttempts = attempts.filter(a => a.quiz_id === quiz.id);
          let bestScore = undefined;
          if (quizAttempts.length > 0) {
            // calculate best percentage
            const best = Math.max(...quizAttempts.map(a => (a.score / Math.max(1, a.answers?.length || 1)) * 100));
            bestScore = Math.round(best);
          }
          return {
            ...quiz,
            bestScore,
            attemptsCount: quizAttempts.length
          };
        });
        setQuizzes(enrichedQuizzes);
      }
      setLoading(false);
    }
    load();
  }, [user, supabase]);

  return (
    <div className="max-w-4xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl font-bold mb-1 flex items-center gap-2">
          <Zap size={24} className="text-amber-400" /> Quiz Arena
        </h1>
        <p className="text-sm text-slate-400">Test your skills and earn XP & coins!</p>
      </motion.div>

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="animate-spin text-cyan-400" size={32} /></div>
      ) : quizzes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quizzes.map((quiz, i) => {
            const diffColors = DIFFICULTY_COLORS[quiz.difficulty] || DIFFICULTY_COLORS.medium;
            return (
              <motion.div
                key={quiz.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                whileHover={{ y: -4, scale: 1.02 }}
              >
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
                    <span className="flex items-center gap-0.5"><Clock size={9} /> {quiz.duration}m</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-purple-400">
                      <Star size={11} />
                      <span className="text-[10px] font-bold">+{quiz.xp_reward} XP</span>
                    </div>
                    <div className="flex items-center gap-1 text-yellow-400">
                      <Coins size={11} />
                      <span className="text-[10px] font-bold">+{quiz.coin_reward}</span>
                    </div>
                  </div>
                  {quiz.attemptsCount > 0 && (
                    <div className="text-[9px] text-slate-600 mt-2">{quiz.attemptsCount} attempt{quiz.attemptsCount > 1 ? 's' : ''}</div>
                  )}
                </Link>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 glass-card rounded-xl">
          <p className="text-slate-400 mb-2">No active quizzes found.</p>
          <p className="text-xs text-slate-500">Admins can create live quizzes using the AI Quiz Builder.</p>
        </div>
      )}
    </div>
  );
}
