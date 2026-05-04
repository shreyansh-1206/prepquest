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
        <h1 className="text-3xl font-display font-bold mb-1 flex items-center gap-2 text-black">
          <Zap size={28} strokeWidth={3} className="text-black" /> Quiz Arena
        </h1>
        <p className="text-sm font-bold font-mono text-black/60 mt-1">Test your skills and earn XP & coins!</p>
      </motion.div>

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="animate-spin text-black" size={32} /></div>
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
                <Link href={`/quiz/${quiz.id}`} className="block bg-white border-2 border-black shadow-[4px_4px_0px_#111111] hover:shadow-[6px_6px_0px_#111111] p-5 h-full group relative overflow-hidden transition-all text-black">
                  <div className="flex items-start justify-between mb-4 relative">
                    <div className={`text-[9px] px-2 py-0.5 rounded-none border-2 border-black font-bold uppercase shadow-[2px_2px_0px_#111111] ${diffColors.bg} ${diffColors.text}`}>
                      {quiz.difficulty}
                    </div>
                    {quiz.bestScore !== undefined && (
                      <div className="flex items-center gap-1 text-black bg-[#d1ff4d] px-1 border border-black shadow-[1px_1px_0px_#111111]">
                        <Trophy size={11} strokeWidth={3} />
                        <span className="text-[10px] font-bold">{quiz.bestScore}%</span>
                      </div>
                    )}
                  </div>
                  <h3 className="font-bold text-lg font-display mb-1">{quiz.title}</h3>
                  <div className="flex flex-wrap gap-2 text-[10px] font-bold font-mono text-black/60 mb-4">
                    <span className="capitalize">{quiz.category}</span>
                    <span>·</span>
                    <span className="flex items-center gap-0.5"><Clock size={9} /> {quiz.duration}m</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-black bg-[#b68cf2] px-1.5 py-0.5 border border-black shadow-[1px_1px_0px_#111111]">
                      <Star size={11} strokeWidth={3} />
                      <span className="text-[10px] font-bold">+{quiz.xp_reward} XP</span>
                    </div>
                    <div className="flex items-center gap-1 text-black bg-[#ffda4d] px-1.5 py-0.5 border border-black shadow-[1px_1px_0px_#111111]">
                      <Coins size={11} strokeWidth={3} />
                      <span className="text-[10px] font-bold">+{quiz.coin_reward}</span>
                    </div>
                  </div>
                  {quiz.attemptsCount > 0 && (
                    <div className="text-[9px] font-bold font-mono text-black/40 mt-3">{quiz.attemptsCount} attempt{quiz.attemptsCount > 1 ? 's' : ''}</div>
                  )}
                </Link>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 bg-white border-4 border-dashed border-black/20 rounded-none">
          <p className="font-bold font-mono text-black/60 mb-2">No active quizzes found.</p>
          <p className="text-xs font-bold font-mono text-black/40">Admins can create live quizzes using the AI Quiz Builder.</p>
        </div>
      )}
    </div>
  );
}
