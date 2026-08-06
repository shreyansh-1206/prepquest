'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import {
  BookOpen, TrendingUp, Clock, Target, ChevronRight,
  PlayCircle, Zap, BarChart3, Award, History, ArrowRight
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

  const scoreColor = (s: number) => s >= 70 ? '#059669' : s >= 50 ? '#D97706' : '#DC2626';

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-10">
      {/* Header Banner — Focus Editorial Red Block */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-8 rounded-3xl text-white relative overflow-hidden shadow-[4px_4px_0px_#0F172A]"
        style={{ background: '#E5484D', border: '2.5px solid #0F172A' }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-block bg-black text-[#FFD600] text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider mb-2 shadow-[2px_2px_0px_#0F172A] border border-black">
              Student Dashboard
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Welcome back, {profile?.full_name?.split(' ')[0] || 'Student'} 👋
            </h1>
            <p className="text-xs sm:text-sm font-bold text-red-100 mt-1">
              Track your AI assessment metrics & placement readiness
            </p>
          </div>
          <Link href="/quiz">
            <button className="clay-btn-yellow text-xs font-black px-6 py-3">
              <span>Start Assessment</span>
              <ArrowRight size={14} />
            </button>
          </Link>
        </div>
      </motion.div>

      {/* Stats row — Focus Theme White Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Assessments Taken', value: loading ? '—' : totalAttempts, icon: BookOpen, bg: '#FFD600' },
          { label: 'Avg Score', value: loading ? '—' : `${avgScore}%`, icon: TrendingUp, bg: '#86EFAC' },
          { label: 'Best Score', value: loading ? '—' : `${bestScore}%`, icon: Award, bg: '#7DD3FC' },
          { 
            label: 'Passed Tests', 
            value: loading ? '—' : attempts.filter(a => a.score >= 60).length, 
            icon: Target, 
            bg: '#FCA5A5' 
          },
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="p-5 clay-card bg-white"
            >
              <div
                className="w-9 h-9 flex items-center justify-center mb-3 shadow-[2px_2px_0px_#0F172A]"
                style={{ background: stat.bg, border: '2px solid #0F172A', borderRadius: 'var(--radius-pill)' }}
              >
                <Icon size={18} className="text-slate-900" />
              </div>
              <div className="text-3xl font-black mb-0.5 mono-chip text-slate-900">{stat.value}</div>
              <div className="text-xs font-bold text-slate-600">{stat.label}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Main grid — Score Trend & Topic Accuracy */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Score Trend */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-3 p-6 clay-card bg-white"
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="text-base font-black tracking-tight text-slate-900">Score Trend</h3>
              <p className="text-xs font-bold text-slate-500">Last {trendData.length} attempts performance trajectory</p>
            </div>
            <Link href="/dashboard/history">
              <span className="text-xs font-black flex items-center gap-1 mono-chip text-red-600 hover:underline">
                Full history <ChevronRight size={14} />
              </span>
            </Link>
          </div>
          {trendData.length === 0 ? (
            <div className="h-44 flex flex-col items-center justify-center gap-3">
              <BarChart3 size={32} className="text-slate-400" />
              <p className="text-xs font-bold text-slate-500">No quiz attempts recorded yet</p>
              <Link href="/quiz">
                <button className="clay-btn-secondary px-4 py-2 text-xs font-black">
                  Take a Quiz
                </button>
              </Link>
            </div>
          ) : (
            <div className="h-44">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 10, fontWeight: 700 }} />
                  <YAxis domain={[0, 100]} axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 10, fontWeight: 700 }} />
                  <Tooltip contentStyle={{ background: '#FFFFFF', border: '2px solid #0F172A', borderRadius: '12px', fontSize: 11, fontWeight: 800, boxShadow: '2px 2px 0px #0F172A' }} formatter={(v) => [`${v}%`, 'Score']} />
                  <Line type="monotone" dataKey="score" stroke="#E5484D" strokeWidth={3} dot={{ fill: '#E5484D', r: 5, stroke: '#0F172A', strokeWidth: 1.5 }} activeDot={{ r: 7 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </motion.div>

        {/* Topic Accuracy */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 p-6 clay-card bg-white"
        >
          <h3 className="text-base font-black tracking-tight text-slate-900 mb-0.5">Topic Accuracy</h3>
          <p className="text-xs font-bold text-slate-500 mb-5">Skill domain breakdown</p>
          {topicStats.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 gap-2">
              <Target size={28} className="text-slate-400" />
              <p className="text-xs font-bold text-slate-500">Complete quizzes to see topic breakdown</p>
            </div>
          ) : (
            <div className="space-y-4">
              {topicStats.map(t => {
                const pct = t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0;
                const color = pct >= 70 ? '#059669' : pct >= 50 ? '#D97706' : '#DC2626';
                return (
                  <div key={t.category}>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-xs font-black capitalize text-slate-800">{t.category}</span>
                      <span className="text-xs font-black mono-chip" style={{ color }}>{pct}%</span>
                    </div>
                    <div className="h-3 bg-slate-100 border-2 border-black rounded-full overflow-hidden shadow-[1px_1px_0px_#0F172A]">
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
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="lg:col-span-3 p-6 clay-card bg-white"
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 flex items-center justify-center shadow-[2px_2px_0px_#0F172A] bg-yellow-300 border-2 border-black rounded-full">
                <Clock size={16} className="text-slate-900" />
              </div>
              <h3 className="text-base font-black tracking-tight text-slate-900">Recent Attempts</h3>
            </div>
            <Link href="/dashboard/history">
              <span className="text-xs font-black flex items-center gap-1 mono-chip text-red-600 hover:underline">
                View all <ChevronRight size={14} />
              </span>
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map(i => <div key={i} className="h-14 skeleton rounded-2xl" />)}
            </div>
          ) : attempts.slice(0, 5).length > 0 ? (
            <div className="space-y-3">
              {attempts.slice(0, 5).map((a, i) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-center gap-3 p-3.5 bg-slate-50 rounded-2xl border-2 border-slate-900 shadow-[2px_2px_0px_#0F172A]"
                >
                  <div className="w-9 h-9 flex items-center justify-center flex-shrink-0 shadow-[1px_1px_0px_#0F172A] bg-emerald-300 border-2 border-black rounded-xl">
                    <PlayCircle size={18} className="text-slate-900" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black truncate text-slate-900">
                      {a.quizzes?.title || 'Quiz'}
                    </p>
                    <p className="text-[11px] font-bold mono-chip text-slate-500">
                      {new Date(a.completed_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      {a.time_taken ? ` · ${Math.round(a.time_taken / 60)}m` : ''}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <div className="text-sm font-black mono-chip" style={{ color: scoreColor(a.score) }}>{a.score}%</div>
                    <span className={`clay-badge ${a.score >= 60 ? 'clay-badge-mint' : 'clay-badge-coral'} text-[10px]`}>
                      {a.score >= 60 ? 'Passed' : 'Needs Prep'}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <PlayCircle size={32} className="mx-auto mb-3 text-slate-400" />
              <p className="text-xs font-bold text-slate-500 mb-4">No attempts recorded yet.</p>
              <Link href="/quiz">
                <button className="clay-btn-secondary py-2 px-5 text-xs font-black">
                  Browse Quizzes
                </button>
              </Link>
            </div>
          )}
        </motion.div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-4">
          {/* Join Live Quiz — Focus Theme Red Container */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="p-6 rounded-3xl text-white shadow-[4px_4px_0px_#0F172A]"
            style={{ background: '#E5484D', border: '2.5px solid #0F172A' }}
          >
            <div className="flex items-center gap-2 mb-1.5">
              <Zap size={18} className="text-[#FFD600]" />
              <h3 className="text-base font-black text-white tracking-tight">Join Live Proctored Room</h3>
            </div>
            <p className="text-xs text-red-100 mb-4 font-bold">Enter the 6-digit code provided by your educator</p>
            <div className="flex gap-2">
              <input
                type="text" maxLength={6} placeholder="CODE12..."
                value={joinCode} onChange={e => setJoinCode(e.target.value.toUpperCase())}
                className="flex-1 min-w-0 px-3.5 py-2.5 text-xs font-black tracking-widest outline-none bg-white text-slate-900 border-2 border-black rounded-full shadow-[2px_2px_0px_#0F172A]"
              />
              <button
                onClick={() => joinCode.length === 6 && router.push(`/live/${joinCode}`)}
                disabled={joinCode.length !== 6}
                className="clay-btn-yellow text-xs font-black px-4 py-2.5 disabled:opacity-50"
              >
                Join
              </button>
            </div>
          </motion.div>

          {/* Quick links */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="p-6 clay-card bg-white"
          >
            <h3 className="text-base font-black tracking-tight text-slate-900 mb-3">Quick Shortcuts</h3>
            <div className="space-y-2">
              {[
                { label: 'Browse Assessments', icon: BookOpen, href: '/quiz', bg: '#FFD600' },
                { label: 'Full Attempt History', icon: History, href: '/dashboard/history', bg: '#86EFAC' },
                { label: 'Combinatorial Practice Bank', icon: Target, href: '/practice', bg: '#7DD3FC' },
              ].map(item => {
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href}>
                    <div className="flex items-center gap-3 p-3 rounded-2xl border-2 border-slate-900 bg-slate-50 transition-all duration-120 cursor-pointer hover:translate-x-1 shadow-[2px_2px_0px_#0F172A]">
                      <div className="w-8 h-8 flex items-center justify-center shadow-[1px_1px_0px_#0F172A] border-2 border-black rounded-xl" style={{ background: item.bg }}>
                        <Icon size={16} className="text-slate-900" />
                      </div>
                      <span className="text-xs font-black flex-1 text-slate-900">{item.label}</span>
                      <ChevronRight size={15} className="text-slate-500" />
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
