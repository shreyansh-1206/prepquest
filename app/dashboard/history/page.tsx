'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import {
  Clock, TrendingUp, BookOpen, Award, Search,
  ChevronLeft, Filter, CheckCircle, XCircle
} from 'lucide-react';
import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';

interface Attempt {
  id: string;
  score: number;
  xp_earned: number;
  completed_at: string;
  time_taken?: number;
  quizzes: { title: string; category: string; duration: number };
}

export default function HistoryPage() {
  const { user } = useUser();
  const supabase = createClient();
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'pass' | 'fail'>('all');

  useEffect(() => {
    if (!user) return;
    async function load() {
      const { data } = await supabase
        .from('quiz_attempts')
        .select('id, score, xp_earned, completed_at, time_taken, quizzes(title, category, duration)')
        .eq('student_id', user!.id)
        .order('completed_at', { ascending: false });
      if (data) setAttempts(data as unknown as Attempt[]);
      setLoading(false);
    }
    load();
  }, [user]);

  const filtered = attempts.filter(a => {
    const matchSearch = a.quizzes?.title?.toLowerCase().includes(search.toLowerCase())
      || a.quizzes?.category?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === 'all' || (filter === 'pass' && a.score >= 60) || (filter === 'fail' && a.score < 60);
    return matchSearch && matchFilter;
  });

  const totalAttempts = attempts.length;
  const avgScore = totalAttempts > 0 ? Math.round(attempts.reduce((s, a) => s + a.score, 0) / totalAttempts) : 0;
  const passCount = attempts.filter(a => a.score >= 60).length;
  const totalXP = attempts.reduce((s, a) => s + (a.xp_earned || 0), 0);

  const scoreColor = (s: number) => s >= 70 ? 'var(--color-success)' : s >= 50 ? '#F59E0B' : 'var(--color-danger)';
  const formatTime = (s?: number) => s ? `${Math.floor(s / 60)}m ${s % 60}s` : '—';

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4">
        <Link href="/dashboard">
          <button className="w-9 h-9 flex items-center justify-center transition-colors"
            style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
            onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
            onMouseLeave={e => e.currentTarget.style.background = 'var(--color-surface)'}>
            <ChevronLeft size={17} style={{ color: 'var(--color-text-muted)' }} />
          </button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
            My History
          </h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>All your past quiz attempts</p>
        </div>
      </motion.div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Attempts', value: loading ? '—' : totalAttempts, icon: BookOpen, color: 'var(--color-primary)' },
          { label: 'Average Score',  value: loading ? '—' : `${avgScore}%`, icon: TrendingUp, color: '#22C55E'  },
          { label: 'Pass Rate',      value: loading ? '—' : `${totalAttempts > 0 ? Math.round((passCount / totalAttempts) * 100) : 0}%`, icon: Award, color: '#F59E0B' },
          { label: 'XP Earned',      value: loading ? '—' : totalXP.toLocaleString(), icon: Clock, color: '#8B5CF6' },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="p-5" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
              <div className="w-9 h-9 flex items-center justify-center mb-3" style={{ background: `${s.color}15`, borderRadius: 'var(--radius-md)' }}>
                <Icon size={16} style={{ color: s.color }} />
              </div>
              <div className="text-2xl font-bold mb-0.5" style={{ color: 'var(--color-text-primary)' }}>{s.value}</div>
              <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{s.label}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Filters */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
        className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2" size={14} style={{ color: 'var(--color-text-muted)' }} />
          <input type="text" placeholder="Search quiz name or category..." value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm"
            style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', color: 'var(--color-text-primary)', outline: 'none' }}
            onFocus={e => e.currentTarget.style.borderColor = 'var(--color-primary)'}
            onBlur={e => e.currentTarget.style.borderColor = 'var(--color-border)'}
          />
        </div>
        <div className="flex gap-2">
          {([['all', 'All'], ['pass', 'Passed'], ['fail', 'Failed']] as const).map(([v, label]) => (
            <button key={v} onClick={() => setFilter(v)}
              className="px-3 py-2 text-xs font-semibold transition-all"
              style={{
                background: filter === v ? 'var(--color-primary)' : 'var(--color-surface)',
                color: filter === v ? 'white' : 'var(--color-text-secondary)',
                borderRadius: 'var(--radius-md)',
                border: `1px solid ${filter === v ? 'transparent' : 'var(--color-border)'}`,
              }}>
              {label}
            </button>
          ))}
        </div>
      </motion.div>

      {/* Attempts table */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
        style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)', overflow: 'hidden' }}>
        {/* Table header */}
        <div className="grid grid-cols-12 gap-4 px-5 py-3 text-xs font-semibold uppercase tracking-wider"
          style={{ background: 'var(--color-surface-secondary)', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
          <span className="col-span-5">Quiz</span>
          <span className="col-span-2 text-center">Score</span>
          <span className="col-span-2 text-center">Result</span>
          <span className="col-span-2 text-center">Time</span>
          <span className="col-span-1 text-right">XP</span>
        </div>

        {loading ? (
          <div className="space-y-0">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                <div className="h-4 skeleton rounded w-3/4" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center">
            <Clock size={32} className="mx-auto mb-3" style={{ color: 'var(--color-text-muted)' }} />
            <p className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>
              {attempts.length === 0 ? 'No quiz history yet' : 'No results match your filters'}
            </p>
            {attempts.length === 0 && (
              <Link href="/quiz">
                <button className="mt-4 px-4 py-2 text-sm font-medium" style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(109,93,252,0.2)' }}>
                  Take a Quiz
                </button>
              </Link>
            )}
          </div>
        ) : (
          filtered.map((a, i) => {
            const passed = a.score >= 60;
            return (
              <motion.div key={a.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                className="grid grid-cols-12 gap-4 px-5 py-4 items-center transition-colors"
                style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--color-border)' : 'none' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                {/* Quiz info */}
                <div className="col-span-5">
                  <p className="text-sm font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>
                    {a.quizzes?.title || 'Quiz'}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>
                    <span className="capitalize">{a.quizzes?.category || 'General'}</span>
                    {' · '}
                    {new Date(a.completed_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                  </p>
                </div>
                {/* Score */}
                <div className="col-span-2 text-center">
                  <span className="text-sm font-bold" style={{ color: scoreColor(a.score) }}>{a.score}%</span>
                </div>
                {/* Result */}
                <div className="col-span-2 text-center">
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold rounded-full"
                    style={{
                      background: passed ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                      color: passed ? 'var(--color-success)' : 'var(--color-danger)',
                    }}>
                    {passed ? <CheckCircle size={11} /> : <XCircle size={11} />}
                    {passed ? 'Pass' : 'Fail'}
                  </span>
                </div>
                {/* Time */}
                <div className="col-span-2 text-center">
                  <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{formatTime(a.time_taken)}</span>
                </div>
                {/* XP */}
                <div className="col-span-1 text-right">
                  <span className="text-xs font-semibold" style={{ color: 'var(--color-primary)' }}>+{a.xp_earned}</span>
                </div>
              </motion.div>
            );
          })
        )}
      </motion.div>

      {/* Footer count */}
      {!loading && filtered.length > 0 && (
        <p className="text-xs text-center" style={{ color: 'var(--color-text-muted)' }}>
          Showing {filtered.length} of {attempts.length} attempts
        </p>
      )}
    </div>
  );
}
