'use client';

import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { useRouter } from 'next/navigation';
import {
  Upload, Loader2, CheckCircle, XCircle, Check,
  ChevronDown, ChevronUp, AlertCircle, Sparkles, Wand2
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

    // Upload file to Supabase Storage (gracefully fail if bucket doesn't exist)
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

    // Create uploaded_file record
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

    // Call extraction API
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
    
    // 1. Insert into questions table
    const questionsToInsert = selectedQs.map(eq => ({
      ...eq.question_data,
      status: 'active' as const,
      created_by: user.id,
    }));

    const { data: insertedQs, error: insertError } = await supabase.from('questions').insert(questionsToInsert).select('id');
    
    if (insertError || !insertedQs) {
      setError(insertError?.message || 'Failed to insert questions');
      setSaving(false);
      return;
    }

    // 2. Create the Quiz
    const { data: quiz, error: quizError } = await supabase.from('quizzes').insert({
      title: quizTitle,
      description: 'An AI-generated adaptive live quiz.',
      category: 'adaptive_quiz', // special category for adaptive logic
      company: quizCompany,
      difficulty: 'medium',
      duration: selectedQs.length * 2, // 2 mins per question avg
      passing_score: 60,
      xp_reward: selectedQs.length * 20,
      coin_reward: selectedQs.length * 5,
      status: 'active',
      created_by: user.id,
    }).select().single();

    if (quizError || !quiz) {
      setError(quizError?.message || 'Failed to create quiz');
      setSaving(false);
      return;
    }

    // 3. Link questions to quiz
    const links = insertedQs.map((q, idx) => ({
      quiz_id: quiz.id,
      question_id: q.id,
      sort_order: idx,
    }));
    await supabase.from('quiz_questions').insert(links);

    // 4. Mark extracted as approved
    await supabase.from('extracted_questions').update({
      status: 'approved',
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    }).in('id', Array.from(selected));

    setSaving(false);
    router.push(`/admin/quizzes/${quiz.id}`);
  };

  const difColors: Record<string, string> = {
    easy: 'bg-emerald-500/15 text-emerald-400', medium: 'bg-amber-500/15 text-amber-400', hard: 'bg-rose-500/15 text-rose-400'
  };

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-5xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Wand2 size={24} className="text-cyan-400" /> Create Adaptive Live Quiz</h1>
          <p className="text-sm text-slate-400 mt-1">Upload past papers and let AI extract questions to build an adaptive quiz.</p>
        </motion.div>

        {/* Upload Area */}
        {(uploadState === 'idle' || uploadState === 'error') && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'glass-card p-12 text-center cursor-pointer border-2 border-dashed transition-all',
              dragOver ? 'border-cyan-500/50 bg-cyan-500/5' : 'border-white/10 hover:border-cyan-500/30 hover:bg-white/[0.02]'
            )}
          >
            <input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={handleFileChange} />
            <Upload size={40} className="mx-auto text-slate-500 mb-4" />
            <p className="text-sm font-medium text-slate-300 mb-1">Drop a past paper here, or click to browse</p>
            <p className="text-xs text-slate-500">Supports PDF, DOCX, TXT — max 10MB</p>
            {error && (
              <div className="mt-4 flex items-center justify-center gap-2 text-rose-400 text-sm">
                <AlertCircle size={16} /> {error}
              </div>
            )}
          </motion.div>
        )}

        {/* Processing State */}
        {(uploadState === 'uploading' || uploadState === 'extracting') && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-12 text-center">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="inline-block mb-4">
              <Loader2 size={40} className="text-cyan-400" />
            </motion.div>
            <p className="font-semibold mb-1">{uploadState === 'uploading' ? 'Uploading file...' : '🤖 AI is extracting questions...'}</p>
            <p className="text-sm text-slate-400">{currentFile}</p>
            {uploadState === 'extracting' && (
              <p className="text-xs text-slate-500 mt-2">This may take 10–30 seconds depending on document size</p>
            )}
          </motion.div>
        )}

        {/* Results */}
        {uploadState === 'done' && extractedQuestions.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            
            {/* Quiz Settings */}
            <div className="glass-card p-5 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5 ml-1">Live Quiz Title</label>
                <input type="text" value={quizTitle} onChange={e => setQuizTitle(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 outline-none focus:border-cyan-500/40 transition-all" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5 ml-1">Target Company / Exam</label>
                <input type="text" value={quizCompany} onChange={e => setQuizCompany(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 outline-none focus:border-cyan-500/40 transition-all" />
              </div>
            </div>

            {/* Summary Bar */}
            <div className="glass-card p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle size={16} />
                <span className="text-sm font-medium">{extractedQuestions.length} questions extracted</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => setSelected(new Set(extractedQuestions.filter(q => q.status === 'pending').map(q => q.id)))}
                  className="text-xs text-slate-400 hover:text-white transition-colors px-3 py-1.5 bg-white/5 rounded-lg">Select All</button>
                <button onClick={() => setSelected(new Set())}
                  className="text-xs text-slate-400 hover:text-white transition-colors px-3 py-1.5 bg-white/5 rounded-lg">Clear</button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={handleCreateLiveQuiz} disabled={saving || selected.size === 0 || !quizTitle.trim()}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl text-white text-xs font-medium disabled:opacity-50">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                  Create Adaptive Quiz ({selected.size} Qs)
                </motion.button>
              </div>
            </div>

            {/* Question Cards */}
            <div className="space-y-3">
              {extractedQuestions.map((eq, i) => (
                <motion.div key={eq.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className={cn('glass-card overflow-hidden', eq.status === 'approved' && 'opacity-60')}>
                  <div className="flex items-start gap-3 p-4">
                    {/* Checkbox */}
                    <button
                      onClick={() => eq.status === 'pending' && toggleSelect(eq.id)}
                      disabled={eq.status !== 'pending'}
                      className={cn('w-5 h-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all',
                        eq.status === 'approved' ? 'bg-emerald-500 border-emerald-500' :
                        selected.has(eq.id) ? 'bg-cyan-500 border-cyan-500' : 'border-white/20 hover:border-cyan-500/50'
                      )}
                    >
                      {(selected.has(eq.id) || eq.status === 'approved') && <Check size={12} className="text-white" />}
                    </button>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full capitalize ${difColors[eq.question_data.difficulty] ?? 'bg-slate-500/15 text-slate-400'}`}>
                          {eq.question_data.difficulty}
                        </span>
                        <span className="text-[10px] text-slate-500 capitalize">{eq.question_data.category}</span>
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed mb-2">{eq.question_data.text}</p>

                      {/* Options preview */}
                      <div className="grid grid-cols-2 gap-1.5 mb-2">
                        {eq.question_data.options.map((opt, oi) => (
                          <div key={oi} className={cn(
                            'text-xs px-3 py-1.5 rounded-lg',
                            oi === eq.question_data.correct_answer
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-white/[0.03] text-slate-400'
                          )}>
                            <span className="opacity-50 mr-1">{String.fromCharCode(65 + oi)}.</span> {opt}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Expand toggle */}
                    <button onClick={() => setExpanded(expanded === eq.id ? null : eq.id)}
                      className="text-slate-500 hover:text-white transition-colors p-1">
                      {expanded === eq.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                  </div>

                  {/* Expanded edit view */}
                  <AnimatePresence>
                    {expanded === eq.id && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        className="border-t border-white/5 p-4 space-y-3 bg-white/[0.01]">
                        <p className="text-xs text-slate-500 font-medium">Edit before approving</p>
                        <textarea value={eq.question_data.text} onChange={e => updateQuestion(eq.id, 'text', e.target.value)}
                          rows={2} className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-slate-200 resize-none focus:outline-none focus:border-cyan-500/30" />
                        <div className="grid grid-cols-2 gap-2">
                          <select value={eq.question_data.difficulty} onChange={e => updateQuestion(eq.id, 'difficulty', e.target.value)}
                            className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-slate-400 focus:outline-none">
                            <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
                          </select>
                          <select value={eq.question_data.correct_answer} onChange={e => updateQuestion(eq.id, 'correct_answer', parseInt(e.target.value))}
                            className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-slate-400 focus:outline-none">
                            {eq.question_data.options.map((_, oi) => (
                              <option key={oi} value={oi}>Correct: Option {String.fromCharCode(65 + oi)}</option>
                            ))}
                          </select>
                        </div>
                        {eq.question_data.explanation && (
                          <textarea value={eq.question_data.explanation} onChange={e => updateQuestion(eq.id, 'explanation', e.target.value)}
                            rows={2} placeholder="Explanation..." className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-400 resize-none focus:outline-none focus:border-cyan-500/30" />
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}

        {uploadState === 'done' && extractedQuestions.length === 0 && (
          <div className="glass-card p-12 text-center">
            <XCircle size={40} className="mx-auto text-rose-400 mb-4" />
            <p className="font-medium mb-1">No questions found</p>
            <p className="text-sm text-slate-400 mb-4">The document didn&apos;t contain any recognizable MCQ format.</p>
            <button onClick={() => setUploadState('idle')} className="px-4 py-2 bg-white/5 rounded-xl text-sm text-slate-400 hover:bg-white/10">Try Another File</button>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
