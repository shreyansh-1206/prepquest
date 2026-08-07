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

  // Score trend (last 10 attempts, chronological)
  const trendData = [...attempts]
    .slice(0, 10)
    .reverse()
    .map((a, i) => ({
      n: i + 1,
      score: a.score,
      label: new Date(a.completed_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
    }));

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      {/* Red Block Hero Header (Focus Theme) */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-6 md:p-8"
        style={{
          background: 'var(--color-primary)',
          border: '2px solid var(--color-border)',
        }}
      >
        <h1 className="text-2xl md:text-3xl font-black mb-1 tracking-tight text-white">
          Welcome back, <span style={{ color: 'var(--color-secondary)' }}>{profile?.full_name?.split(' ')[0] || 'Student'}</span> 👋
        </h1>
        <p className="text-xs md:text-sm font-medium text-white/80">Track your AI assessment metrics & placement readiness</p>
      </motion.div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Assessments Taken', value: loading ? '—' : totalAttempts, icon: BookOpen, accent: 'var(--color-primary)' },
          { label: 'Avg Score', value: loading ? '—' : `${avgScore}%`, icon: TrendingUp, accent: 'var(--color-secondary)' },
          { label: 'Best Score', value: loading ? '—' : `${bestScore}%`, icon: Award, accent: 'var(--color-ink)' },
          { 
            label: 'Passed Tests', 
            value: loading ? '—' : attempts.filter(a => a.score >= 60).length, 
            icon: Target, 
            accent: 'var(--color-primary)' 
          },
        ].map((stat, i) => {
          return (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
              className="p-5 saas-card">
              <div className="w-7 h-1 mb-4" style={{ background: stat.accent }} />
              <div className="text-3xl font-black mb-1 mono-chip" style={{ color: 'var(--color-text-primary)' }}>{stat.value}</div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-muted">{stat.label}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Score Trend */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}
          className="lg:col-span-3 p-6 saas-card">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-xs font-black uppercase tracking-wider" style={{ color: 'var(--color-text-primary)' }}>Score Trend</h3>
              <p className="text-xs font-medium text-muted">Last {trendData.length} attempts performance trajectory</p>
            </div>
            <Link href="/dashboard/history">
              <span className="text-[10px] font-bold uppercase tracking-wider font-mono flex items-center gap-1" style={{ color: 'var(--color-primary)' }}>
                Full history <ChevronRight size={13} />
              </span>
            </Link>
          </div>
          {trendData.length === 0 ? (
            <div className="h-44 flex flex-col items-center justify-center gap-3 bg-[var(--color-surface-secondary)] border border-[var(--color-border-subtle)]">
              <BarChart3 size={28} style={{ color: 'var(--color-text-muted)' }} />
              <p className="text-xs font-medium text-muted">No quiz attempts recorded yet</p>
              <Link href="/quiz">
                <button className="btn-saas-secondary text-xs font-bold">
                  Take a Quiz
                </button>
              </Link>
            </div>
          ) : (
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border-subtle)" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 10 }} />
                  <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-muted)', fontSize: 10 }} />
                  <Tooltip contentStyle={{ background: 'var(--color-surface)', border: '2px solid var(--color-border)', borderRadius: '0px', fontSize: 11 }} formatter={(v) => [`${v}%`, 'Score']} />
                  <Line type="monotone" dataKey="score" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ fill: 'var(--color-primary)', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </motion.div>

        {/* Topic Accuracy */}
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }}
          className="lg:col-span-2 p-6 saas-card">
          <h3 className="text-xs font-black uppercase tracking-wider mb-1" style={{ color: 'var(--color-text-primary)' }}>Topic Accuracy</h3>
          <p className="text-xs font-medium text-muted mb-5">Skill domain breakdown</p>
          {topicStats.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 gap-2 bg-[var(--color-surface-secondary)] border border-[var(--color-border-subtle)]">
              <Target size={24} style={{ color: 'var(--color-text-muted)' }} />
              <p className="text-xs font-medium text-muted">Complete quizzes to see topic breakdown</p>
            </div>
          ) : (
            <div className="space-y-4">
              {topicStats.map(t => {
                const pct = t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0;
                const color = pct >= 70 ? 'var(--color-primary)' : pct >= 50 ? 'var(--color-secondary)' : 'var(--color-ink)';
                return (
                  <div key={t.category}>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-xs font-bold capitalize" style={{ color: 'var(--color-text-secondary)' }}>{t.category}</span>
                      <span className="text-xs font-black mono-chip" style={{ color }}>{pct}%</span>
                    </div>
                    <div className="h-2 progress-track">
                      <motion.div className="h-full" style={{ background: color }} initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6 }} />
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
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="lg:col-span-3 p-6 saas-card">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 flex items-center justify-center bg-[var(--color-surface-secondary)] border border-[var(--color-border)] font-mono font-bold text-xs">
                01
              </div>
              <h3 className="text-xs font-black uppercase tracking-wider" style={{ color: 'var(--color-text-primary)' }}>Recent Attempts</h3>
            </div>
            <Link href="/dashboard/history">
              <span className="text-[10px] font-bold uppercase tracking-wider font-mono flex items-center gap-1" style={{ color: 'var(--color-primary)' }}>
                View all <ChevronRight size={13} />
              </span>
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-14 bg-[var(--color-surface-secondary)] border border-[var(--color-border)] animate-pulse" />)}
            </div>
          ) : attempts.slice(0, 5).length > 0 ? (
            <div className="space-y-2">
              {attempts.slice(0, 5).map((a, i) => (
                <motion.div key={a.id} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                  className="flex items-center gap-3 p-3.5 border-b border-[var(--color-border-subtle)] last:border-b-0">
                  <div className="w-7 h-7 flex items-center justify-center flex-shrink-0 font-mono text-xs font-bold text-muted bg-[var(--color-surface-secondary)] border border-[var(--color-border-subtle)]">
                    0{i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold truncate" style={{ color: 'var(--color-text-primary)' }}>
                      {a.quizzes?.title || 'Quiz'}
                    </p>
                    <p className="text-[10px] font-mono text-muted">
                      {new Date(a.completed_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      {a.time_taken ? ` · ${Math.round(a.time_taken / 60)}m` : ''}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-black mono-chip" style={{ color: a.score >= 60 ? 'var(--color-primary)' : 'var(--color-danger)' }}>{a.score}%</div>
                    <span className="inline-block text-[9px] font-mono font-extrabold uppercase px-2 py-0.5" style={{
                      background: a.score >= 60 ? '#ECFDF5' : '#FEF2F2',
                      color: a.score >= 60 ? '#065F46' : '#991B1B',
                      border: a.score >= 60 ? '1px solid #6EE7B7' : '1px solid #FCA5A5'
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
              <p className="text-xs font-medium mb-4 text-muted">No attempts recorded yet.</p>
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
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.24 }}
            className="p-5" style={{ background: 'var(--color-primary)', border: '2px solid var(--color-border)' }}>
            <div className="flex items-center gap-2 mb-1">
              <Zap size={15} className="text-white" />
              <h3 className="text-xs font-black uppercase tracking-wider text-white">Join Live Proctored Room</h3>
            </div>
            <p className="text-xs text-white/80 mb-4 font-medium">Enter the 6-digit code provided by your educator</p>
            <div className="flex gap-0">
              <input
                type="text" maxLength={6} placeholder="CODE12..."
                value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())}
                className="flex-1 min-w-0 px-3.5 py-2 text-xs font-mono font-bold tracking-widest outline-none"
                style={{ background: 'rgba(0,0,0,0.25)', border: '2px solid rgba(255,255,255,0.4)', borderRight: 'none', color: 'white' }}
              />
              <button
                onClick={() => joinCode.length === 6 && router.push(`/live/${joinCode}`)}
                disabled={joinCode.length !== 6}
                className="btn-saas-secondary text-xs font-black px-4 py-2 disabled:opacity-50">
                Join
              </button>
            </div>
          </motion.div>

          {/* Quick links */}
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.28 }}
            className="p-5 saas-card">
            <h3 className="text-xs font-black uppercase tracking-wider mb-3" style={{ color: 'var(--color-text-primary)' }}>Quick Shortcuts</h3>
            <div className="space-y-1">
              {[
                { label: 'Browse Assessments', icon: BookOpen, href: '/quiz', accent: 'var(--color-primary)' },
                { label: 'Full Attempt History', icon: History, href: '/dashboard/history', accent: 'var(--color-secondary)' },
                { label: 'Combinatorial Practice Bank', icon: Target, href: '/practice', accent: 'var(--color-ink)' },
              ].map(item => {
                return (
                  <Link key={item.href} href={item.href}>
                    <div className="flex items-center gap-3 p-2.5 transition-all duration-100 cursor-pointer hover:bg-[var(--color-surface-secondary)] border-b border-[var(--color-border-subtle)] last:border-b-0">
                      <div className="w-2.5 h-2.5 flex-shrink-0" style={{ background: item.accent }} />
                      <span className="text-xs font-bold flex-1" style={{ color: 'var(--color-text-primary)' }}>{item.label}</span>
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
