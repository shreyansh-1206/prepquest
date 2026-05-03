'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { 
  Trophy, Users, Target, Clock, ArrowLeft, 
  Search, Medal, ChevronRight, Home, BookOpen
} from 'lucide-react';
import Link from 'next/link';

type Attempt = {
  id: string;
  score: number;
  time_taken: number;
  created_at: string;
  profiles: {
    full_name: string;
    avatar_url: string | null;
  };
};

export default function StudentLeaderboardPage() {
  const { quizId } = useParams();
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [quiz, setQuiz] = useState<any>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);

  useEffect(() => {
    async function fetchData() {
      if (!quizId) return;

      const [quizRes, attemptsRes] = await Promise.all([
        supabase.from('quizzes').select('*').eq('id', quizId).single(),
        supabase.from('quiz_attempts')
          .select('*, profiles(full_name, avatar_url)')
          .eq('quiz_id', quizId)
          .order('score', { ascending: false })
          .order('time_taken', { ascending: true })
          .limit(20)
      ]);

      if (quizRes.data) setQuiz(quizRes.data);
      if (attemptsRes.data) setAttempts(attemptsRes.data as unknown as Attempt[]);
      setLoading(false);
    }

    fetchData();
  }, [quizId, supabase]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080915] flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-purple-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080915] text-white p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link href={`/quiz/${quizId}`} className="p-2 bg-white/5 rounded-xl text-slate-400 hover:text-white transition-colors">
            <ArrowLeft size={20} />
          </Link>
          <div className="text-center">
            <h1 className="text-xl font-bold">{quiz?.title} Leaderboard</h1>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Global Rankings</p>
          </div>
          <div className="w-10" /> {/* Spacer */}
        </div>

        {/* Podium for Top 3 */}
        {attempts.length >= 3 && (
          <div className="flex items-end justify-center gap-2 md:gap-4 mb-12 h-48">
            {/* 2nd Place */}
            <PodiumItem attempt={attempts[1]} rank={2} height="h-32" color="bg-slate-400" delay={0.1} />
            {/* 1st Place */}
            <PodiumItem attempt={attempts[0]} rank={1} height="h-40" color="bg-amber-400" delay={0} />
            {/* 3rd Place */}
            <PodiumItem attempt={attempts[2]} rank={3} height="h-28" color="bg-orange-400" delay={0.2} />
          </div>
        )}

        {/* Rankings List */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card overflow-hidden"
        >
          <div className="p-4 border-b border-white/5 flex items-center gap-2 font-bold text-sm">
            <Users size={16} className="text-cyan-400" /> All Participants
          </div>
          <div className="divide-y divide-white/5">
            {attempts.map((attempt, i) => (
              <div key={attempt.id} className="flex items-center gap-4 p-4 hover:bg-white/[0.02] transition-colors">
                <div className="w-6 text-center text-xs font-bold text-slate-500">
                  {i + 1}
                </div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center font-bold text-sm text-purple-400 border border-white/5">
                  {attempt.profiles.full_name?.charAt(0) || 'U'}
                </div>
                <div className="flex-1">
                  <div className="text-sm font-bold">{attempt.profiles.full_name}</div>
                  <div className="text-[10px] text-slate-500 flex items-center gap-2">
                    <Clock size={10} /> {Math.floor(attempt.time_taken / 60)}m {attempt.time_taken % 60}s
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-cyan-400">{attempt.score}%</div>
                  <div className="text-[9px] text-slate-600 uppercase tracking-tighter">Score</div>
                </div>
              </div>
            ))}
            {attempts.length === 0 && (
              <div className="p-12 text-center text-slate-500 italic">No one has taken this quiz yet. Be the first!</div>
            )}
          </div>
        </motion.div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 mt-8">
          <Link href="/dashboard" className="flex items-center justify-center gap-2 py-3 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-medium text-slate-400 transition-all">
            <Home size={16} /> Home
          </Link>
          <Link href="/quiz" className="flex items-center justify-center gap-2 py-3 bg-purple-500/10 hover:bg-purple-500/20 rounded-xl text-sm font-medium text-purple-400 transition-all border border-purple-500/20">
            <BookOpen size={16} /> More Quizzes
          </Link>
        </div>
      </div>
    </div>
  );
}

function PodiumItem({ attempt, rank, height, color, delay }: { attempt: Attempt, rank: number, height: string, color: string, delay: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, type: 'spring' }}
      className="flex flex-col items-center flex-1 max-w-[120px]"
    >
      <div className="relative mb-2">
        <div className="w-12 h-12 md:w-16 md:h-16 rounded-full border-2 border-white/10 overflow-hidden bg-white/5">
          <div className="w-full h-full flex items-center justify-center font-bold text-xl text-white/50">
            {attempt.profiles.full_name?.charAt(0)}
          </div>
        </div>
        <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full ${color} flex items-center justify-center shadow-lg`}>
          <Medal size={14} className="text-white" />
        </div>
      </div>
      <div className="text-[10px] md:text-xs font-bold text-center truncate w-full mb-1">{attempt.profiles.full_name}</div>
      <div className="text-[10px] font-bold text-cyan-400 mb-2">{attempt.score}%</div>
      <div className={`w-full ${height} ${color} rounded-t-xl opacity-20 flex items-center justify-center font-bold text-2xl text-white/40`}>
        {rank}
      </div>
    </motion.div>
  );
}
