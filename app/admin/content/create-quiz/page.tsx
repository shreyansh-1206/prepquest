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

export default function AdminCreateLiveQuizPage() {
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
  const [quizCompany, setQuizCompany] = useState('General');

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

    // Upload file to Supabase Storage
    const path = `uploads/${user.id}/${Date.now()}_${file.name}`;
    let finalPath = path;
    const { error: storageError } = await supabase.storage.from('question-files').upload(path, file);
    if (storageError) {
      if (storageError.message.includes('Bucket not found')) {
        console.warn('Bucket "question-files" not found. Skipping storage, proceeding with extraction.');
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
    setQuizTitle(`${file.name.replace(/\.[^/.]+$/, "")} Quiz`);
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

  const [quizCategory, setQuizCategory] = useState('reading comprehension');

  const handleCreateLiveQuiz = async () => {
    if (selected.size === 0 || !user || !quizTitle.trim()) return;
    setSaving(true);
    
    const selectedQs = extractedQuestions.filter(q => selected.has(q.id));
    
    // 1. Insert into questions table
    const questionsToInsert = selectedQs.map(eq => ({
      ...eq.question_data,
      company: quizCompany.toLowerCase(),
      category: quizCategory.toLowerCase(),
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
      description: `AI-extracted live quiz for ${quizCompany} ${quizCategory}.`,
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

    // 3. Link questions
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
    <AdminLayout role="admin">
      <div className="max-w-5xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Wand2 size={24} className="text-cyan-400" /> Create Adaptive Quiz</h1>
          <p className="text-sm text-slate-400 mt-1">AI-powered extraction for past papers and custom material.</p>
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
            <p className="text-sm font-medium text-slate-300 mb-1">Upload a past paper or question list</p>
            <p className="text-xs text-slate-500">PDF, DOCX, TXT (Max 10MB)</p>
            {error && <div className="mt-4 text-rose-400 text-sm flex items-center justify-center gap-2"><AlertCircle size={16} /> {error}</div>}
          </motion.div>
        )}

        {/* Processing State */}
        {(uploadState === 'uploading' || uploadState === 'extracting') && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-12 text-center">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="inline-block mb-4">
              <Loader2 size={40} className="text-cyan-400" />
            </motion.div>
            <p className="font-semibold mb-1">{uploadState === 'uploading' ? 'Uploading file...' : 'Extracting questions...'}</p>
            <p className="text-sm text-slate-400">{currentFile}</p>
          </motion.div>
        )}

        {/* Results */}
        {uploadState === 'done' && extractedQuestions.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            <div className="glass-card p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1 ml-1">Quiz Title</label>
                <input type="text" value={quizTitle} onChange={e => setQuizTitle(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 outline-none focus:border-cyan-500/40" />
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1 ml-1">Company</label>
                <select value={quizCompany} onChange={e => setQuizCompany(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 outline-none focus:border-cyan-500/40 appearance-none cursor-pointer">
                  <option value="general">General</option>
                  <option value="tcs">TCS</option>
                  <option value="amazon">Amazon</option>
                  <option value="infosys">Infosys</option>
                  <option value="google">Google</option>
                  <option value="wipro">Wipro</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] text-slate-500 uppercase font-bold mb-1 ml-1">Category</label>
                <select value={quizCategory} onChange={e => setQuizCategory(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-slate-200 outline-none focus:border-cyan-500/40 appearance-none cursor-pointer">
                  <option value="reading comprehension">Reading Comprehension</option>
                  <option value="sentence correction">Sentence Correction</option>
                  <option value="vocabulary">Vocabulary</option>
                  <option value="grammar">Grammar</option>
                </select>
              </div>
            </div>

            <div className="glass-card p-4 flex items-center justify-between gap-3 flex-wrap">
              <span className="text-sm font-medium text-emerald-400 flex items-center gap-2"><CheckCircle size={16} /> {extractedQuestions.length} Qs Ready</span>
              <div className="flex items-center gap-2">
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleCreateLiveQuiz} disabled={saving || selected.size === 0}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl text-white text-xs font-bold disabled:opacity-50">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                  Create Live Quiz ({selected.size})
                </motion.button>
              </div>
            </div>

            <div className="space-y-3">
              {extractedQuestions.map((eq, i) => (
                <div key={eq.id} className="glass-card p-4">
                  <div className="flex items-start gap-3">
                    <button onClick={() => toggleSelect(eq.id)} className={cn('w-5 h-5 rounded border-2 flex-shrink-0 mt-0.5', selected.has(eq.id) ? 'bg-cyan-500 border-cyan-500' : 'border-white/20')}>
                      {selected.has(eq.id) && <Check size={12} className="text-white" />}
                    </button>
                    <div className="flex-1">
                      <div className="flex gap-2 mb-2">
                        <span className={cn('text-[9px] px-2 py-0.5 rounded-full', difColors[eq.question_data.difficulty])}>{eq.question_data.difficulty}</span>
                        <span className="text-[9px] text-slate-500">{eq.question_data.category}</span>
                      </div>
                      <p className="text-sm text-slate-200 leading-relaxed mb-3">{eq.question_data.text}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {eq.question_data.options.map((opt, oi) => (
                          <div key={oi} className={cn('text-[11px] px-3 py-2 rounded-lg border', oi === eq.question_data.correct_answer ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/5 text-slate-400')}>
                            {opt}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </AdminLayout>
  );
}
