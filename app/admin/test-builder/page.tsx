'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { createQuiz, updateQuiz } from '@/lib/actions/questions';
import type { Question, Class } from '@/lib/supabase/types';
import {
  Plus, Search, Check, AlertCircle, Zap, Trash2, Eye, Loader2
} from 'lucide-react';
import { cn } from '@/lib/cn';

function TestBuilderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const editId = searchParams.get('id');
  const supabase = createClient();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [, setClasses] = useState<Class[]>([]);
  const [selectedQs, setSelectedQs] = useState<Question[]>([]);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Quiz settings
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState(15);
  const [passingScore, setPassingScore] = useState(60);
  const [status, setStatus] = useState<'active' | 'draft'>('active');
  const [joinCode, setJoinCode] = useState('');

  useEffect(() => {
    async function load() {
      const [{ data: qs }, { data: cls }] = await Promise.all([
        supabase.from('questions').select('*').eq('status', 'active').order('created_at', { ascending: false }),
        supabase.from('classes').select('*').order('created_at', { ascending: false }),
      ]);
      setQuestions((qs ?? []) as Question[]);
      setClasses((cls ?? []) as Class[]);

      if (editId) {
        const { data: quiz } = await supabase
          .from('quizzes')
          .select('*, quiz_questions(question_id)')
          .eq('id', editId)
          .single();

        if (quiz) {
          setTitle(quiz.title);
          setDuration(quiz.duration);
          setPassingScore(quiz.passing_score);
          setStatus(quiz.status);
          setJoinCode(quiz.join_code || quiz.id.split('-')[0].substring(0, 6).toUpperCase());

          const qIds = quiz.quiz_questions.map((qq: any) => qq.question_id);
          const { data: qData } = await supabase.from('questions').select('*').in('id', qIds);
          if (qData) {
            setSelectedQs(qData as Question[]);
          }
        }
      }
    }
    load();
  }, [editId]);

  const filtered = questions.filter(q => {
    const matchSearch = q.text.toLowerCase().includes(search.toLowerCase()) || q.company.toLowerCase().includes(search.toLowerCase());
    return matchSearch && !selectedQs.find(s => s.id === q.id);
  });

  const addQuestion = (q: Question) => setSelectedQs(prev => [...prev, q]);
  const removeQuestion = (id: string) => setSelectedQs(prev => prev.filter(q => q.id !== id));

  const handleSave = async () => {
    if (!title.trim()) { setError('Please enter a quiz title.'); return; }
    if (selectedQs.length === 0) { setError('Please add at least one question.'); return; }
    setSaving(true); setError(null);

    const totalXP = selectedQs.reduce((sum, q) => sum + q.xp_reward, 0);
    const totalCoins = selectedQs.reduce((sum, q) => sum + q.coin_reward, 0);

    const catCount = selectedQs.reduce((acc, q) => { acc[q.category] = (acc[q.category] ?? 0) + 1; return acc; }, {} as Record<string, number>);
    const category = Object.entries(catCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'reading comprehension';
    const compCount = selectedQs.reduce((acc, q) => { acc[q.company] = (acc[q.company] ?? 0) + 1; return acc; }, {} as Record<string, number>);
    const company = Object.entries(compCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'general';
    const diffCount = selectedQs.reduce((acc, q) => { acc[q.difficulty] = (acc[q.difficulty] ?? 0) + 1; return acc; }, {} as Record<string, number>);
    const difficulty: 'easy' | 'medium' | 'hard' = diffCount.hard > (diffCount.easy ?? 0) ? 'hard' : (diffCount.easy ?? 0) > (diffCount.medium ?? 0) ? 'easy' : 'medium';

    const baseData = {
      title,
      duration,
      passing_score: passingScore,
      xp_reward: totalXP,
      coin_reward: totalCoins,
      status,
      questionIds: selectedQs.map(q => q.id),
    };

    let result;
    if (editId) {
      result = await updateQuiz(editId, baseData);
    } else {
      result = await createQuiz({ ...baseData, category, company, difficulty });
    }

    if (result.error) {
      setError(result.error);
    } else {
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        router.push('/admin/quizzes');
      }, 1500);
    }
    setSaving(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
            <Zap size={24} style={{ color: 'var(--color-primary)' }} /> {editId ? 'Edit Assessment' : 'New Assessment'}
          </h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Configure question distribution, passing score limits, and test parameters</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="px-5 py-2.5 text-xs font-semibold transition-colors flex items-center gap-1.5"
            style={{ background: 'var(--color-surface-secondary)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-md)' }}>
            <Eye size={14} /> Preview
          </button>
          <button onClick={handleSave} disabled={saving} className="btn-primary px-5 py-2.5 text-xs gap-1.5">
            {saving ? <Loader2 className="animate-spin" size={14} /> : <Check size={14} />}
            {editId ? 'Update Assessment' : 'Publish Assessment'}
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 p-3.5 text-xs font-semibold" style={{ background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--color-danger)' }}>
          <AlertCircle size={15} /> {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* TOP LEFT: Quiz Details */}
        <div className="lg:col-span-2 p-6 space-y-6"
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Assessment Parameters</h3>
          
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Assessment Title</label>
              <input value={title} onChange={e => setTitle(e.target.value)}
                placeholder="e.g. TCS Verbal Ability Diagnostic Mock" className="w-full px-4 py-2 text-sm clay-input" />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Duration</label>
                  <span className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>{duration} mins</span>
                </div>
                <input type="range" min="5" max="120" step="5" value={duration} onChange={e => setDuration(+e.target.value)}
                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-[var(--color-primary)]" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Passing Score</label>
                  <span className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>{passingScore}%</span>
                </div>
                <input type="range" min="0" max="100" step="5" value={passingScore} onChange={e => setPassingScore(+e.target.value)}
                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-[var(--color-primary)]" />
              </div>
            </div>
          </div>
        </div>

        {/* TOP RIGHT: Live Settings */}
        <div className="p-6 flex flex-col justify-between"
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <div>
            <h3 className="text-sm font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>Live Configuration</h3>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Publish this mock test to immediately generate a student access protocol</p>
            
            <div className="flex items-center justify-between my-6">
              <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Status</span>
              <button 
                onClick={() => setStatus(status === 'active' ? 'draft' : 'active')}
                className="w-10 h-6 rounded-full p-0.5 transition-colors duration-200"
                style={{ background: status === 'active' ? 'var(--color-success)' : 'var(--color-border)' }}
              >
                <motion.div 
                  layout
                  className="w-5 h-5 bg-white rounded-full shadow-md"
                  animate={{ x: status === 'active' ? 16 : 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                />
              </button>
            </div>
          </div>

          <div className="p-4 text-center space-y-1.5" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--color-border)' }}>
            <span className="text-[10px] uppercase font-bold tracking-wider" style={{ color: 'var(--color-text-muted)' }}>Classroom Join Code</span>
            <div className="text-2xl font-bold tracking-widest font-mono" style={{ color: 'var(--color-primary)' }}>{joinCode || '------'}</div>
            <p className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>Use this code for offline test access and live leaderboard sync</p>
          </div>
        </div>

        {/* BOTTOM LEFT: Questions in Quiz */}
        <div className="lg:col-span-2 p-6 space-y-6"
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--color-border)' }}>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Questions in Assessment ({selectedQs.length})</h3>
            {selectedQs.length > 0 && (
              <button onClick={() => setSelectedQs([])} className="text-xs font-semibold" style={{ color: 'var(--color-danger)' }}>Clear all</button>
            )}
          </div>
          
          <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-hide">
            <AnimatePresence>
              {selectedQs.map((q, idx) => (
                <motion.div 
                  key={q.id} 
                  initial={{ opacity: 0, y: 8 }} 
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-4 flex items-start gap-3 transition-colors"
                  style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}
                >
                  <div className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0 mt-0.5"
                    style={{ background: 'var(--color-primary)' }}>
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>{q.text}</p>
                    <div className="flex items-center gap-1.5 mt-2">
                      <span className="text-[9px] font-bold px-1.5 py-0.5 uppercase" style={{ background: 'rgba(109,93,252,0.1)', color: 'var(--color-primary)', borderRadius: 'var(--radius-full)' }}>{q.category}</span>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 capitalize" style={{
                        background: q.difficulty === 'easy' ? 'rgba(34,197,94,0.1)' : q.difficulty === 'medium' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                        color: q.difficulty === 'easy' ? 'var(--color-success)' : q.difficulty === 'medium' ? '#D97706' : 'var(--color-danger)',
                        borderRadius: 'var(--radius-full)'
                      }}>{q.difficulty}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => removeQuestion(q.id)}
                    className="p-1.5 transition-colors" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-danger)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <Trash2 size={14} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
            {selectedQs.length === 0 && (
              <div className="py-16 text-center" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--color-border)' }}>
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>No questions added to this test yet. Add them from the Question Bank repository on the right.</p>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM RIGHT: Question Bank Selector */}
        <div className="p-6 space-y-6"
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Search Question Bank</h3>
          
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
            <input 
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search by topic, company..." className="w-full pl-9 pr-4 py-2 text-sm clay-input"
            />
          </div>

          <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-2 scrollbar-hide">
            {filtered.map(q => (
              <div key={q.id} className="p-3.5 space-y-3" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                <p className="text-xs font-semibold leading-relaxed line-clamp-2" style={{ color: 'var(--color-text-primary)' }}>{q.text}</p>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] uppercase font-bold" style={{ color: 'var(--color-text-muted)' }}>{q.category}</span>
                  <button 
                    onClick={() => addQuestion(q)}
                    className="btn-primary px-3 py-1 text-[10px] font-bold"
                  >
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TestBuilderPage() {
  const [role, setRole] = useState<'admin' | 'super_admin'>('admin');
  const supabase = createClient();

  useEffect(() => {
    async function checkRole() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
        if (profile?.role === 'super_admin') setRole('super_admin');
      }
    }
    checkRole();
  }, []);

  return (
    <AdminLayout role={role}>
      <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><Loader2 className="animate-spin text-primary" size={32} /></div>}>
        <TestBuilderContent />
      </Suspense>
    </AdminLayout>
  );
}
