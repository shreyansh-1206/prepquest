'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import {
  Trophy, Users, Target, Clock, ArrowLeft,
  Search, Download, TrendingUp, BarChart3, CheckCircle, XCircle,
  FileSpreadsheet, Award
} from 'lucide-react';
import Link from 'next/link';

type Attempt = {
  id: string;
  student_id: string;
  score: number;
  xp_earned: number;
  time_taken: number;
  completed_at: string;
  violation_count?: number;
  profiles: {
    id: string;
    full_name: string;
    email: string;
    roll_no?: string;
  };
};

export default function QuizAnalyticsPage() {
  const { id } = useParams();
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [quiz, setQuiz] = useState<any>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    async function fetchData() {
      if (!id) return;
      setLoading(true);

      const { data: quizRes } = await supabase
        .from('quizzes')
        .select('*, quiz_questions(count)')
        .eq('id', id)
        .maybeSingle();

      if (quizRes) setQuiz(quizRes);

      // Fetch attempts directly without requiring inner joins
      const { data: rawAttempts } = await supabase
        .from('quiz_attempts')
        .select('*')
        .eq('quiz_id', id)
        .order('score', { ascending: false })
        .order('time_taken', { ascending: true });

      if (rawAttempts && rawAttempts.length > 0) {
        const studentIds = Array.from(new Set(rawAttempts.map((a: any) => a.student_id).filter(Boolean)));
        const profileMap = new Map<string, any>();

        if (studentIds.length > 0) {
          const { data: profs } = await supabase
            .from('profiles')
            .select('id, full_name, email, roll_no')
            .in('id', studentIds);

          if (profs) {
            profs.forEach((p: any) => profileMap.set(p.id, p));
          }
        }

        const merged: Attempt[] = rawAttempts.map((a: any) => {
          const prof = profileMap.get(a.student_id);
          
          let name = prof?.full_name?.trim();
          let email = prof?.email?.trim();

          if (!name && email) {
            const handle = email.split('@')[0];
            name = handle.split('.').map((part: string) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ');
          }

          if (!name) {
            name = a.student_id ? `User (${a.student_id.slice(0, 8)})` : 'Student';
          }

          return {
            id: a.id,
            student_id: a.student_id,
            score: a.score,
            xp_earned: a.xp_earned || 0,
            time_taken: a.time_taken || 0,
            completed_at: a.completed_at,
            violation_count: a.violation_count || 0,
            profiles: {
              id: a.student_id,
              full_name: name,
              email: email || '—',
              roll_no: prof?.roll_no || '—',
            },
          };
        });

        setAttempts(merged);
      } else {
        setAttempts([]);
      }

      setLoading(false);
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

  // ── Excel download using xlsx ─────────────────────────────────────────────
  const downloadExcel = useCallback(async () => {
    setDownloading(true);
    try {
      const XLSX = await import('xlsx');
      const rows = attempts.map((a, i) => ({
        '#': i + 1,
        'Student Name': a.profiles?.full_name || '—',
        'Roll No': a.profiles?.roll_no || '—',
        'Email': a.profiles?.email || '—',
        'Score (%)': a.score,
        'Total Questions': totalQ || '—',
        'Time Taken': a.time_taken ? fmtTime(a.time_taken) : '—',
        'Result': a.score >= passScore ? 'PASS' : 'FAIL',
        'XP Earned': a.xp_earned ?? 0,
        'Violations': a.violation_count ?? 0,
        'Submitted At': a.completed_at ? new Date(a.completed_at).toLocaleString('en-IN') : '—',
      }));

      const ws = XLSX.utils.json_to_sheet(rows);
      // Column widths
      ws['!cols'] = [
        { wch: 4 }, { wch: 24 }, { wch: 14 }, { wch: 28 },
        { wch: 12 }, { wch: 16 }, { wch: 12 }, { wch: 8 },
        { wch: 10 }, { wch: 10 }, { wch: 22 },
      ];

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Results');

      // Summary sheet
      const summaryRows = [
        { Metric: 'Quiz Title', Value: quiz?.title || '—' },
        { Metric: 'Total Participants', Value: attempts.length },
        { Metric: 'Pass Score (%)', Value: passScore },
        { Metric: 'Passed', Value: passCount },
        { Metric: 'Failed', Value: attempts.length - passCount },
        { Metric: 'Pass Rate', Value: `${attempts.length > 0 ? Math.round((passCount / attempts.length) * 100) : 0}%` },
        { Metric: 'Average Score', Value: `${avgScore.toFixed(1)}%` },
        { Metric: 'Highest Score', Value: `${highestScore}%` },
        { Metric: 'Avg Time Taken', Value: fmtTime(avgTime) },
        { Metric: 'Downloaded At', Value: new Date().toLocaleString('en-IN') },
      ];
      const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
      wsSummary['!cols'] = [{ wch: 22 }, { wch: 30 }];
      XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

      const safeTitle = (quiz?.title || 'quiz').replace(/[^a-z0-9]/gi, '_').slice(0, 40);
      const date = new Date().toISOString().slice(0, 10);
      XLSX.writeFile(wb, `${safeTitle}_Results_${date}.xlsx`);
    } catch (err) {
      console.error('Excel export failed:', err);
      alert('Export failed. Make sure the xlsx package is installed.');
    }
    setDownloading(false);
  }, [attempts, quiz, passScore, totalQ, passCount, avgScore, highestScore, avgTime]);

  if (loading) {
    return (
      <AdminLayout role="admin">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2" style={{ borderColor: 'var(--color-primary)' }} />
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

        {/* Score breakdown + table */}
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
                <button className="w-full py-2 text-xs font-semibold transition-colors"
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
              <span className="col-span-4">Student</span>
              <span className="col-span-2 text-center">Score</span>
              <span className="col-span-2 text-center">Result</span>
              <span className="col-span-2 text-center">Time</span>
              <span className="col-span-1 text-center">Flags</span>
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
                      <div className="col-span-4">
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
                      {/* Violations */}
                      <div className="col-span-1 text-center">
                        <span className={`text-xs font-bold ${(a.violation_count ?? 0) > 0 ? '' : ''}`}
                          style={{ color: (a.violation_count ?? 0) > 0 ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
                          {a.violation_count ?? 0}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </AdminLayout>
  );
}
