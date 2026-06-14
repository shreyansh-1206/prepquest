'use client';

import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { useRouter } from 'next/navigation';
import {
  Upload, Loader2, CheckCircle, XCircle, Check,
  ChevronDown, ChevronUp, AlertCircle, Sparkles
} from 'lucide-react';
import { cn } from '@/lib/cn';

type ExtractedQ = {
  id: string;
  question_data: {
    text: string;
    options: string[];
    correct_answer: number;
    explanation: string;
    difficulty: string;
    category: string;
    company: string;
  };
  status: 'pending' | 'approved' | 'rejected';
};

type UploadState = 'idle' | 'uploading' | 'extracting' | 'done' | 'error';

export default function CreateLiveQuizPage() {
  const supabase = createClient();
  const { user } = useUser();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [dragOver, setDragOver] = useState(false);
  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [extractedQuestions, setExtractedQuestions] = useState<ExtractedQ[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [currentFile, setCurrentFile] = useState<string | null>(null);
  
  const [quizTitle, setQuizTitle] = useState('');
  const [quizCompany, setQuizCompany] = useState('TCS');
  const [quizCategory, setQuizCategory] = useState('reading comprehension');

  const processFile = useCallback(async (file: File) => {
    if (!user) return;
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    const isAllowed = allowedTypes.includes(file.type) || file.name.endsWith('.pdf') || file.name.endsWith('.docx') || file.name.endsWith('.txt');
    if (!isAllowed) {
      setError('Please upload a PDF, DOCX, or TXT file.');
      return;
    }

    setError(null);
    setExtractedQuestions([]);
    setSelected(new Set());
    setUploadState('uploading');
    setCurrentFile(file.name);

    const path = `uploads/${user.id}/${Date.now()}_${file.name}`;
    let finalPath = path;
    const { error: storageError } = await supabase.storage.from('question-files').upload(path, file);
    if (storageError) {
      if (storageError.message.includes('Bucket not found') || storageError.message.includes('bucket not found')) {
        console.warn('Bucket "question-files" not found. Skipping file storage, proceeding with extraction.');
        finalPath = `skipped/${path}`;
      } else {
        setError(`Upload failed: ${storageError.message}`);
        setUploadState('error');
        return;
      }
    }

    const { data: fileRecord, error: fileError } = await supabase.from('uploaded_files').insert({
      filename: file.name,
      storage_path: finalPath,
      file_type: file.type || 'application/octet-stream',
      admin_id: user.id,
      status: 'processing',
    }).select().single();

    if (fileError || !fileRecord) {
      setError('Failed to track file upload.');
      setUploadState('error');
      return;
    }

    setUploadState('extracting');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileId', fileRecord.id);

    const res = await fetch('/api/admin/extract-questions', { method: 'POST', body: formData });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error ?? 'Extraction failed.');
      setUploadState('error');
      return;
    }

    setExtractedQuestions(data.questions ?? []);
    setSelected(new Set((data.questions ?? []).map((q: ExtractedQ) => q.id)));
    setQuizTitle(`${file.name.replace(/\.[^/.]+$/, "")} Live Quiz`);
    setUploadState('done');
  }, [user, supabase]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const updateQuestion = (id: string, field: string, value: unknown) => {
    setExtractedQuestions(prev => prev.map(q =>
      q.id === id ? { ...q, question_data: { ...q.question_data, [field]: value } } : q
    ));
  };

  const handleCreateLiveQuiz = async () => {
    if (selected.size === 0 || !user || !quizTitle.trim()) return;
    setSaving(true);
    
    const selectedQs = extractedQuestions.filter(q => selected.has(q.id));
    
    const questionsToInsert = selectedQs.map(eq => ({
      ...eq.question_data,
      category: quizCategory.toLowerCase(),
      company: quizCompany.toLowerCase(),
      status: 'active' as const,
      created_by: user.id,
    }));

    const { data: insertedQs, error: insertError } = await supabase.from('questions').insert(questionsToInsert).select('id');
    
    if (insertError || !insertedQs) {
      setError(insertError?.message || 'Failed to insert questions');
      setSaving(false);
      return;
    }

    const joinCode = Math.floor(100000 + Math.random() * 900000).toString();

    const { data: quiz, error: quizError } = await supabase.from('quizzes').insert({
      title: quizTitle,
      description: `AI-generated quiz for ${quizCompany} ${quizCategory}.`,
      category: quizCategory.toLowerCase(), 
      company: quizCompany.toLowerCase(),
      difficulty: 'medium',
      duration: selectedQs.length * 2,
      passing_score: 60,
      xp_reward: selectedQs.length * 20,
      coin_reward: selectedQs.length * 5,
      status: 'active',
      is_live: true,
      join_code: joinCode,
      created_by: user.id,
    }).select().single();

    if (quizError || !quiz) {
      setError(quizError?.message || 'Failed to create quiz');
      setSaving(false);
      return;
    }

    const links = insertedQs.map((q, idx) => ({
      quiz_id: quiz.id,
      question_id: q.id,
      sort_order: idx,
    }));
    await supabase.from('quiz_questions').insert(links);

    await supabase.from('extracted_questions').update({
      status: 'approved',
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    }).in('id', Array.from(selected));

    setSaving(false);
    router.push(`/admin/quizzes/${quiz.id}`);
  };

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-5xl mx-auto space-y-6 pb-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
            <Sparkles size={24} style={{ color: 'var(--color-primary)' }} /> Create Adaptive Live Quiz
          </h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Generate real-time multi-choice exams with advanced adaptive sequencing</p>
        </motion.div>

        {/* Upload Area */}
        {(uploadState === 'idle' || uploadState === 'error') && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'p-12 text-center cursor-pointer transition-all duration-200 border-2 border-dashed flex flex-col items-center justify-center',
              dragOver ? 'bg-[rgba(109,93,252,0.06)] border-[var(--color-primary)]' : 'bg-[var(--color-surface)] border-[var(--color-border)] hover:bg-[var(--color-surface-secondary)]'
            )}
            style={{ borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-2)' }}
          >
            <input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={handleFileChange} />
            <div className="w-16 h-16 flex items-center justify-center mb-4 text-white shadow-md"
              style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-xl)' }}>
              <Upload size={24} />
            </div>
            <p className="text-sm font-bold mb-1" style={{ color: 'var(--color-text-primary)' }}>Upload assessment file</p>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Supports PDF, DOCX, TXT up to 10MB</p>
            {error && (
              <div className="mt-6 flex items-center gap-2.5 p-3.5 text-xs font-semibold" style={{ background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--color-danger)' }}>
                <AlertCircle size={15} /> {error}
              </div>
            )}
          </motion.div>
        )}

        {/* Processing State */}
        {(uploadState === 'uploading' || uploadState === 'extracting') && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-16 text-center space-y-6"
            style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
            <Loader2 className="animate-spin mx-auto" size={36} style={{ color: 'var(--color-primary)' }} />
            <div>
              <h2 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                {uploadState === 'uploading' ? 'Uploading document...' : 'AI is extracting questions...'}
              </h2>
              <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>File: {currentFile}</p>
            </div>
          </motion.div>
        )}

        {/* Results */}
        {uploadState === 'done' && extractedQuestions.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            
            {/* Meta Fields Card */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4"
              style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Quiz Title</label>
                <input type="text" value={quizTitle} onChange={e => setQuizTitle(e.target.value)} className="w-full px-4 py-2 text-sm clay-input" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Target Company</label>
                <input type="text" value={quizCompany} onChange={e => setQuizCompany(e.target.value)} className="w-full px-4 py-2 text-sm clay-input" />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Category</label>
                <select value={quizCategory} onChange={e => setQuizCategory(e.target.value)}
                  className="w-full px-3 py-2 bg-white border text-sm font-semibold rounded cursor-pointer" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                  <option value="reading comprehension">Reading Comprehension</option>
                  <option value="sentence correction">Sentence Correction</option>
                  <option value="vocabulary">Vocabulary</option>
                  <option value="grammar">Grammar</option>
                </select>
              </div>
            </div>

            {/* Ingestion Console */}
            <div className="p-4 flex flex-col md:flex-row items-center justify-between gap-4"
              style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 flex items-center justify-center rounded-full" style={{ background: 'rgba(34,197,94,0.1)', color: 'var(--color-success)' }}>
                  <CheckCircle size={20} />
                </div>
                <div>
                  <div className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>{extractedQuestions.length} Items Extracted</div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button onClick={() => setSelected(new Set(extractedQuestions.filter(q => q.status === 'pending').map(q => q.id)))}
                  className="px-3 py-1.5 text-xs font-semibold transition-colors"
                  style={{ background: 'var(--color-surface-secondary)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-md)' }}>
                  Select All
                </button>
                <button onClick={() => setSelected(new Set())}
                  className="px-3 py-1.5 text-xs font-semibold transition-colors"
                  style={{ background: 'var(--color-surface-secondary)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-md)' }}>
                  Clear
                </button>
                <button onClick={handleCreateLiveQuiz} disabled={saving || selected.size === 0 || !quizTitle.trim()} className="btn-primary px-5 py-2.5 text-xs gap-1.5">
                  {saving ? <Loader2 className="animate-spin" size={14} /> : <Sparkles size={14} />}
                  Create Live Quiz ({selected.size})
                </button>
              </div>
            </div>

            {/* List */}
            <div className="space-y-4">
              {extractedQuestions.map((eq, i) => (
                <div key={eq.id} className="p-5 space-y-4"
                  style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
                  <div className="flex items-start gap-4">
                    <button
                      onClick={() => toggleSelect(eq.id)}
                      className="w-7 h-7 flex items-center justify-center transition-colors border"
                      style={{
                        background: selected.has(eq.id) ? 'var(--color-primary-subtle)' : 'var(--color-surface)',
                        borderColor: selected.has(eq.id) ? 'var(--color-primary)' : 'var(--color-border)',
                        color: 'var(--color-primary)',
                        borderRadius: 'var(--radius-md)'
                      }}
                    >
                      {selected.has(eq.id) && <Check size={14} />}
                    </button>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 capitalize" style={{
                          background: eq.question_data.difficulty === 'easy' ? 'rgba(34,197,94,0.1)' : eq.question_data.difficulty === 'medium' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                          color: eq.question_data.difficulty === 'easy' ? 'var(--color-success)' : eq.question_data.difficulty === 'medium' ? '#D97706' : 'var(--color-danger)',
                          borderRadius: 'var(--radius-full)'
                        }}>
                          {eq.question_data.difficulty}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>{eq.question_data.category}</span>
                      </div>
                      
                      <p className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>{eq.question_data.text}</p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-4">
                        {eq.question_data.options.map((opt, oi) => {
                          const isCorrect = oi === eq.question_data.correct_answer;
                          return (
                            <div key={oi} className="text-xs p-2.5 border rounded-lg" style={{
                              background: isCorrect ? 'var(--color-primary-subtle)' : 'var(--color-surface-secondary)',
                              borderColor: isCorrect ? 'var(--color-primary)' : 'var(--color-border)',
                              color: isCorrect ? 'var(--color-primary)' : 'var(--color-text-secondary)',
                              fontWeight: isCorrect ? 600 : 500
                            }}>
                              {opt}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <button onClick={() => setExpanded(expanded === eq.id ? null : eq.id)}
                      className="p-2 transition-colors" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-text-muted)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      {expanded === eq.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>

                  <AnimatePresence>
                    {expanded === eq.id && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        className="pt-4 border-t space-y-4" style={{ borderColor: 'var(--color-border)' }}>
                        <textarea value={eq.question_data.text} onChange={e => updateQuestion(eq.id, 'text', e.target.value)}
                          rows={2} className="w-full px-4 py-2 text-sm clay-input" />
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          <select value={eq.question_data.difficulty} onChange={e => updateQuestion(eq.id, 'difficulty', e.target.value)}
                            className="px-3 py-2 bg-white border text-xs font-semibold rounded cursor-pointer" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                            <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
                          </select>
                          <select value={eq.question_data.correct_answer} onChange={e => updateQuestion(eq.id, 'correct_answer', parseInt(e.target.value))}
                            className="px-3 py-2 bg-white border text-xs font-semibold rounded cursor-pointer" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                            {eq.question_data.options.map((_, oi) => (
                              <option key={oi} value={oi}>Option {String.fromCharCode(65 + oi)}</option>
                            ))}
                          </select>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </AdminLayout>
  );
}
