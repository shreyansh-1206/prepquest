'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { 
  Trophy, Users, Clock, ArrowLeft, 
  Medal, Home, BookOpen, Loader2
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

      const { data: quizData } = await supabase.from('quizzes').select('*').eq('id', quizId).maybeSingle();
      if (quizData) setQuiz(quizData);

      const { data: rawAttempts } = await supabase.from('quiz_attempts')
        .select('*')
        .eq('quiz_id', quizId)
        .order('score', { ascending: false })
        .order('time_taken', { ascending: true })
        .limit(20);

      if (rawAttempts && rawAttempts.length > 0) {
        const studentIds = Array.from(new Set(rawAttempts.map((a: any) => a.student_id).filter(Boolean)));
        const profileMap = new Map<string, any>();

        if (studentIds.length > 0) {
          const { data: profs } = await supabase
            .from('profiles')
            .select('id, full_name, avatar_url')
            .in('id', studentIds);

          if (profs) {
            profs.forEach((p: any) => profileMap.set(p.id, p));
          }
        }

        const merged: Attempt[] = rawAttempts.map((a: any) => ({
          id: a.id,
          score: a.score,
          time_taken: a.time_taken || 0,
          created_at: a.completed_at || a.created_at,
          profiles: profileMap.get(a.student_id) || {
            full_name: 'Candidate',
            avatar_url: null
          }
        }));

        setAttempts(merged);
      } else {
        setAttempts([]);
      }

      setLoading(false);
    }

    fetchData();
  }, [quizId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="animate-spin text-primary" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 p-4 md:p-12">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => router.back()} 
              className="p-3 transition-colors"
              style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-1)', color: 'var(--color-text-secondary)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--color-surface)'}
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>{quiz?.title}</h1>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold px-2 py-0.5 uppercase tracking-wider" style={{ background: 'rgba(34,197,94,0.1)', color: 'var(--color-success)', borderRadius: 'var(--radius-full)' }}>Live Rankings</span>
                <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>Synchronized</span>
              </div>
            </div>
          </div>
          <div className="px-5 py-2.5 text-right" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-1)' }}>
            <span className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: 'var(--color-text-muted)' }}>Participants</span>
            <span className="text-xl font-bold" style={{ color: 'var(--color-text-primary)' }}>{attempts.length}</span>
          </div>
        </div>

        {/* Podium for Top 3 */}
        {attempts.length >= 1 && (
          <div className="flex items-end justify-center gap-3 md:gap-6 pt-12 pb-6">
            {/* 2nd Place */}
            {attempts.length >= 2 && (
              <PodiumItem attempt={attempts[1]} rank={2} height="h-32" color="#ECECFE" delay={0.1} />
            )}
            {/* 1st Place */}
            <PodiumItem attempt={attempts[0]} rank={1} height="h-44" color="var(--color-primary-subtle)" delay={0} />
            {/* 3rd Place */}
            {attempts.length >= 3 && (
              <PodiumItem attempt={attempts[2]} rank={3} height="h-24" color="#FEF3C7" delay={0.2} />
            )}
          </div>
        )}

        {/* Rankings List */}
        <motion.div 
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6"
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}
        >
          <div className="flex items-center justify-between pb-4 mb-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
            <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
               <Users size={18} style={{ color: 'var(--color-primary)' }} /> All Enrolled Candidates
            </div>
            <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Top 20 Leaderboard</span>
          </div>
          
          <div className="space-y-2.5">
            {attempts.map((attempt, i) => (
              <div key={attempt.id} className="flex items-center gap-4 p-4 transition-colors"
                style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                <div className="w-8 text-center text-sm font-bold" style={{ color: 'var(--color-text-muted)' }}>
                  #{i + 1}
                </div>
                <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white shadow-sm"
                  style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))' }}>
                  {attempt.profiles.full_name?.charAt(0) || 'U'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>{attempt.profiles.full_name}</div>
                  <div className="text-[10px] flex items-center gap-1.5 mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                    <Clock size={11} /> {Math.floor(attempt.time_taken / 60)}m {attempt.time_taken % 60}s execution time
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>{attempt.score}%</div>
                  <div className="text-[9px] uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>Accuracy</div>
                </div>
              </div>
            ))}
            {attempts.length === 0 && (
              <div className="py-12 text-center text-xs" style={{ color: 'var(--color-text-muted)' }}>Waiting for initial candidates...</div>
            )}
          </div>
        </motion.div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link href="/dashboard" className="px-6 py-4 text-center font-semibold text-sm transition-colors border"
            style={{ background: 'var(--color-surface)', borderColor: 'var(--color-border)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-1)' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--color-surface)'}>
            <div className="flex items-center justify-center gap-2"><Home size={16} /> Return to Dashboard</div>
          </Link>
          <Link href="/quiz" className="btn-primary px-6 py-4 text-center font-semibold text-sm">
            <div className="flex items-center justify-center gap-2"><BookOpen size={16} /> Next Challenge</div>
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
      transition={{ delay, duration: 0.5, type: 'spring', damping: 20 }}
      className="flex flex-col items-center flex-1 max-w-[140px]"
    >
      <div className="relative mb-4">
        <div className="w-16 h-16 rounded-full overflow-hidden flex items-center justify-center text-white font-bold text-lg shadow-md"
          style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))' }}>
          {attempt.profiles.full_name?.charAt(0)}
        </div>
        <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center shadow-sm z-10 border-2 border-white">
          <Medal size={14} />
        </div>
      </div>
      
      <div className="text-xs font-semibold text-center truncate w-full mb-0.5" style={{ color: 'var(--color-text-primary)' }}>{attempt.profiles.full_name}</div>
      <div className="text-sm font-bold mb-3" style={{ color: 'var(--color-primary)' }}>{attempt.score}%</div>
      
      <div className={`w-full ${height} flex flex-col items-center justify-center rounded-2xl shadow-inner relative`} style={{ backgroundColor: color }}>
        <span className="text-slate-500 font-bold text-base">#{rank}</span>
        {rank === 1 && <Trophy size={20} className="text-amber-500 mt-2" />}
      </div>
    </motion.div>
  );
}
