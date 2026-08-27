'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import {
  Trophy, Users, Target, Clock, ArrowLeft,
  Search, BarChart3, CheckCircle, XCircle,
  FileSpreadsheet, Award, AlertTriangle, HelpCircle, RotateCcw
} from 'lucide-react';
import Link from 'next/link';
import { getQuizAnalyticsDetails, resetStudentQuizAttempt } from '@/lib/actions/quiz';

type Attempt = {
  id: string;
  student_id: string;
  score: number;
  xp_earned: number;
  time_taken: number;
  completed_at: string;
  violation_count?: number;
  answers: any[];
  profiles: { id: string; full_name: string; email: string; roll_no: string; };
};

type QuestionStat = {
  qNum: number;
  text: string;
  options: string[];
  correct_answer: number;
  difficulty: string;
  totalAttempted: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  optionCounts: number[];
};

export default function QuizAnalyticsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [quiz, setQuiz] = useState<any>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [questionStats, setQuestionStats] = useState<QuestionStat[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [downloading, setDownloading] = useState(false);
  const [activeTab, setActiveTab] = useState<'students' | 'questions'>('students');

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      setLoading(true);
      try {
        const res = await getQuizAnalyticsDetails(id as string);
        if (res.quiz) setQuiz(res.quiz);
        if (res.attempts) setAttempts(res.attempts as unknown as Attempt[]);
        if (res.questionStats) setQuestionStats(res.questionStats as QuestionStat[]);
      } catch (err) {
        console.error('Error fetching quiz analytics details:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [id]);

  const filtered = attempts.filter(a =>
    a.profiles?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.profiles?.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.profiles?.roll_no?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const passScore = quiz?.passing_score ?? 60;
  const totalQ = quiz?.quiz_questions?.[0]?.count ?? 0;
  const passCount = attempts.filter(a => a.score >= passScore).length;
  const avgScore = attempts.length > 0 ? (attempts.reduce((s, a) => s + a.score, 0) / attempts.length) : 0;
  const avgTime = attempts.length > 0 ? (attempts.reduce((s, a) => s + (a.time_taken || 0), 0) / attempts.length) : 0;
  const highestScore = attempts.length > 0 ? Math.max(...attempts.map(a => a.score)) : 0;

  const fmtTime = (s: number) => `${Math.floor(s / 60)}m ${Math.round(s % 60)}s`;
  const scoreColor = (s: number) => s >= passScore ? 'var(--color-success)' : 'var(--color-danger)';

  const handleResetStudent = async (attemptId: string, studentName?: string, studentId?: string) => {
    if (!window.confirm(`Are you sure you want to reset the attempt for ${studentName || 'this student'}? This will delete their attempt record and grant permission to retake the live test.`)) return;

    const res = await resetStudentQuizAttempt(attemptId, studentId, quiz?.id || (id as string));
    if (!res.success) {
      alert('Failed to reset attempt: ' + res.error);
    } else {
      setAttempts(prev => prev.filter(a => (studentId ? a.student_id !== studentId : a.id !== attemptId)));
      router.refresh();
      alert(`Retest approved! ${studentName || 'The student'} can now retake this live assessment using code "${quiz?.join_code || (id as string)}".`);
    }
  };

  // ── Excel download (3 sheets) ─────────────────────────────────────────────
  const downloadExcel = useCallback(async () => {
    setDownloading(true);
    try {
      const XLSX = await import('xlsx');
      const wb = XLSX.utils.book_new();

      // Sheet 1 – Summary
      const summaryRows = [
        { Metric: 'Quiz Title', Value: quiz?.title || '—' },
        { Metric: 'Total Participants', Value: attempts.length },
        { Metric: 'Pass Score (%)', Value: passScore },
        { Metric: 'Passed', Value: passCount },
        { Metric: 'Failed', Value: attempts.length - passCount },
        { Metric: 'Pass Rate', Value: `${attempts.length > 0 ? Math.round((passCount / attempts.length) * 100) : 0}%` },
        { Metric: 'Average Score', Value: `${avgScore.toFixed(1)}%` },
        { Metric: 'Highest Score', Value: `${highestScore}%` },
        { Metric: 'Lowest Score', Value: attempts.length > 0 ? `${Math.min(...attempts.map(a => a.score))}%` : '—' },
        { Metric: 'Avg Time Taken', Value: fmtTime(avgTime) },
        { Metric: 'Total Questions', Value: totalQ || questionStats.length },
        { Metric: 'Downloaded At', Value: new Date().toLocaleString('en-IN') },
      ];
      const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
      wsSummary['!cols'] = [{ wch: 24 }, { wch: 32 }];
      XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

      // Sheet 2 – Student Results (with per-question answer columns)
      const studentRows = attempts.map((a, i) => {
        const base: Record<string, any> = {
          'Rank': i + 1,
          'Student Name': a.profiles?.full_name || '—',
          'Roll No': a.profiles?.roll_no || '—',
          'Email': a.profiles?.email || '—',
          'Score (%)': a.score,
          'Correct': Math.round((a.score / 100) * (totalQ || questionStats.length)),
          'Result': a.score >= passScore ? 'PASS' : 'FAIL',
          'Time Taken': a.time_taken ? fmtTime(a.time_taken) : '—',
          'XP Earned': a.xp_earned ?? 0,
          'Violations': a.violation_count ?? 0,
          'Submitted At': a.completed_at ? new Date(a.completed_at).toLocaleString('en-IN') : '—',
        };

        // Match answer by question_id or position
        const answersList = Array.isArray(a.answers) ? a.answers : [];
        questionStats.forEach((qs, qIdx) => {
          const ans = answersList.find((x: any) => x.question_id && questionStats.some(q => q.qNum === qs.qNum && x.question_id.includes(q.text.slice(0, 8))))
            || answersList[qIdx];
          
          if (ans) {
            if (ans.is_correct) {
              base[`Q${qs.qNum}`] = 'Correct';
            } else if (ans.selected_index !== undefined && ans.selected_index !== null && ans.selected_index >= 0) {
              const selectedOptText = qs.options[ans.selected_index] || `Option ${ans.selected_index + 1}`;
              base[`Q${qs.qNum}`] = `Wrong (${selectedOptText})`;
            } else {
              base[`Q${qs.qNum}`] = 'Skipped';
            }
          } else {
            base[`Q${qs.qNum}`] = 'Skipped';
          }
        });
        return base;
      });
      const wsStudents = XLSX.utils.json_to_sheet(studentRows);
      const baseCols = [{ wch: 6 }, { wch: 26 }, { wch: 14 }, { wch: 30 }, { wch: 10 }, { wch: 9 }, { wch: 8 }, { wch: 12 }, { wch: 10 }, { wch: 10 }, { wch: 22 }];
      const qCols = questionStats.map(() => ({ wch: 20 }));
      wsStudents['!cols'] = [...baseCols, ...qCols];
      XLSX.utils.book_append_sheet(wb, wsStudents, 'Student Results');

      // Sheet 3 – Question Analysis
      const qRows = questionStats.map(qs => {
        const total = attempts.length || 1;
        const accuracy = total > 0 ? Math.round((qs.correctCount / total) * 100) : 0;

        return {
          'Q#': qs.qNum,
          'Question': qs.text,
          'Difficulty': qs.difficulty,
          'Correct Answer': qs.options[qs.correct_answer] ?? `Option ${qs.correct_answer + 1}`,
          'Total Attempted': qs.totalAttempted,
          'Correct': qs.correctCount,
          'Wrong': qs.wrongCount ?? 0,
          'Skipped': qs.skippedCount,
          'Accuracy (%)': accuracy,
          'Difficulty Rating': accuracy >= 80 ? 'Easy' : accuracy >= 50 ? 'Medium' : 'Hard',
          'Option A Count': qs.optionCounts[0] ?? 0,
          'Option B Count': qs.optionCounts[1] ?? 0,
          'Option C Count': qs.optionCounts[2] ?? 0,
          'Option D Count': qs.optionCounts[3] ?? 0,
          'Option A Text': qs.options[0] ?? '—',
          'Option B Text': qs.options[1] ?? '—',
          'Option C Text': qs.options[2] ?? '—',
          'Option D Text': qs.options[3] ?? '—',
        };
      });
      const wsQ = XLSX.utils.json_to_sheet(qRows);
      wsQ['!cols'] = [
        { wch: 5 }, { wch: 55 }, { wch: 10 }, { wch: 30 }, { wch: 14 },
        { wch: 9 }, { wch: 9 }, { wch: 9 }, { wch: 12 }, { wch: 16 },
        { wch: 14 }, { wch: 14 }, { wch: 14 }, { wch: 14 },
        { wch: 25 }, { wch: 25 }, { wch: 25 }, { wch: 25 }
      ];
      XLSX.utils.book_append_sheet(wb, wsQ, 'Question Analysis');

      const safeTitle = (quiz?.title || 'quiz').replace(/[^a-z0-9]/gi, '_').slice(0, 40);
      XLSX.writeFile(wb, `${safeTitle}_Analytics_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (err) {
      console.error('Excel export failed:', err);
      alert('Export failed. Make sure the xlsx package is installed.');
    }
    setDownloading(false);
  }, [attempts, quiz, passScore, totalQ, passCount, avgScore, highestScore, avgTime, questionStats, fmtTime]);

  if (loading) {
    return (
      <AdminLayout role="admin">
        <div className="max-w-7xl mx-auto space-y-6 animate-pulse">
          {/* Header Skeleton */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-200 dark:bg-slate-800" />
              <div className="space-y-2">
                <div className="w-48 h-6 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="w-32 h-4 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            </div>
            <div className="w-36 h-10 rounded-lg bg-slate-200 dark:bg-slate-800" />
          </div>

          {/* KPI Cards Skeleton */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 space-y-3">
                <div className="w-8 h-8 rounded-md bg-slate-200 dark:bg-slate-800" />
                <div className="w-16 h-6 rounded bg-slate-200 dark:bg-slate-800" />
                <div className="w-20 h-3 rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            ))}
          </div>

          {/* Content Skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
            <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 h-72" />
            <div className="lg:col-span-3 p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50 h-72" />
          </div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout role="admin">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
          className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button onClick={() => router.back()}
              className="w-9 h-9 flex items-center justify-center transition-colors"
              style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
              onMouseLeave={e => e.currentTarget.style.background = 'var(--color-surface)'}>
              <ArrowLeft size={17} style={{ color: 'var(--color-text-muted)' }} />
            </button>
            <div>
              <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
                {quiz?.title} — Results
              </h1>
              <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                {attempts.length} student{attempts.length !== 1 ? 's' : ''} attempted · Pass score: {passScore}%
              </p>
            </div>
          </div>

          {/* ⬇ Excel Download Button */}
          <button
            onClick={downloadExcel}
            disabled={downloading || attempts.length === 0}
            className="flex items-center gap-2.5 px-5 py-2.5 text-sm font-semibold text-white transition-all disabled:opacity-50"
            style={{
              background: 'linear-gradient(135deg, #22C55E, #16A34A)',
              borderRadius: 'var(--radius-md)',
              boxShadow: '0 4px 14px rgba(34,197,94,0.3)',
            }}
            onMouseEnter={e => !downloading && (e.currentTarget.style.filter = 'brightness(1.1)')}
            onMouseLeave={e => (e.currentTarget.style.filter = 'brightness(1)')}>
            {downloading
              ? <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
              : <FileSpreadsheet size={16} />
            }
            {downloading ? 'Generating...' : 'Download Excel'}
          </button>
        </motion.div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { label: 'Participants', value: attempts.length, icon: Users, color: 'var(--color-primary)' },
            { label: 'Avg Score', value: `${avgScore.toFixed(1)}%`, icon: Target, color: '#3B82F6' },
            { label: 'Highest Score', value: `${highestScore}%`, icon: Trophy, color: '#F59E0B' },
            { label: 'Pass Rate', value: `${attempts.length > 0 ? Math.round((passCount / attempts.length) * 100) : 0}%`, icon: Award, color: '#22C55E' },
            { label: 'Avg Time', value: attempts.length > 0 ? fmtTime(avgTime) : '—', icon: Clock, color: '#8B5CF6' },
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

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 border-b" style={{ borderColor: 'var(--color-border)' }}>
          <button
            onClick={() => setActiveTab('students')}
            className="flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer"
            style={{
              borderColor: activeTab === 'students' ? 'var(--color-primary)' : 'transparent',
              color: activeTab === 'students' ? 'var(--color-primary)' : 'var(--color-text-muted)',
            }}
          >
            <Users size={16} /> Student Leaderboard & Results ({attempts.length})
          </button>
          <button
            onClick={() => setActiveTab('questions')}
            className="flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-all cursor-pointer"
            style={{
              borderColor: activeTab === 'questions' ? 'var(--color-primary)' : 'transparent',
              color: activeTab === 'questions' ? 'var(--color-primary)' : 'var(--color-text-muted)',
            }}
          >
            <BarChart3 size={16} /> Question-wise Detailed Analysis ({questionStats.length})
          </button>
        </div>

        {activeTab === 'students' ? (
          /* Score breakdown + table */
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
            {/* Score breakdown */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
              className="p-6" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
              <h3 className="text-sm font-semibold mb-5" style={{ color: 'var(--color-text-primary)' }}>Score Breakdown</h3>
              <div className="space-y-4">
                {[
                  { label: 'Excellent (≥80%)', count: attempts.filter(a => a.score >= 80).length, color: '#22C55E' },
                  { label: 'Good (60–79%)',    count: attempts.filter(a => a.score >= 60 && a.score < 80).length, color: '#3B82F6' },
                  { label: 'Failed (<60%)',    count: attempts.filter(a => a.score < 60).length, color: '#EF4444' },
                ].map(item => (
                  <div key={item.label}>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{item.label}</span>
                      <span className="text-xs font-bold" style={{ color: item.color }}>{item.count}</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-secondary)' }}>
                      <motion.div className="h-full rounded-full" style={{ background: item.color }}
                        initial={{ width: 0 }} animate={{ width: attempts.length > 0 ? `${(item.count / attempts.length) * 100}%` : '0%' }}
                        transition={{ duration: 0.8 }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t" style={{ borderColor: 'var(--color-border)' }}>
                <p className="text-xs font-semibold mb-2" style={{ color: 'var(--color-text-secondary)' }}>Quick actions</p>
                <Link href="/admin/users">
                  <button className="w-full py-2 text-xs font-semibold transition-colors cursor-pointer"
                    style={{ background: 'var(--color-surface-secondary)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--color-primary-subtle)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}>
                    View All Students →
                  </button>
                </Link>
              </div>
            </motion.div>

            {/* Results table */}
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
              className="lg:col-span-3 overflow-hidden"
              style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
              {/* Table toolbar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4"
                style={{ borderBottom: '1px solid var(--color-border)' }}>
                <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                  Student Results ({filtered.length})
                </h3>
                <div className="relative w-full sm:w-64">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2" size={13} style={{ color: 'var(--color-text-muted)' }} />
                  <input type="text" placeholder="Search by name / email / roll..." value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 text-xs"
                    style={{ background: 'var(--color-surface-secondary)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', color: 'var(--color-text-primary)', outline: 'none' }}
                    onFocus={e => e.currentTarget.style.borderColor = 'var(--color-primary)'}
                    onBlur={e => e.currentTarget.style.borderColor = 'var(--color-border)'}
                  />
                </div>
              </div>

              {/* Column header */}
              <div className="grid grid-cols-12 gap-2 px-5 py-2.5 text-[10px] font-bold uppercase tracking-wider"
                style={{ background: 'var(--color-surface-secondary)', borderBottom: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
                <span className="col-span-1">#</span>
                <span className="col-span-3">Student</span>
                <span className="col-span-2 text-center">Score</span>
                <span className="col-span-2 text-center">Result</span>
                <span className="col-span-2 text-center">Time</span>
                <span className="col-span-2 text-right">Allow Retest</span>
              </div>

              {/* Rows */}
              <div className="overflow-y-auto" style={{ maxHeight: 480 }}>
                {filtered.length === 0 ? (
                  <div className="py-20 text-center">
                    <Users size={28} className="mx-auto mb-3" style={{ color: 'var(--color-text-muted)' }} />
                    <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
                      {attempts.length === 0 ? 'No students have attempted this quiz yet.' : 'No students match your search.'}
                    </p>
                  </div>
                ) : (
                  filtered.map((a, i) => {
                    const passed = a.score >= passScore;
                    return (
                      <div key={a.id}
                        className="grid grid-cols-12 gap-2 px-5 py-3.5 items-center transition-colors"
                        style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--color-border)' : 'none' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        {/* Rank */}
                        <div className="col-span-1 text-xs font-bold" style={{
                          color: i === 0 ? '#F59E0B' : i === 1 ? '#9CA3AF' : i === 2 ? '#CD7C34' : 'var(--color-text-muted)'
                        }}>
                          {i + 1}
                        </div>
                        {/* Student */}
                        <div className="col-span-3">
                          <Link href={`/admin/users/${a.profiles?.id}`}>
                            <p className="text-xs font-semibold truncate transition-colors"
                              style={{ color: 'var(--color-text-primary)' }}
                              onMouseEnter={e => e.currentTarget.style.color = 'var(--color-primary)'}
                              onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-primary)'}>
                              {a.profiles?.full_name || '—'}
                            </p>
                          </Link>
                          <p className="text-[10px] truncate" style={{ color: 'var(--color-text-muted)' }}>
                            {a.profiles?.roll_no ? `${a.profiles.roll_no} · ` : ''}{a.profiles?.email || '—'}
                          </p>
                        </div>
                        {/* Score */}
                        <div className="col-span-2 text-center">
                          <span className="text-sm font-bold" style={{ color: scoreColor(a.score) }}>{a.score}%</span>
                        </div>
                        {/* Pass/Fail */}
                        <div className="col-span-2 text-center">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded-full"
                            style={{
                              background: passed ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                              color: passed ? 'var(--color-success)' : 'var(--color-danger)',
                            }}>
                            {passed ? <CheckCircle size={10} /> : <XCircle size={10} />}
                            {passed ? 'Pass' : 'Fail'}
                          </span>
                        </div>
                        {/* Time */}
                        <div className="col-span-2 text-center">
                          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>
                            {a.time_taken ? fmtTime(a.time_taken) : '—'}
                          </span>
                        </div>
                        {/* Action - Allow Retest */}
                        <div className="col-span-2 text-right">
                          <button
                            onClick={() => handleResetStudent(a.id, a.profiles?.full_name, a.student_id)}
                            className="px-2.5 py-1 text-[11px] font-semibold rounded-md inline-flex items-center gap-1.5 ml-auto transition-all cursor-pointer"
                            style={{
                              background: 'rgba(239,68,68,0.1)',
                              color: '#EF4444',
                              border: '1px solid rgba(239,68,68,0.2)',
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.2)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
                            title="Reset attempt and allow student to retake live test"
                          >
                            <RotateCcw size={12} /> Allow Retest
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </div>
        ) : (
          /* Question-wise Analysis Tab */
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            {questionStats.length === 0 ? (
              <div className="p-12 text-center" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)' }}>
                <HelpCircle size={32} className="mx-auto mb-3 text-slate-400" />
                <h3 className="text-base font-bold text-slate-700">No Question Analytics Yet</h3>
                <p className="text-xs text-slate-500 mt-1">Detailed question stats will populate as students complete this test.</p>
              </div>
            ) : (
              questionStats.map((qs) => {
                const total = attempts.length || 1;
                const accuracy = Math.round((qs.correctCount / total) * 100);
                const wrongCount = qs.wrongCount ?? 0;
                const wrongPct = Math.round((wrongCount / total) * 100);
                const skippedPct = Math.round((qs.skippedCount / total) * 100);
                const accColor = accuracy >= 70 ? 'var(--color-success)' : accuracy >= 40 ? '#F59E0B' : 'var(--color-danger)';

                return (
                  <div key={qs.qNum} className="p-5 space-y-4" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-1)' }}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--color-border)' }}>
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 flex items-center justify-center text-xs font-bold rounded-lg text-white" style={{ background: 'var(--color-primary)' }}>
                          Q{qs.qNum}
                        </span>
                        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                          {qs.text}
                        </h4>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 uppercase rounded-full" style={{ background: 'var(--color-surface-secondary)', color: 'var(--color-text-muted)' }}>
                          {qs.difficulty}
                        </span>
                        <span className="text-xs font-bold px-2.5 py-1 rounded-md" style={{ background: `${accColor}15`, color: accColor }}>
                          {accuracy}% Accuracy
                        </span>
                      </div>
                    </div>

                    {/* Stats Row */}
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="p-3 rounded-xl" style={{ background: 'rgba(16, 185, 129, 0.12)', border: '2px solid #10B981' }}>
                        <div className="text-lg font-black" style={{ color: '#10B981' }}>{qs.correctCount}</div>
                        <div className="text-[11px] font-bold uppercase tracking-wide" style={{ color: '#059669' }}>Correct ({accuracy}%)</div>
                      </div>
                      <div className="p-3 rounded-xl" style={{ background: 'rgba(244, 63, 94, 0.12)', border: '2px solid #F43F5E' }}>
                        <div className="text-lg font-black" style={{ color: '#F43F5E' }}>{wrongCount}</div>
                        <div className="text-[11px] font-bold uppercase tracking-wide" style={{ color: '#E11D48' }}>Wrong ({wrongPct}%)</div>
                      </div>
                      <div className="p-3 rounded-xl" style={{ background: 'rgba(245, 158, 11, 0.12)', border: '2px solid #F59E0B' }}>
                        <div className="text-lg font-black" style={{ color: '#F59E0B' }}>{qs.skippedCount}</div>
                        <div className="text-[11px] font-bold uppercase tracking-wide" style={{ color: '#D97706' }}>Skipped ({skippedPct}%)</div>
                      </div>
                    </div>

                    {/* Options Breakdown */}
                    <div className="space-y-2">
                      <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Options Distribution</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {qs.options.map((opt, optIdx) => {
                          const isCorrect = optIdx === qs.correct_answer;
                          const count = qs.optionCounts[optIdx] ?? 0;
                          const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                          return (
                            <div
                              key={optIdx}
                              className="p-3 rounded-xl text-xs relative overflow-hidden flex items-center justify-between transition-all"
                              style={
                                isCorrect
                                  ? {
                                      background: '#064E3B',
                                      border: '2px solid #10B981',
                                      color: '#FFFFFF',
                                    }
                                  : {
                                      background: '#1E293B',
                                      border: '1px solid #334155',
                                      color: '#FFFFFF',
                                    }
                              }
                            >
                              <div className="flex items-center gap-2.5 z-10 min-w-0 pr-2">
                                <span
                                  className="w-6 h-6 flex items-center justify-center text-xs font-black rounded-lg flex-shrink-0"
                                  style={
                                    isCorrect
                                      ? { background: '#10B981', color: '#FFFFFF' }
                                      : { background: '#475569', color: '#FFFFFF' }
                                  }
                                >
                                  {String.fromCharCode(65 + optIdx)}
                                </span>
                                <span className="truncate font-semibold" style={{ color: '#FFFFFF' }}>{opt}</span>
                                {isCorrect && <CheckCircle size={16} className="text-[#34D399] flex-shrink-0 ml-1" />}
                              </div>
                              <span
                                className="text-[12px] font-extrabold z-10 flex-shrink-0 ml-2"
                                style={{ color: isCorrect ? '#34D399' : '#94A3B8' }}
                              >
                                {count} ({pct}%)
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </motion.div>
        )}
      </div>
    </AdminLayout>
  );
}
