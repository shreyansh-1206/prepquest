'use client';

import React, { useEffect, useState } from 'react';
import WelcomeBanner from '@/components/dashboard/WelcomeBanner';
import StatsBar from '@/components/dashboard/StatsBar';
import QuickActions from '@/components/dashboard/QuickActions';
import ActivityHeatmap from '@/components/dashboard/ActivityHeatmap';
import WeakTopics from '@/components/dashboard/WeakTopics';
import StreakTracker from '@/components/dashboard/StreakTracker';
import Leaderboard from '@/components/dashboard/Leaderboard';
import DailyQuests from '@/components/dashboard/DailyQuests';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { motion } from 'framer-motion';
import { Clock, Zap, ChevronRight, PlayCircle } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { QuizAttempt } from '@/lib/supabase/types';

export default function DashboardPage() {
  const { user } = useUser();
  const supabase = createClient();
  const [recentAttempts, setRecentAttempts] = useState<(QuizAttempt & { quizzes: { title: string } })[]>([]);
  const [loading, setLoading] = useState(true);
  const [joinCode, setJoinCode] = useState('');
  const router = useRouter();

  useEffect(() => {
    async function load() {
      if (!user) return;

      const { data } = await supabase
        .from('quiz_attempts')
        .select('*, quizzes(title)')
        .eq('student_id', user.id)
        .order('completed_at', { ascending: false })
        .limit(5);

      if (data) setRecentAttempts(data as unknown as (QuizAttempt & { quizzes: { title: string } })[]);
      setLoading(false);
    }
    load();
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-10">
      {/* Welcome Banner */}
      <WelcomeBanner />

      {/* Stats Grid */}
      <StatsBar />

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left — larger column */}
        <div className="lg:col-span-2 space-y-6">
          <QuickActions />
          <ActivityHeatmap />
          <DailyQuests />
        </div>

        {/* Right — sidebar column */}
        <div className="space-y-6">
          {/* Live Arena Join */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            style={{
              background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent) 100%)',
              borderRadius: 'var(--radius-xl)',
              padding: '24px',
              boxShadow: 'var(--shadow-primary)',
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <Zap size={16} className="text-white" />
              <h3 className="text-sm font-semibold text-white">Live Arena</h3>
              <span
                className="text-xs font-medium px-2 py-0.5 ml-auto"
                style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 'var(--radius-full)', color: 'white' }}
              >
                Live
              </span>
            </div>
            <p className="text-xs text-white/70 mb-4">Enter the 8-digit session code from your mentor to join a live quiz.</p>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={8}
                placeholder="Enter code..."
                value={joinCode}
                onChange={e => setJoinCode(e.target.value.toUpperCase())}
                className="flex-1 min-w-0 px-3 py-2.5 text-sm font-semibold tracking-widest outline-none"
                style={{
                  background: 'rgba(255,255,255,0.15)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'white',
                  backdropFilter: 'blur(8px)',
                }}
                onFocus={e => e.currentTarget.style.background = 'rgba(255,255,255,0.25)'}
                onBlur={e => e.currentTarget.style.background = 'rgba(255,255,255,0.15)'}
              />
              <button
                onClick={() => joinCode.length === 8 && router.push(`/live/${joinCode}`)}
                disabled={joinCode.length !== 8}
                className="px-4 py-2.5 text-sm font-semibold text-white transition-all duration-150 disabled:opacity-50"
                style={{
                  background: 'rgba(255,255,255,0.2)',
                  border: '1px solid rgba(255,255,255,0.3)',
                  borderRadius: 'var(--radius-sm)',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.3)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255,255,255,0.2)')}
              >
                Join
              </button>
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            style={{
              background: 'var(--color-surface)',
              borderRadius: 'var(--radius-xl)',
              border: '1px solid var(--color-border)',
              boxShadow: 'var(--shadow-2)',
              padding: '24px',
            }}
          >
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-sm)' }}>
                  <Clock size={15} style={{ color: 'var(--color-text-secondary)' }} />
                </div>
                <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Recent Activity</h3>
              </div>
              <Link href="/quiz">
                <span className="text-xs font-medium" style={{ color: 'var(--color-primary)' }}>View all</span>
              </Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <div key={i} className="h-14 skeleton rounded-xl" />)}
              </div>
            ) : recentAttempts.length > 0 ? (
              <div className="space-y-2">
                {recentAttempts.map((attempt, i) => (
                  <motion.div
                    key={attempt.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="flex items-center gap-3 p-3"
                    style={{
                      background: 'var(--color-surface-secondary)',
                      borderRadius: 'var(--radius-lg)',
                      border: '1px solid var(--color-border)',
                    }}
                  >
                    <div className="w-9 h-9 flex items-center justify-center flex-shrink-0" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-sm)' }}>
                      <PlayCircle size={16} style={{ color: 'var(--color-primary)' }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>
                        {attempt.quizzes?.title || 'Unknown Quiz'}
                      </p>
                      <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                        {new Date(attempt.completed_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <div
                        className="text-sm font-bold"
                        style={{
                          color: attempt.score >= 70 ? 'var(--color-success)' :
                            attempt.score >= 50 ? '#F59E0B' : 'var(--color-danger)',
                        }}
                      >
                        {attempt.score}%
                      </div>
                      <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>+{attempt.xp_earned} XP</div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <PlayCircle size={28} className="mx-auto mb-3" style={{ color: 'var(--color-text-muted)' }} />
                <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>No quiz history yet.</p>
                <Link href="/quiz">
                  <button
                    className="mt-4 px-4 py-2 text-sm font-medium"
                    style={{
                      background: 'var(--color-primary-subtle)',
                      color: 'var(--color-primary)',
                      borderRadius: 'var(--radius-md)',
                      border: '1px solid rgba(109,93,252,0.2)',
                    }}
                  >
                    Start a Quiz
                  </button>
                </Link>
              </div>
            )}
          </motion.div>

          <StreakTracker />
          <Leaderboard />
          <WeakTopics />
        </div>
      </div>
    </div>
  );
}
