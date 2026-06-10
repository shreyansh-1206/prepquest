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
    
    // 1. Insert into questions table (with lowercase normalization)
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

    // 2. Create the Quiz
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
    easy: 'bg-[#d1ff4d] text-black border-black', 
    medium: 'bg-[#ffda4d] text-black border-black', 
    hard: 'bg-[#ff6b6b] text-white border-black'
  };

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-5xl mx-auto space-y-8 pb-12">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-black font-display text-black flex items-center gap-2 uppercase tracking-tighter">
            <Wand2 size={32} strokeWidth={3} className="text-black" /> Create Adaptive Live Quiz
          </h1>
          <p className="text-sm font-bold font-mono text-black/60 mt-1 uppercase tracking-tight">Upload past papers and let AI extract questions to build an adaptive quiz.</p>
        </motion.div>

        {/* Upload Area */}
        {(uploadState === 'idle' || uploadState === 'error') && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'bg-white border-2 border-dashed p-16 text-center cursor-pointer transition-all shadow-[4px_4px_0px_#222]',
              dragOver ? 'border-[var(--primary)] bg-[var(--primary)]/5 translate-x-1 translate-y-1 shadow-none' : 'border-black hover:bg-black/5 hover:border-black/60'
            )}
          >
            <input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={handleFileChange} />
            <div className="w-20 h-20 bg-black border-2 border-black flex items-center justify-center mx-auto mb-6 shadow-[2px_2px_0px_var(--primary)]">
              <Upload size={40} strokeWidth={3} className="text-[var(--primary)]" />
            </div>
            <p className="text-base font-black text-black uppercase tracking-widest mb-2">Drop a past paper here, or click to browse</p>
            <p className="text-xs font-bold font-mono text-black/40 uppercase tracking-widest">Supports PDF, DOCX, TXT — MAX 10MB</p>
            {error && (
              <div className="mt-6 flex items-center justify-center gap-2 text-white bg-[#ff6b6b] border-2 border-black px-4 py-2 font-black uppercase text-xs shadow-[4px_4px_0px_#111111]">
                <AlertCircle size={16} strokeWidth={3} /> {error}
              </div>
            )}
          </motion.div>
        )}

        {/* Processing State */}
        {(uploadState === 'uploading' || uploadState === 'extracting') && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white border-2 border-black p-16 text-center shadow-[6px_6px_0px_#222]">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="inline-block mb-6">
              <Loader2 size={48} strokeWidth={3} className="text-black" />
            </motion.div>
            <h2 className="text-xl font-black text-black uppercase tracking-widest mb-2">
              {uploadState === 'uploading' ? 'Uploading file...' : '🤖 AI is extracting questions...'}
            </h2>
            <p className="text-sm font-bold font-mono text-black/60 uppercase">{currentFile}</p>
            {uploadState === 'extracting' && (
              <div className="mt-6 inline-block bg-black/5 border-2 border-dashed border-black px-4 py-2 text-[10px] font-black uppercase tracking-widest text-black/40">
                This may take 10–30 seconds depending on document size
              </div>
            )}
          </motion.div>
        )}

        {/* Results */}
        {uploadState === 'done' && extractedQuestions.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            
            {/* Quiz Settings */}
            <div className="bg-white border-2 border-black p-6 shadow-[4px_4px_0px_#222] grid grid-cols-1 md:grid-cols-2 gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--primary)] border-b-2 border-l-2 border-black -rotate-45 translate-x-16 -translate-y-16 opacity-20" />
              <div className="relative">
                <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-2 font-mono">Live Quiz Title</label>
                <input type="text" value={quizTitle} onChange={e => setQuizTitle(e.target.value)}
                  className="w-full bg-white border-2 border-black rounded-none px-4 py-3 text-sm font-black text-black outline-none focus:shadow-[4px_4px_0px_#111111] transition-all" />
              </div>
              <div className="relative">
                <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-2 font-mono">Target Company / Exam</label>
                <input type="text" value={quizCompany} onChange={e => setQuizCompany(e.target.value)}
                  placeholder="e.g. Google, Amazon, TCS"
                  className="w-full bg-white border-2 border-black rounded-none px-4 py-3 text-sm font-black text-black outline-none focus:shadow-[4px_4px_0px_#111111] transition-all" />
              </div>
              <div className="relative">
                <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-2 font-mono">Quiz Category</label>
                <select value={quizCategory} onChange={e => setQuizCategory(e.target.value)}
                  className="w-full bg-white border-2 border-black rounded-none px-4 py-3 text-sm font-black text-black outline-none focus:shadow-[4px_4px_0px_#111111] transition-all appearance-none cursor-pointer">
                  <option value="reading comprehension">Reading Comprehension</option>
                  <option value="sentence correction">Sentence Correction</option>
                  <option value="vocabulary">Vocabulary</option>
                  <option value="grammar">Grammar</option>
                </select>
              </div>
            </div>

            {/* Summary Bar */}
            <div className="bg-black border-2 border-black p-4 flex flex-wrap items-center justify-between gap-4 shadow-[4px_4px_0px_var(--primary)]">
              <div className="flex items-center gap-3 text-[var(--primary)]">
                <CheckCircle size={20} strokeWidth={3} />
                <span className="text-sm font-black uppercase tracking-widest">{extractedQuestions.length} questions extracted</span>
              </div>
              <div className="flex items-center gap-3">
                <button onClick={() => setSelected(new Set(extractedQuestions.filter(q => q.status === 'pending').map(q => q.id)))}
                  className="text-[10px] font-black uppercase tracking-widest text-white hover:text-[var(--primary)] border-b-2 border-white transition-colors">Select All</button>
                <button onClick={() => setSelected(new Set())}
                  className="text-[10px] font-black uppercase tracking-widest text-white hover:text-[var(--primary)] border-b-2 border-white transition-colors">Clear</button>
                <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
                  onClick={handleCreateLiveQuiz} disabled={saving || selected.size === 0 || !quizTitle.trim()}
                  className="flex items-center gap-2 px-6 py-2 bg-[var(--primary)] border-2 border-white rounded-none text-black text-xs font-black shadow-[4px_4px_0px_white] disabled:opacity-50 transition-all">
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} strokeWidth={3} />}
                  CREATE ADAPTIVE QUIZ ({selected.size})
                </motion.button>
              </div>
            </div>

            {/* Question Cards */}
            <div className="space-y-4">
              {extractedQuestions.map((eq, i) => (
                <motion.div key={eq.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className={cn(
                    'bg-white border-2 border-black p-6 shadow-[4px_4px_0px_#222] transition-all',
                    eq.status === 'approved' && 'opacity-60 grayscale'
                  )}>
                  <div className="flex items-start gap-4">
                    {/* Checkbox */}
                    <button
                      onClick={() => eq.status === 'pending' && toggleSelect(eq.id)}
                      disabled={eq.status !== 'pending'}
                      className={cn('w-6 h-6 border-2 border-black flex items-center justify-center flex-shrink-0 mt-0.5 shadow-[2px_2px_0px_#222] transition-all active:shadow-none active:translate-x-[1px] active:translate-y-[1px]',
                        eq.status === 'approved' ? 'bg-black' :
                        selected.has(eq.id) ? 'bg-[var(--primary)]' : 'bg-white hover:bg-black/5'
                      )}
                    >
                      {(selected.has(eq.id) || eq.status === 'approved') && <Check size={18} strokeWidth={4} className={eq.status === 'approved' ? 'text-white' : 'text-black'} />}
                    </button>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-4 flex-wrap">
                        <span className={`text-[10px] px-2 py-1 border-2 border-black font-black uppercase tracking-widest ${difColors[eq.question_data.difficulty] ?? 'bg-white text-black'}`}>
                          {eq.question_data.difficulty}
                        </span>
                        <span className="text-[10px] font-black text-black/60 uppercase tracking-widest font-mono border-b-2 border-black/10">{eq.question_data.category}</span>
                      </div>
                      <p className="text-base font-bold text-black leading-relaxed mb-6">{eq.question_data.text}</p>

                      {/* Options preview */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                        {eq.question_data.options.map((opt, oi) => (
                          <div key={oi} className={cn(
                            'text-xs font-bold px-4 py-3 border-2 border-black shadow-[3px_3px_0px_#111111]',
                            oi === eq.question_data.correct_answer
                              ? 'bg-[var(--secondary)] text-black'
                              : 'bg-white text-black/60'
                          )}>
                            <span className="font-black mr-2 bg-black text-white px-1.5 py-0.5">{String.fromCharCode(65 + oi)}</span> {opt}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Expand toggle */}
                    <button onClick={() => setExpanded(expanded === eq.id ? null : eq.id)}
                      className="w-10 h-10 border-2 border-black flex items-center justify-center bg-white hover:bg-black hover:text-white transition-all shadow-[3px_3px_0px_#111111] active:shadow-none active:translate-x-[1px] active:translate-y-[1px]">
                      {expanded === eq.id ? <ChevronUp size={20} strokeWidth={3} /> : <ChevronDown size={20} strokeWidth={3} />}
                    </button>
                  </div>

                  {/* Expanded edit view */}
                  <AnimatePresence>
                    {expanded === eq.id && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        className="border-t-4 border-black mt-6 pt-6 space-y-4 overflow-hidden">
                        <div className="flex items-center gap-2 mb-2">
                          <Wand2 size={16} strokeWidth={3} />
                          <p className="text-[10px] font-black text-black uppercase tracking-widest font-mono">Edit before approving</p>
                        </div>
                        <textarea value={eq.question_data.text} onChange={e => updateQuestion(eq.id, 'text', e.target.value)}
                          rows={3} className="w-full bg-white border-2 border-black px-4 py-3 text-sm font-bold text-black outline-none focus:shadow-[4px_4px_0px_#111111] transition-all resize-none" />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[9px] font-black text-black uppercase tracking-widest font-mono ml-1">Difficulty</label>
                            <select value={eq.question_data.difficulty} onChange={e => updateQuestion(eq.id, 'difficulty', e.target.value)}
                              className="w-full bg-white border-2 border-black px-3 py-2 text-xs font-black text-black uppercase outline-none cursor-pointer">
                              <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
                            </select>
                          </div>
                          <div className="space-y-1">
                            <label className="text-[9px] font-black text-black uppercase tracking-widest font-mono ml-1">Correct Answer</label>
                            <select value={eq.question_data.correct_answer} onChange={e => updateQuestion(eq.id, 'correct_answer', parseInt(e.target.value))}
                              className="w-full bg-white border-2 border-black px-3 py-2 text-xs font-black text-black uppercase outline-none cursor-pointer">
                              {eq.question_data.options.map((_, oi) => (
                                <option key={oi} value={oi}>Option {String.fromCharCode(65 + oi)}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                        {eq.question_data.explanation && (
                          <div className="space-y-1">
                            <label className="text-[9px] font-black text-black uppercase tracking-widest font-mono ml-1">Explanation</label>
                            <textarea value={eq.question_data.explanation} onChange={e => updateQuestion(eq.id, 'explanation', e.target.value)}
                              rows={3} placeholder="Explanation..." className="w-full bg-white border-2 border-black px-4 py-3 text-xs font-bold text-black outline-none focus:shadow-[4px_4px_0px_#111111] transition-all resize-none" />
                          </div>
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
          <div className="bg-white border-2 border-black p-16 text-center shadow-[6px_6px_0px_#222]">
            <div className="w-20 h-20 bg-[#ff6b6b] border-2 border-black flex items-center justify-center mx-auto mb-6 shadow-[2px_2px_0px_#222]">
              <XCircle size={40} strokeWidth={3} className="text-white" />
            </div>
            <h2 className="text-xl font-black text-black uppercase tracking-widest mb-2">No questions found</h2>
            <p className="text-sm font-bold font-mono text-black/60 uppercase tracking-tight mb-8">The document didn&apos;t contain any recognizable MCQ format.</p>
            <button onClick={() => setUploadState('idle')} 
              className="px-8 py-3 bg-black text-white border-2 border-black rounded-none text-sm font-black uppercase tracking-widest shadow-[4px_4px_0px_var(--primary)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
              Try Another File
            </button>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
