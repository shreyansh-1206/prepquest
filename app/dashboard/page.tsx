'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import {
  BookOpen, TrendingUp, Clock, Target, ChevronRight,
  PlayCircle, Zap, BarChart3, Award, History
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface Attempt {
  id: string;
  score: number;
  xp_earned: number;
  completed_at: string;
  time_taken?: number;
  quizzes: { title: string; category: string };
}

interface TopicStat {
  category: string;
  correct: number;
  total: number;
}

export default function DashboardPage() {
  const { user, profile } = useUser();
  const supabase = createClient();
  const router = useRouter();
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [topicStats, setTopicStats] = useState<TopicStat[]>([]);
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    async function load() {
      // Recent attempts with quiz title
      const { data: attemptsData } = await supabase
        .from('quiz_attempts')
        .select('id, score, xp_earned, completed_at, time_taken, quizzes(title, category)')
        .eq('student_id', user!.id)
        .order('completed_at', { ascending: false })
        .limit(20);

      if (attemptsData) setAttempts(attemptsData as unknown as Attempt[]);

      // Topic breakdown from attempts joined with quizzes(category)
      const map: Record<string, TopicStat> = {};
      (attemptsData || []).forEach((a: any) => {
        const cat = a.quizzes?.category || 'General';
        if (!map[cat]) map[cat] = { category: cat, correct: 0, total: 0 };
        map[cat].total++;
        if (a.score >= 60) map[cat].correct++;
      });
      setTopicStats(Object.values(map).sort((a, b) => b.total - a.total).slice(0, 5));

      setLoading(false);
    }
    load();
  }, [user]);

  // Derived stats
  const totalAttempts = attempts.length;
  const avgScore = totalAttempts > 0
    ? Math.round(attempts.reduce((s, a) => s + a.score, 0) / totalAttempts)
    : 0;
  const bestScore = totalAttempts > 0 ? Math.max(...attempts.map(a => a.score)) : 0;
  const totalXP = attempts.reduce((s, a) => s + (a.xp_earned || 0), 0);

  // Score trend (last 10 attempts, chronological)
  const trendData = [...attempts]
    .slice(0, 10)
    .reverse()
    .map((a, i) => ({
      n: i + 1,
      score: a.score,
      label: new Date(a.completed_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    }));

  const scoreColor = (s: number) => s >= 70 ? 'var(--color-success)' : s >= 50 ? '#F59E0B' : 'var(--color-danger)';

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
          Welcome back, <span style={{ color: 'var(--color-primary)' }}>{profile?.full_name?.split(' ')[0] || 'Student'}</span> 👋
        </h1>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Track your verbal ability progress</p>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Assessments Taken', value: loading ? '—' : totalAttempts, icon: BookOpen, color: 'var(--color-primary)' },
          { label: 'Avg Score', value: loading ? '—' : `${avgScore}%`, icon: TrendingUp, color: '#22C55E' },
          { label: 'Best Score', value: loading ? '—' : `${bestScore}%`, icon: Award, color: '#F59E0B' },
          { 
            label: 'Passed Tests', 
            value: loading ? '—' : attempts.filter(a => a.score >= 60).length, 
            icon: Target, 
            color: '#8B5CF6' 
          },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="p-5" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
              <div className="w-9 h-9 flex items-center justify-center mb-3" style={{ background: `${stat.color}15`, borderRadius: 'var(--radius-md)' }}>
                <Icon size={17} style={{ color: stat.color }} />
              </div>
              <div className="text-2xl font-bold mb-0.5" style={{ color: 'var(--color-text-primary)' }}>{stat.value}</div>
              <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{stat.label}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Score Trend */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="lg:col-span-3 p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Score Trend</h3>
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Last {trendData.length} attempts</p>
            </div>
            <Link href="/dashboard/history">
              <span className="text-xs font-medium flex items-center gap-1" style={{ color: 'var(--color-primary)' }}>
                Full history <ChevronRight size={13} />
              </span>
            </Link>
          </div>
          {trendData.length === 0 ? (
            <div className="h-44 flex flex-col items-center justify-center gap-3">
              <BarChart3 size={28} style={{ color: 'var(--color-text-muted)' }} />
              <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>No quiz attempts yet</p>
              <Link href="/quiz">
                <button className="px-4 py-1.5 text-xs font-semibold" style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(109,93,252,0.2)' }}>
                  Take a Quiz
                </button>
              </Link>
            </div>
          ) : (
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 10 }} />
                  <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '8px', fontSize: 12 }} formatter={(v) => [`${v}%`, 'Score']} />
                  <Line type="monotone" dataKey="score" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ fill: 'var(--color-primary)', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </motion.div>

        {/* Topic Accuracy */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="lg:col-span-2 p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <h3 className="text-sm font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>Topic Accuracy</h3>
          <p className="text-xs mb-5" style={{ color: 'var(--color-text-muted)' }}>Your performance by category</p>
          {topicStats.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 gap-2">
              <Target size={24} style={{ color: 'var(--color-text-muted)' }} />
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Complete quizzes to see topic stats</p>
            </div>
          ) : (
            <div className="space-y-4">
              {topicStats.map(t => {
                const pct = t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0;
                const color = pct >= 70 ? 'var(--color-success)' : pct >= 50 ? '#F59E0B' : 'var(--color-danger)';
                return (
                  <div key={t.category}>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-xs font-medium capitalize" style={{ color: 'var(--color-text-secondary)' }}>{t.category}</span>
                      <span className="text-xs font-bold" style={{ color }}>{pct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-secondary)' }}>
                      <motion.div className="h-full rounded-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>

      {/* Bottom row: Recent attempts + Join Live */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Recent Attempts */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
          className="lg:col-span-3 p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 flex items-center justify-center" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-sm)' }}>
                <Clock size={14} style={{ color: 'var(--color-text-secondary)' }} />
              </div>
              <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Recent Attempts</h3>
            </div>
            <Link href="/dashboard/history">
              <span className="text-xs font-medium flex items-center gap-1" style={{ color: 'var(--color-primary)' }}>
                View all <ChevronRight size={13} />
              </span>
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-14 skeleton rounded-xl" />)}
            </div>
          ) : attempts.slice(0, 5).length > 0 ? (
            <div className="space-y-2">
              {attempts.slice(0, 5).map((a, i) => (
                <motion.div key={a.id} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                  className="flex items-center gap-3 p-3"
                  style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                  <div className="w-9 h-9 flex items-center justify-center flex-shrink-0" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-sm)' }}>
                    <PlayCircle size={16} style={{ color: 'var(--color-primary)' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>
                      {a.quizzes?.title || 'Quiz'}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                      {new Date(a.completed_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      {a.time_taken ? ` · ${Math.round(a.time_taken / 60)}m` : ''}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-bold" style={{ color: scoreColor(a.score) }}>{a.score}%</div>
                    <div className="text-xs" style={{ color: a.score >= 60 ? 'var(--color-success)' : 'var(--color-danger)' }}>
                      {a.score >= 60 ? 'Passed' : 'Needs Prep'}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <PlayCircle size={28} className="mx-auto mb-3" style={{ color: 'var(--color-text-muted)' }} />
              <p className="text-sm mb-4" style={{ color: 'var(--color-text-muted)' }}>No attempts yet. Take your first quiz!</p>
              <Link href="/quiz">
                <button className="px-4 py-2 text-sm font-medium" style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(109,93,252,0.2)' }}>
                  Browse Quizzes
                </button>
              </Link>
            </div>
          )}
        </motion.div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-4">
          {/* Join Live Quiz */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="p-5"
            style={{ background: 'linear-gradient(135deg, var(--color-primary) 0%, var(--color-accent) 100%)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-primary)' }}>
            <div className="flex items-center gap-2 mb-2">
              <Zap size={15} className="text-white" />
              <h3 className="text-sm font-semibold text-white">Join Live Quiz</h3>
            </div>
            <p className="text-xs text-white/70 mb-3">Enter the 6-digit code from your teacher</p>
            <div className="flex gap-2">
              <input
                type="text" maxLength={6} placeholder="Enter code..."
                value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())}
                className="flex-1 min-w-0 px-3 py-2 text-sm font-semibold tracking-widest outline-none"
                style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 'var(--radius-sm)', color: 'white', backdropFilter: 'blur(8px)' }}
              />
              <button
                onClick={() => joinCode.length === 6 && router.push(`/live/${joinCode}`)}
                disabled={joinCode.length !== 6}
                className="px-4 py-2 text-sm font-semibold text-white transition-all disabled:opacity-50"
                style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 'var(--radius-sm)' }}>
                Join
              </button>
            </div>
          </motion.div>

          {/* Quick links */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="p-5" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
            <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text-primary)' }}>Quick Actions</h3>
            <div className="space-y-1">
              {[
                { label: 'Browse Quizzes', icon: BookOpen, href: '/quiz', color: 'var(--color-primary)' },
                { label: 'View Full History', icon: History, href: '/dashboard/history', color: '#22C55E' },
                { label: 'Practice Mode', icon: Target, href: '/practice', color: '#F59E0B' },
              ].map(item => {
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href}>
                    <div className="flex items-center gap-3 p-2.5 group transition-all duration-150" style={{ borderRadius: 'var(--radius-md)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <div className="w-7 h-7 flex items-center justify-center" style={{ background: `${item.color}15`, borderRadius: 'var(--radius-sm)' }}>
                        <Icon size={14} style={{ color: item.color }} />
                      </div>
                      <span className="text-sm font-medium flex-1" style={{ color: 'var(--color-text-primary)' }}>{item.label}</span>
                      <ChevronRight size={13} style={{ color: 'var(--color-text-muted)' }} className="transition-transform duration-150 group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
