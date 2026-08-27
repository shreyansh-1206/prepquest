'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import {
  Search, Users, TrendingUp, BookOpen,
  ChevronRight, ChevronDown, Target, Clock,
  Award, X, BarChart3, CheckCircle, XCircle, RotateCcw
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import { resetStudentQuizAttempt } from '@/lib/actions/quiz';

interface StudentProfile {
  id: string;
  full_name: string;
  email: string;
  roll_no?: string;
  xp: number;
  level: number;
  streak: number;
  created_at: string;
}

interface StudentWithStats extends StudentProfile {
  totalAttempts: number;
  avgScore: number;
  bestScore: number;
  lastAttemptAt: string | null;
  passRate: number;
}

interface AttemptDetail {
  id: string;
  score: number;
  time_taken: number;
  completed_at: string;
  quizzes: { title: string; category: string; passing_score: number };
}

export default function AdminUsersPage() {
  const supabase = createClient();
  const [students, setStudents] = useState<StudentWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'avgScore' | 'attempts' | 'lastActive'>('attempts');
  const [selectedStudent, setSelectedStudent] = useState<StudentWithStats | null>(null);
  const [studentAttempts, setStudentAttempts] = useState<AttemptDetail[]>([]);
  const [loadingAttempts, setLoadingAttempts] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, []);

  async function fetchStudents() {
    setLoading(true);
    // Fetch all confirmed student profiles
    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'student')
      .eq('onboarding_complete', true)
      .order('created_at', { ascending: false });

    if (!profiles) { setLoading(false); return; }

    // Fetch all attempts aggregated per student
    const { data: attemptAgg } = await supabase
      .from('quiz_attempts')
      .select('student_id, score, completed_at, quizzes(passing_score)');

    const agg: Record<string, { scores: number[]; lastAt: string; passScores: number[] }> = {};
    (attemptAgg ?? []).forEach((a: any) => {
      if (!agg[a.student_id]) agg[a.student_id] = { scores: [], lastAt: a.completed_at, passScores: [] };
      agg[a.student_id].scores.push(a.score);
      agg[a.student_id].passScores.push(a.quizzes?.passing_score ?? 60);
      if (a.completed_at > agg[a.student_id].lastAt) agg[a.student_id].lastAt = a.completed_at;
    });

    const result: StudentWithStats[] = profiles.map(p => {
      const d = agg[p.id];
      const totalAttempts = d?.scores.length ?? 0;
      const avgScore = totalAttempts > 0 ? Math.round(d.scores.reduce((s, x) => s + x, 0) / totalAttempts) : 0;
      const bestScore = totalAttempts > 0 ? Math.max(...d.scores) : 0;
      const passed = d?.scores.filter((s, i) => s >= (d.passScores[i] ?? 60)).length ?? 0;
      const passRate = totalAttempts > 0 ? Math.round((passed / totalAttempts) * 100) : 0;
      return { ...p, totalAttempts, avgScore, bestScore, lastAttemptAt: d?.lastAt ?? null, passRate };
    });

    setStudents(result);
    setLoading(false);
  }

  async function openStudentModal(s: StudentWithStats) {
    setSelectedStudent(s);
    setLoadingAttempts(true);
    const { data } = await supabase
      .from('quiz_attempts')
      .select('id, score, time_taken, completed_at, quizzes(title, category, passing_score)')
      .eq('student_id', s.id)
      .order('completed_at', { ascending: false });
    setStudentAttempts((data ?? []) as unknown as AttemptDetail[]);
    setLoadingAttempts(false);
  }

  async function handleResetAttempt(attemptId: string) {
    if (!window.confirm('Are you sure you want to reset this attempt? This will allow the student to retake the live quiz using the same code.')) return;

    const res = await resetStudentQuizAttempt(attemptId);
    if (!res.success) {
      alert('Failed to reset attempt: ' + res.error);
    } else {
      setStudentAttempts(prev => prev.filter(a => a.id !== attemptId));
      fetchStudents();
    }
  }

  const filtered = students
    .filter(s =>
      s.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.roll_no?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'name') return (a.full_name || '').localeCompare(b.full_name || '');
      if (sortBy === 'avgScore') return b.avgScore - a.avgScore;
      if (sortBy === 'attempts') return b.totalAttempts - a.totalAttempts;
      if (sortBy === 'lastActive') {
        if (!a.lastAttemptAt) return 1; if (!b.lastAttemptAt) return -1;
        return new Date(b.lastAttemptAt).getTime() - new Date(a.lastAttemptAt).getTime();
      }
      return 0;
    });

  const scoreColor = (s: number) => s >= 70 ? 'var(--color-success)' : s >= 50 ? '#F59E0B' : 'var(--color-danger)';
  const fmtTime = (s: number) => `${Math.floor(s / 60)}m ${s % 60}s`;
  const fmtDate = (d: string | null) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' }) : 'Never';

  return (
    <AdminLayout role="admin">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
            Student Performance
          </h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
            Overview of all students — click any row for detailed quiz history
          </p>
        </motion.div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Students', value: loading ? '—' : students.length, icon: Users, color: 'var(--color-primary)' },
            { label: 'Avg Class Score', value: loading ? '—' : (students.length > 0 ? `${Math.round(students.reduce((s, x) => s + x.avgScore, 0) / students.filter(x => x.totalAttempts > 0).length || 0)}%` : '—'), icon: BarChart3, color: '#22C55E' },
            { label: 'Total Attempts', value: loading ? '—' : students.reduce((s, x) => s + x.totalAttempts, 0), icon: BookOpen, color: '#F59E0B' },
            { label: 'Active Students', value: loading ? '—' : students.filter(s => s.totalAttempts > 0).length, icon: Target, color: '#8B5CF6' },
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

        {/* Controls */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
          className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2" size={14} style={{ color: 'var(--color-text-muted)' }} />
            <input type="text" placeholder="Search name / email / roll no..." value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 text-sm"
              style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', color: 'var(--color-text-primary)', outline: 'none' }}
              onFocus={e => e.currentTarget.style.borderColor = 'var(--color-primary)'}
              onBlur={e => e.currentTarget.style.borderColor = 'var(--color-border)'}
            />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Sort:</span>
            {([['attempts', 'Most Active'], ['avgScore', 'Best Score'], ['lastActive', 'Recent'], ['name', 'Name']] as const).map(([v, label]) => (
              <button key={v} onClick={() => setSortBy(v)}
                className="px-3 py-1.5 text-xs font-semibold transition-all"
                style={{
                  background: sortBy === v ? 'var(--color-primary)' : 'var(--color-surface)',
                  color: sortBy === v ? 'white' : 'var(--color-text-secondary)',
                  borderRadius: 'var(--radius-md)',
                  border: `1px solid ${sortBy === v ? 'transparent' : 'var(--color-border)'}`,
                }}>
                {label}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Students table */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)', overflow: 'hidden' }}>
          {/* Column headers */}
          <div className="grid grid-cols-12 gap-2 px-5 py-3 text-[10px] font-bold uppercase tracking-wider"
            style={{ background: 'var(--color-surface-secondary)', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
            <span className="col-span-4">Student</span>
            <span className="col-span-2 text-center">Quizzes Taken</span>
            <span className="col-span-2 text-center">Avg Score</span>
            <span className="col-span-2 text-center">Pass Rate</span>
            <span className="col-span-1 text-center">Last Active</span>
            <span className="col-span-1"></span>
          </div>

          {loading ? (
            <div>
              {[...Array(6)].map((_, i) => (
                <div key={i} className="px-5 py-4 border-b" style={{ borderColor: 'var(--color-border)' }}>
                  <div className="h-5 skeleton rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-20 text-center">
              <Users size={28} className="mx-auto mb-3" style={{ color: 'var(--color-text-muted)' }} />
              <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                {students.length === 0 ? 'No students registered yet.' : 'No students match your search.'}
              </p>
            </div>
          ) : (
            filtered.map((s, i) => (
              <motion.div key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                className="grid grid-cols-12 gap-2 px-5 py-4 items-center cursor-pointer transition-colors"
                style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--color-border)' : 'none' }}
                onClick={() => openStudentModal(s)}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                {/* Student */}
                <div className="col-span-4 flex items-center gap-3">
                  <div className="w-9 h-9 flex-shrink-0 flex items-center justify-center text-sm font-bold text-white"
                    style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-full)' }}>
                    {s.full_name?.charAt(0)?.toUpperCase() ?? 'U'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>{s.full_name || 'Anonymous'}</p>
                    <p className="text-xs truncate" style={{ color: 'var(--color-text-muted)' }}>
                      {s.roll_no ? `${s.roll_no} · ` : ''}{s.email}
                    </p>
                  </div>
                </div>
                {/* Quizzes taken */}
                <div className="col-span-2 text-center">
                  <span className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>{s.totalAttempts}</span>
                  {s.totalAttempts === 0 && <span className="block text-[10px]" style={{ color: 'var(--color-text-muted)' }}>No activity</span>}
                </div>
                {/* Avg score */}
                <div className="col-span-2 text-center">
                  {s.totalAttempts > 0
                    ? <span className="text-sm font-bold" style={{ color: scoreColor(s.avgScore) }}>{s.avgScore}%</span>
                    : <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>—</span>
                  }
                </div>
                {/* Pass rate */}
                <div className="col-span-2 text-center">
                  {s.totalAttempts > 0 ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{
                        background: s.passRate >= 60 ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                        color: s.passRate >= 60 ? 'var(--color-success)' : 'var(--color-danger)',
                      }}>
                      {s.passRate}%
                    </span>
                  ) : <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>—</span>}
                </div>
                {/* Last active */}
                <div className="col-span-1 text-center">
                  <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{fmtDate(s.lastAttemptAt)}</span>
                </div>
                {/* Arrow */}
                <div className="col-span-1 text-right">
                  <ChevronRight size={15} style={{ color: 'var(--color-text-muted)' }} className="inline" />
                </div>
              </motion.div>
            ))
          )}
        </motion.div>
      </div>

      {/* ── Student Detail Modal ───────────────────────────────────────── */}
      <AnimatePresence>
        {selectedStudent && (
          <>
            {/* Backdrop */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}
              onClick={() => setSelectedStudent(null)} />

            {/* Drawer */}
            <motion.div initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 220 }}
              className="fixed right-0 top-0 bottom-0 z-50 overflow-y-auto"
              style={{ width: 'min(480px, 95vw)', background: 'var(--color-surface)', borderLeft: '1px solid var(--color-border)', boxShadow: 'var(--shadow-elevated)' }}>
              <div className="p-6 space-y-5">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 flex items-center justify-center text-lg font-bold text-white"
                      style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-full)' }}>
                      {selectedStudent.full_name?.charAt(0) ?? 'U'}
                    </div>
                    <div>
                      <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                        {selectedStudent.full_name}
                      </h2>
                      <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                        {selectedStudent.roll_no ? `${selectedStudent.roll_no} · ` : ''}{selectedStudent.email}
                      </p>
                    </div>
                  </div>
                  <button onClick={() => setSelectedStudent(null)} className="p-1.5 transition-colors"
                    style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-text-muted)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <X size={18} />
                  </button>
                </div>

                {/* Student stats */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Quizzes', value: selectedStudent.totalAttempts, color: 'var(--color-primary)' },
                    { label: 'Avg Score', value: selectedStudent.totalAttempts > 0 ? `${selectedStudent.avgScore}%` : '—', color: scoreColor(selectedStudent.avgScore) },
                    { label: 'Pass Rate', value: selectedStudent.totalAttempts > 0 ? `${selectedStudent.passRate}%` : '—', color: selectedStudent.passRate >= 60 ? 'var(--color-success)' : 'var(--color-danger)' },
                  ].map(s => (
                    <div key={s.label} className="p-3 text-center" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                      <div className="text-xl font-bold mb-0.5" style={{ color: s.color }}>{s.value}</div>
                      <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{s.label}</div>
                    </div>
                  ))}
                </div>

                {/* Attempt history */}
                <div>
                  <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--color-text-primary)' }}>Quiz History</h3>
                  {loadingAttempts ? (
                    <div className="space-y-2">
                      {[1, 2, 3].map(i => <div key={i} className="h-14 skeleton rounded-xl" />)}
                    </div>
                  ) : studentAttempts.length === 0 ? (
                    <div className="py-10 text-center" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)' }}>
                      <BookOpen size={24} className="mx-auto mb-2" style={{ color: 'var(--color-text-muted)' }} />
                      <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>No quiz attempts yet</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {studentAttempts.map((a, i) => {
                        const passS = a.quizzes?.passing_score ?? 60;
                        const passed = a.score >= passS;
                        return (
                          <motion.div key={a.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                            className="flex items-center gap-3 p-3"
                            style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                            <div className="w-8 h-8 flex items-center justify-center flex-shrink-0"
                              style={{ background: passed ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', borderRadius: 'var(--radius-sm)' }}>
                              {passed ? <CheckCircle size={15} style={{ color: 'var(--color-success)' }} /> : <XCircle size={15} style={{ color: 'var(--color-danger)' }} />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>
                                {a.quizzes?.title || 'Quiz'}
                              </p>
                              <p className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>
                                {fmtDate(a.completed_at)} · {a.time_taken ? fmtTime(a.time_taken) : '—'}
                              </p>
                            </div>
                            <div className="flex items-center gap-3 flex-shrink-0">
                              <div className="text-right">
                                <div className="text-sm font-bold" style={{ color: scoreColor(a.score) }}>{a.score}%</div>
                                <div className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>Pass: {passS}%</div>
                              </div>
                              <button
                                onClick={() => handleResetAttempt(a.id)}
                                title="Reset Attempt (Allow Student Retest)"
                                className="px-2.5 py-1.5 hover:bg-rose-500/10 text-rose-500 rounded-lg transition-colors text-xs font-semibold flex items-center gap-1 border border-rose-500/20 cursor-pointer"
                              >
                                <RotateCcw size={12} /> Reset
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
