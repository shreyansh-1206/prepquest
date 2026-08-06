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
        <h1 className="text-2xl font-extrabold mb-1 tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
          Welcome back, <span className="serif-italic font-normal" style={{ color: 'var(--color-primary)' }}>{profile?.full_name?.split(' ')[0] || 'Student'}</span> 👋
        </h1>
        <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>Track your AI assessment metrics & placement readiness</p>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Assessments Taken', value: loading ? '—' : totalAttempts, icon: BookOpen, color: 'var(--color-primary)' },
          { label: 'Avg Score', value: loading ? '—' : `${avgScore}%`, icon: TrendingUp, color: 'var(--color-success)' },
          { label: 'Best Score', value: loading ? '—' : `${bestScore}%`, icon: Award, color: 'var(--color-warning)' },
          { 
            label: 'Passed Tests', 
            value: loading ? '—' : attempts.filter(a => a.score >= 60).length, 
            icon: Target, 
            color: 'var(--color-accent-violet)' 
          },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="p-5 saas-card">
              <div className="w-8 h-8 flex items-center justify-center mb-3 shadow-sm" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-pill)' }}>
                <Icon size={16} style={{ color: stat.color }} />
              </div>
              <div className="text-2xl font-bold mb-0.5 mono-chip" style={{ color: 'var(--color-text-primary)' }}>{stat.value}</div>
              <div className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>{stat.label}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Score Trend */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="lg:col-span-3 p-6 saas-card">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-sm font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>Score Trend</h3>
              <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>Last {trendData.length} attempts performance trajectory</p>
            </div>
            <Link href="/dashboard/history">
              <span className="text-xs font-bold flex items-center gap-1 mono-chip" style={{ color: 'var(--color-primary)' }}>
                Full history <ChevronRight size={13} />
              </span>
            </Link>
          </div>
          {trendData.length === 0 ? (
            <div className="h-44 flex flex-col items-center justify-center gap-3">
              <BarChart3 size={28} style={{ color: 'var(--color-text-muted)' }} />
              <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>No quiz attempts recorded yet</p>
              <Link href="/quiz">
                <button className="btn-saas-secondary px-4 py-1.5 text-xs font-bold">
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
                  <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: '12px', fontSize: 11 }} formatter={(v) => [`${v}%`, 'Score']} />
                  <Line type="monotone" dataKey="score" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ fill: 'var(--color-primary)', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </motion.div>

        {/* Topic Accuracy */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="lg:col-span-2 p-6 saas-card">
          <h3 className="text-sm font-bold tracking-tight mb-1" style={{ color: 'var(--color-text-primary)' }}>Topic Accuracy</h3>
          <p className="text-xs font-medium mb-5" style={{ color: 'var(--color-text-muted)' }}>Skill domain breakdown</p>
          {topicStats.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 gap-2">
              <Target size={24} style={{ color: 'var(--color-text-muted)' }} />
              <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>Complete quizzes to see topic breakdown</p>
            </div>
          ) : (
            <div className="space-y-4">
              {topicStats.map(t => {
                const pct = t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0;
                const color = pct >= 70 ? 'var(--color-success)' : pct >= 50 ? 'var(--color-warning)' : 'var(--color-danger)';
                return (
                  <div key={t.category}>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-xs font-semibold capitalize" style={{ color: 'var(--color-text-secondary)' }}>{t.category}</span>
                      <span className="text-xs font-bold mono-chip" style={{ color }}>{pct}%</span>
                    </div>
                    <div className="h-2 progress-track">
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
          className="lg:col-span-3 p-6 saas-card">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 flex items-center justify-center shadow-sm" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-pill)' }}>
                <Clock size={14} style={{ color: 'var(--color-text-secondary)' }} />
              </div>
              <h3 className="text-sm font-bold tracking-tight" style={{ color: 'var(--color-text-primary)' }}>Recent Attempts</h3>
            </div>
            <Link href="/dashboard/history">
              <span className="text-xs font-bold flex items-center gap-1 mono-chip" style={{ color: 'var(--color-primary)' }}>
                View all <ChevronRight size={13} />
              </span>
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-14 skeleton rounded-2xl" />)}
            </div>
          ) : attempts.slice(0, 5).length > 0 ? (
            <div className="space-y-2.5">
              {attempts.slice(0, 5).map((a, i) => (
                <motion.div key={a.id} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                  className="flex items-center gap-3 p-3.5"
                  style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                  <div className="w-8 h-8 flex items-center justify-center flex-shrink-0 shadow-sm" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-pill)' }}>
                    <PlayCircle size={15} style={{ color: 'var(--color-primary)' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold truncate" style={{ color: 'var(--color-text-primary)' }}>
                      {a.quizzes?.title || 'Quiz'}
                    </p>
                    <p className="text-[11px] font-medium mono-chip" style={{ color: 'var(--color-text-muted)' }}>
                      {new Date(a.completed_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      {a.time_taken ? ` · ${Math.round(a.time_taken / 60)}m` : ''}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-xs font-extrabold mono-chip" style={{ color: scoreColor(a.score) }}>{a.score}%</div>
                    <span className="badge text-[10px]" style={{
                      background: a.score >= 60 ? 'var(--color-success-subtle)' : 'var(--color-danger-subtle)',
                      color: a.score >= 60 ? 'var(--color-success)' : 'var(--color-danger)'
                    }}>
                      {a.score >= 60 ? 'Passed' : 'Needs Prep'}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <PlayCircle size={28} className="mx-auto mb-3" style={{ color: 'var(--color-text-muted)' }} />
              <p className="text-xs font-medium mb-4" style={{ color: 'var(--color-text-muted)' }}>No attempts recorded yet.</p>
              <Link href="/quiz">
                <button className="btn-saas-secondary py-2 px-4 text-xs font-bold">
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
            className="p-5 saas-card" style={{ background: 'var(--color-primary)', color: '#FFFFFF' }}>
            <div className="flex items-center gap-2 mb-1.5">
              <Zap size={15} className="text-white" />
              <h3 className="text-sm font-extrabold text-white tracking-tight">Join Live Proctored Room</h3>
            </div>
            <p className="text-xs text-white/70 mb-4 font-medium">Enter the 6-digit code provided by your educator</p>
            <div className="flex gap-2">
              <input
                type="text" maxLength={6} placeholder="CODE12..."
                value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())}
                className="flex-1 min-w-0 px-3.5 py-2 text-xs font-bold tracking-widest outline-none mono-chip"
                style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 'var(--radius-pill)', color: 'white' }}
              />
              <button
                onClick={() => joinCode.length === 6 && router.push(`/live/${joinCode}`)}
                disabled={joinCode.length !== 6}
                className="btn-accent-volt text-xs font-bold px-4 py-2 disabled:opacity-50">
                Join
              </button>
            </div>
          </motion.div>

          {/* Quick links */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
            className="p-5 saas-card">
            <h3 className="text-sm font-bold tracking-tight mb-3" style={{ color: 'var(--color-text-primary)' }}>Quick Shortcuts</h3>
            <div className="space-y-1">
              {[
                { label: 'Browse Assessments', icon: BookOpen, href: '/quiz', color: 'var(--color-primary)' },
                { label: 'Full Attempt History', icon: History, href: '/dashboard/history', color: 'var(--color-success)' },
                { label: 'Combinatorial Practice Bank', icon: Target, href: '/practice', color: 'var(--color-warning)' },
              ].map(item => {
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href}>
                    <div className="flex items-center gap-3 p-2.5 rounded-full transition-all duration-150 cursor-pointer hover:bg-[var(--color-surface-secondary)]">
                      <div className="w-7 h-7 flex items-center justify-center shadow-sm" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-pill)' }}>
                        <Icon size={14} style={{ color: item.color }} />
                      </div>
                      <span className="text-xs font-semibold flex-1" style={{ color: 'var(--color-text-primary)' }}>{item.label}</span>
                      <ChevronRight size={13} style={{ color: 'var(--color-text-muted)' }} />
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
