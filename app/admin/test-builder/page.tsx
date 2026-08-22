'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { createQuiz, updateQuiz } from '@/lib/actions/questions';
import type { Question, Class } from '@/lib/supabase/types';
import {
  Plus, Search, Check, AlertCircle, Zap, Trash2, Eye, Loader2, Sliders, Shield, BookOpen
} from 'lucide-react';

function TestBuilderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const editId = searchParams.get('id');
  const supabase = createClient();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [selectedQs, setSelectedQs] = useState<Question[]>([]);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Quiz Settings
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState(15);
  const [passingScore, setPassingScore] = useState(60);
  const [status, setStatus] = useState<'active' | 'draft'>('active');
  const [joinCode, setJoinCode] = useState('');

  // Institutional Customizations
  const [branch, setBranch] = useState('CSE');
  const [semester, setSemester] = useState(6);
  const [section, setSection] = useState('A');
  const [facultyName, setFacultyName] = useState('');

  // Evaluation & Delivery Rules
  const [marksPerQuestion, setMarksPerQuestion] = useState(1);
  const [negativeMarking, setNegativeMarking] = useState(0);
  const [autoSubmit, setAutoSubmit] = useState(true);
  const [shuffleQuestions, setShuffleQuestions] = useState(false);
  const [shuffleOptions, setShuffleOptions] = useState(false);

  useEffect(() => {
    async function load() {
      const { data: qs } = await supabase.from('questions').select('*').eq('status', 'active').order('created_at', { ascending: false });
      const allQuestions = (qs ?? []) as Question[];
      setQuestions(allQuestions);

      // Generate a clean 6-digit join code without hyphens for new quizzes
      if (!editId) {
        setJoinCode(Math.floor(100000 + Math.random() * 900000).toString());
      }

      // 1. Check for raw extracted question objects from AI Upload (direct transfer)
      const storedObjects = typeof window !== 'undefined' ? sessionStorage.getItem('testbuilder_extracted_objects') : null;
      if (storedObjects) {
        sessionStorage.removeItem('testbuilder_extracted_objects');
        try {
          const rawObjs: any[] = JSON.parse(storedObjects);
          if (rawObjs.length > 0) {
            const mappedQuestions: Question[] = rawObjs.map((raw, idx) => {
              const existingDbQ = allQuestions.find(q => q.text === raw.text);
              if (existingDbQ) return existingDbQ;
              return {
                id: `temp_${Date.now()}_${idx}`,
                text: raw.text,
                options: raw.options || [],
                correct_answer: raw.correct_answer ?? 0,
                explanation: raw.explanation ?? '',
                difficulty: raw.difficulty ?? 'medium',
                company: raw.company ?? 'general',
                category: raw.category ?? 'verbal',
                domain: raw.domain ?? 'Quantitative Aptitude',
                subject: raw.subject ?? 'General',
                topic: raw.topic ?? 'General',
                source: 'AI Document Upload',
                status: 'active',
                created_at: new Date().toISOString(),
              } as Question;
            });

            if (mappedQuestions.length > 0) {
              setSelectedQs(mappedQuestions);
              return; // Skip editId loading — pre-populating directly from AI extraction
            }
          }
        } catch (err) {
          console.error('Failed to load raw extracted questions:', err);
        }
      }

      // 2. Check sessionStorage for preselect IDs from AI extraction
      const storedPreselect = typeof window !== 'undefined' ? sessionStorage.getItem('testbuilder_preselect') : null;
      if (storedPreselect) {
        sessionStorage.removeItem('testbuilder_preselect');
        try {
          const preselectIds: string[] = JSON.parse(storedPreselect);
          if (preselectIds.length > 0) {
            const uniqueIds = Array.from(new Set(preselectIds));
            // Small delay to allow newly inserted rows to propagate after the server action
            await new Promise(r => setTimeout(r, 600));
            const { data: preselectedData } = await supabase.from('questions').select('*').in('id', uniqueIds);
            // Retry once if rows not yet visible (replication lag)
            const rows = preselectedData && preselectedData.length > 0
              ? preselectedData
              : await (async () => {
                  await new Promise(r => setTimeout(r, 1000));
                  const { data: retry } = await supabase.from('questions').select('*').in('id', uniqueIds);
                  return retry;
                })();
            if (rows && rows.length > 0) {
              setSelectedQs(rows as Question[]);
              return;
            }
          }
        } catch (err) {
          console.error('Error loading preselected question IDs:', err);
        }
      }

      if (editId) {
        const { data: quiz } = await supabase
          .from('quizzes')
          .select('*, quiz_questions(question_id)')
          .eq('id', editId)
          .single();

        if (quiz) {
          setTitle(quiz.title || '');
          setDescription(quiz.description || '');
          setDuration(quiz.duration || 15);
          setPassingScore(quiz.passing_score || 60);
          setStatus(quiz.status || 'active');
          setJoinCode(quiz.join_code || Math.floor(100000 + Math.random() * 900000).toString());
          
          if (quiz.branch) setBranch(quiz.branch);
          if (quiz.semester) setSemester(quiz.semester);
          if (quiz.section) setSection(quiz.section);
          if (quiz.faculty_name) setFacultyName(quiz.faculty_name);
          if (quiz.marks_per_question) setMarksPerQuestion(quiz.marks_per_question);
          if (quiz.negative_marking) setNegativeMarking(quiz.negative_marking);
          if (typeof quiz.auto_submit === 'boolean') setAutoSubmit(quiz.auto_submit);
          if (typeof quiz.shuffle_questions === 'boolean') setShuffleQuestions(quiz.shuffle_questions);
          if (typeof quiz.shuffle_options === 'boolean') setShuffleOptions(quiz.shuffle_options);

          const qIds = quiz.quiz_questions.map((qq: any) => qq.question_id);
          if (qIds.length > 0) {
            const { data: qData } = await supabase.from('questions').select('*').in('id', qIds);
            if (qData) setSelectedQs(qData as Question[]);
          }
        }
      }
    }
    load();
  }, [editId]);

  const filtered = questions.filter(q => {
    const matchSearch = q.text.toLowerCase().includes(search.toLowerCase()) || q.company?.toLowerCase().includes(search.toLowerCase()) || q.domain?.toLowerCase().includes(search.toLowerCase());
    return matchSearch && !selectedQs.find(s => s.id === q.id);
  });

  const addQuestion = (q: Question) => setSelectedQs(prev => [...prev, q]);
  const removeQuestion = (id: string) => setSelectedQs(prev => prev.filter(q => q.id !== id));

  const handleSave = async () => {
    if (!title.trim()) { setError('Please enter an assessment title.'); return; }
    if (selectedQs.length === 0) { setError('Please add at least one question from the Question Library.'); return; }
    setSaving(true); setError(null);

    // Resolve any temporary questions (from AI extraction direct transfer) in ONE SINGLE BATCH INSERT
    const { data: { user } } = await supabase.auth.getUser();
    
    const tempQs = selectedQs.filter(q => q.id.startsWith('temp_'));
    const existingIds = selectedQs.filter(q => !q.id.startsWith('temp_')).map(q => q.id);

    let newlyInsertedIds: string[] = [];

    if (tempQs.length > 0) {
      const batchToInsert = tempQs.map(q => ({
        text: q.text,
        options: q.options,
        correct_answer: q.correct_answer ?? 0,
        explanation: q.explanation ?? '',
        difficulty: q.difficulty ?? 'medium',
        company: q.company ? q.company.toLowerCase() : 'general',
        category: q.category ? q.category.toLowerCase() : 'verbal',
        domain: q.domain ?? 'Quantitative Aptitude',
        subject: q.subject ?? 'General',
        topic: q.topic ?? 'General',
        source: 'AI Document Upload',
        status: 'active' as const,
        created_by: user?.id,
      }));

      const { data: inserted, error: batchErr } = await supabase
        .from('questions')
        .insert(batchToInsert)
        .select('id');

      if (batchErr) {
        setError(`Failed to save questions: ${batchErr.message}`);
        setSaving(false);
        return;
      }

      if (inserted) {
        newlyInsertedIds = inserted.map(q => q.id);
      }
    }

    const finalQuestionIds = [...existingIds, ...newlyInsertedIds];

    const catCount = selectedQs.reduce((acc, q) => { acc[q.category] = (acc[q.category] ?? 0) + 1; return acc; }, {} as Record<string, number>);
    const category = Object.entries(catCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'General';
    const compCount = selectedQs.reduce((acc, q) => { acc[q.company] = (acc[q.company] ?? 0) + 1; return acc; }, {} as Record<string, number>);
    const company = Object.entries(compCount).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'general';
    const diffCount = selectedQs.reduce((acc, q) => { acc[q.difficulty] = (acc[q.difficulty] ?? 0) + 1; return acc; }, {} as Record<string, number>);
    const difficulty: 'easy' | 'medium' | 'hard' = diffCount.hard > (diffCount.easy ?? 0) ? 'hard' : (diffCount.easy ?? 0) > (diffCount.medium ?? 0) ? 'easy' : 'medium';

    const baseData = {
      title,
      description,
      duration,
      passing_score: passingScore,
      status,
      branch,
      semester,
      section,
      faculty_name: facultyName,
      marks_per_question: marksPerQuestion,
      negative_marking: negativeMarking,
      auto_submit: autoSubmit,
      shuffle_questions: shuffleQuestions,
      shuffle_options: shuffleOptions,
      join_code: joinCode,
      questionIds: finalQuestionIds,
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
        router.push('/admin/quizzes');
      }, 1200);
    }
    setSaving(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
            <Zap size={24} style={{ color: 'var(--color-primary)' }} /> {editId ? 'Edit Assessment' : 'Configure New Assessment'}
          </h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Configure evaluation parameters, branch targets, and question selection</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleSave} disabled={saving} className="btn-primary px-5 py-2.5 text-xs gap-1.5 cursor-pointer">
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
        {/* TOP LEFT: Basic & Institutional Settings */}
        <div className="lg:col-span-2 p-6 space-y-6"
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
            <BookOpen size={16} className="text-indigo-500" /> Assessment Identification & Institutional Parameters
          </h3>
          
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Assessment Name *</label>
              <input value={title} onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Mid-Term Verbal Assessment 2026" className="w-full px-4 py-2 text-sm clay-input" />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>Branch Target</label>
                <select value={branch} onChange={e => setBranch(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-semibold bg-white border rounded cursor-pointer" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                  {['CSE', 'ECE', 'IT', 'ME', 'CE', 'All Branches'].map(b => <option key={b} value={b} className="bg-white text-slate-900 font-semibold">{b}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>Semester</label>
                <select value={semester} onChange={e => setSemester(+e.target.value)}
                  className="w-full px-3 py-2 text-xs font-semibold bg-white border rounded cursor-pointer" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(s => <option key={s} value={s} className="bg-white text-slate-900 font-semibold">Sem {s}</option>)}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>Section</label>
                <input value={section} onChange={e => setSection(e.target.value)} placeholder="e.g. A"
                  className="w-full px-3 py-2 text-xs font-semibold bg-white border rounded" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }} />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold" style={{ color: 'var(--color-text-muted)' }}>Faculty Name</label>
                <input value={facultyName} onChange={e => setFacultyName(e.target.value)} placeholder="Faculty In-charge"
                  className="w-full px-3 py-2 text-xs font-semibold bg-white border rounded" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }} />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4" style={{ borderTop: '1px solid var(--color-border)' }}>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Duration</label>
                  <span className="text-sm font-bold" style={{ color: 'var(--color-primary)' }}>{duration} mins</span>
                </div>
                <input type="range" min="5" max="180" step="5" value={duration} onChange={e => setDuration(+e.target.value)}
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

        {/* TOP RIGHT: Evaluation & Proctoring Rules */}
        <div className="p-6 space-y-5 flex flex-col justify-between"
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <div>
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
              <Sliders size={16} className="text-emerald-500" /> Evaluation & Proctoring Rules
            </h3>
            
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Marks per Question</span>
                <input type="number" min="1" max="10" value={marksPerQuestion} onChange={e => setMarksPerQuestion(+e.target.value)}
                  className="w-16 px-2 py-1 text-xs font-bold text-center border rounded" style={{ borderColor: 'var(--color-border)' }} />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Negative Marking</span>
                <input type="number" step="0.25" min="0" max="2" value={negativeMarking} onChange={e => setNegativeMarking(+e.target.value)}
                  className="w-16 px-2 py-1 text-xs font-bold text-center border rounded" style={{ borderColor: 'var(--color-border)' }} />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Shuffle Questions</span>
                <input type="checkbox" checked={shuffleQuestions} onChange={e => setShuffleQuestions(e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 cursor-pointer" />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Shuffle Options</span>
                <input type="checkbox" checked={shuffleOptions} onChange={e => setShuffleOptions(e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 cursor-pointer" />
              </div>

              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Auto Submit on Timeout</span>
                <input type="checkbox" checked={autoSubmit} onChange={e => setAutoSubmit(e.target.checked)}
                  className="w-4 h-4 accent-indigo-600 cursor-pointer" />
              </div>
            </div>
          </div>

          <div className="p-3 text-center space-y-1" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--color-border)' }}>
            <span className="text-[10px] uppercase font-bold tracking-wider" style={{ color: 'var(--color-text-muted)' }}>Classroom Join Code</span>
            <div className="text-xl font-bold tracking-widest font-mono" style={{ color: 'var(--color-primary)' }}>{joinCode || '839201'}</div>
          </div>
        </div>

        {/* BOTTOM LEFT: Selected Questions in Assessment */}
        <div className="lg:col-span-2 p-6 space-y-6"
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--color-border)' }}>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Selected Questions ({selectedQs.length})</h3>
            {selectedQs.length > 0 && (
              <button onClick={() => setSelectedQs([])} className="text-xs font-semibold cursor-pointer" style={{ color: 'var(--color-danger)' }}>Clear all</button>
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
                      <span className="text-[9px] font-bold px-1.5 py-0.5 uppercase" style={{ background: 'rgba(109,93,252,0.1)', color: 'var(--color-primary)', borderRadius: 'var(--radius-full)' }}>{q.domain || q.category}</span>
                      <span className="text-[9px] font-bold px-1.5 py-0.5 capitalize" style={{
                        background: q.difficulty === 'easy' ? 'rgba(34,197,94,0.1)' : q.difficulty === 'medium' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                        color: q.difficulty === 'easy' ? 'var(--color-success)' : q.difficulty === 'medium' ? '#D97706' : 'var(--color-danger)',
                        borderRadius: 'var(--radius-full)'
                      }}>{q.difficulty}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => removeQuestion(q.id)}
                    className="p-1.5 transition-colors cursor-pointer" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-danger)' }}
                  >
                    <Trash2 size={14} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
            {selectedQs.length === 0 && (
              <div className="py-16 text-center" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--color-border)' }}>
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>No questions added yet. Pick questions from the library panel on the right.</p>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM RIGHT: Question Library Quick Picker */}
        <div className="p-6 space-y-6"
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Question Library Repository</h3>
          
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
            <input 
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search library questions..." className="w-full pl-9 pr-4 py-2 text-sm clay-input"
            />
          </div>

          <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-2 scrollbar-hide">
            {filtered.map(q => (
              <div key={q.id} className="p-3.5 space-y-3" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                <p className="text-xs font-semibold leading-relaxed line-clamp-2" style={{ color: 'var(--color-text-primary)' }}>{q.text}</p>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] uppercase font-bold" style={{ color: 'var(--color-text-muted)' }}>{q.domain || q.category}</span>
                  <button 
                    onClick={() => addQuestion(q)}
                    className="btn-primary px-3 py-1 text-[10px] font-bold cursor-pointer"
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
