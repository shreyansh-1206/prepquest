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
  const router = useRouter();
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
      <div className="min-h-screen bg-[#f0ffd4] flex items-center justify-center">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}>
          <Trophy size={48} strokeWidth={4} className="text-black" />
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0ffd4] text-black p-4 md:p-12 font-mono">
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Header */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b-8 border-black pb-8">
          <div className="flex items-center gap-6">
            <button 
              onClick={() => router.back()} 
              className="p-4 bg-white border-4 border-black shadow-[6px_6px_0px_#000] hover:shadow-none hover:translate-x-[3px] hover:translate-y-[3px] transition-all"
            >
              <ArrowLeft size={24} strokeWidth={4} />
            </button>
            <div>
              <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter leading-none">{quiz?.title}</h1>
              <div className="flex items-center gap-3 mt-2">
                <span className="bg-black text-white px-3 py-1 text-[10px] font-black uppercase tracking-[0.2em]">Live rankings</span>
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-black/40">[SYNCHRONIZED]</span>
              </div>
            </div>
          </div>
          <div className="bg-white border-4 border-black px-8 py-4 shadow-[8px_8px_0px_#000] flex flex-col items-center">
            <span className="text-[10px] font-black uppercase text-black/40 mb-1 leading-none">Participants</span>
            <span className="text-2xl font-black uppercase leading-none">{attempts.length}</span>
          </div>
        </div>

        {/* Podium for Top 3 */}
        {attempts.length >= 1 && (
          <div className="flex items-end justify-center gap-0 md:gap-4 mb-16 pt-12">
            {/* 2nd Place */}
            {attempts.length >= 2 && (
              <PodiumItem attempt={attempts[1]} rank={2} height="h-48" color="#b68cf2" delay={0.1} />
            )}
            {/* 1st Place */}
            <PodiumItem attempt={attempts[0]} rank={1} height="h-64" color="#d1ff4d" delay={0} />
            {/* 3rd Place */}
            {attempts.length >= 3 && (
              <PodiumItem attempt={attempts[2]} rank={3} height="h-32" color="#ffda4d" delay={0.2} />
            )}
          </div>
        )}

        {/* Rankings List */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border-8 border-black shadow-[16px_16px_0px_#111111]"
        >
          <div className="p-6 border-b-8 border-black bg-black text-white flex items-center justify-between font-black uppercase tracking-[0.25em]">
            <div className="flex items-center gap-3 text-lg">
               <Users size={24} strokeWidth={4} /> All agents
            </div>
            <div className="text-xs">TOP_20_FEED</div>
          </div>
          <div className="divide-y-4 divide-black">
            {attempts.map((attempt, i) => (
              <div key={attempt.id} className="flex items-center gap-6 p-6 hover:bg-black/5 transition-all group">
                <div className="w-12 text-center text-2xl font-black text-black/20 group-hover:text-black">
                  #{i + 1}
                </div>
                <div className="w-16 h-16 border-4 border-black bg-white shadow-[4px_4px_0px_#000] flex items-center justify-center font-black text-2xl group-hover:rotate-[-5deg] transition-transform">
                  {attempt.profiles.full_name?.charAt(0) || 'U'}
                </div>
                <div className="flex-1">
                  <div className="text-xl font-black uppercase tracking-tighter group-hover:translate-x-2 transition-transform">{attempt.profiles.full_name}</div>
                  <div className="text-[11px] font-black text-black/40 flex items-center gap-3 mt-1 uppercase tracking-widest">
                    <Clock size={12} strokeWidth={3} /> {Math.floor(attempt.time_taken / 60)}m {attempt.time_taken % 60}s [EXECUTION_TIME]
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-black text-black group-hover:text-[var(--primary)] transition-colors">{attempt.score}%</div>
                  <div className="text-[10px] font-black text-black/40 uppercase tracking-[0.2em] leading-none mt-1">Accuracy</div>
                </div>
              </div>
            ))}
            {attempts.length === 0 && (
              <div className="p-20 text-center text-black/20 font-black text-2xl uppercase tracking-widest animate-pulse">Waiting for initial transmission...</div>
            )}
          </div>
        </motion.div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12 pb-20">
          <Link href="/dashboard" className="flex items-center justify-center gap-4 py-6 bg-black text-white border-4 border-black text-lg font-black uppercase tracking-[0.3em] shadow-[8px_8px_0px_#b68cf2] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
            <Home size={20} strokeWidth={4} /> Return to hub
          </Link>
          <Link href="/quiz" className="flex items-center justify-center gap-4 py-6 bg-white text-black border-4 border-black text-lg font-black uppercase tracking-[0.3em] shadow-[8px_8px_0px_#d1ff4d] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
            <BookOpen size={20} strokeWidth={4} /> Next mission
          </Link>
        </div>
      </div>
    </div>
  );
}

function PodiumItem({ attempt, rank, height, color, delay }: { attempt: Attempt, rank: number, height: string, color: string, delay: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.6, type: 'spring', damping: 15 }}
      className="flex flex-col items-center flex-1 max-w-[160px]"
    >
      <div className="relative mb-6">
        <div className="w-16 h-16 md:w-24 md:h-24 border-4 border-black bg-white shadow-[6px_6px_0px_#000] overflow-hidden flex items-center justify-center rotate-[-3deg]">
          <div className="w-full h-full flex items-center justify-center font-black text-3xl md:text-4xl text-black">
            {attempt.profiles.full_name?.charAt(0)}
          </div>
        </div>
        <div className="absolute -top-4 -right-4 w-10 h-10 border-4 border-black bg-black text-white flex items-center justify-center shadow-[4px_4px_0px_#fff] z-10">
          <Medal size={20} strokeWidth={4} />
        </div>
      </div>
      
      <div className="text-xs font-black text-center uppercase tracking-tighter w-full mb-1 bg-black text-white py-1 border-2 border-black truncate px-2">{attempt.profiles.full_name}</div>
      <div className="text-xl font-black text-black mb-4 border-b-4 border-black w-full text-center">{attempt.score}%</div>
      
      <div className={`w-full ${height} border-4 border-black shadow-[8px_8px_0px_#000] flex flex-col items-center justify-center font-black text-4xl md:text-6xl text-black/20`} style={{ backgroundColor: color }}>
        <span className="text-black/40 leading-none">#{rank}</span>
        {rank === 1 && <Trophy size={48} strokeWidth={4} className="text-black/10 mt-4" />}
      </div>
    </motion.div>
  );
}
