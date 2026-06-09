'use client';

import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { bulkApproveExtractedQuestions } from '@/lib/actions/questions';
import {
  Upload, FileText, Loader2, CheckCircle, XCircle, Check, X,
  ChevronDown, ChevronUp, AlertCircle, Sparkles, Trash2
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

export default function UploadPage() {
  const supabase = createClient();
  const { user } = useUser();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploadState, setUploadState] = useState<UploadState>('idle');
  const [error, setError] = useState<string | null>(null);
  const [extractedQuestions, setExtractedQuestions] = useState<ExtractedQ[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedCount, setSavedCount] = useState(0);
  const [currentFile, setCurrentFile] = useState<string | null>(null);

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
      if (storageError.message.includes('Bucket not found') || storageError.message.includes('bucket not found') || storageError.message.includes('404')) {
        console.warn('Bucket "question-files" not found. Skipping file storage, proceeding with AI extraction.');
        finalPath = `skipped/${path}`;
      } else {
        console.error('Storage upload error:', storageError);
        // Continue anyway, extraction doesn't strictly need the file to be in Storage if we have the File object
        finalPath = `local-fallback/${path}`;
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

  const handleApprove = async () => {
    if (selected.size === 0) return;
    setSaving(true);
    const { error: approveError } = await bulkApproveExtractedQuestions(Array.from(selected));
    if (approveError) {
      setError(approveError);
    } else {
      setSavedCount(selected.size);
      setExtractedQuestions(prev => prev.map(q =>
        selected.has(q.id) ? { ...q, status: 'approved' } : q
      ));
      setSelected(new Set());
    }
    setSaving(false);
  };

  const difColors: Record<string, string> = {
    easy: 'bg-emerald-500/15 text-emerald-400', medium: 'bg-amber-500/15 text-amber-400', hard: 'bg-rose-500/15 text-rose-400'
  };

  return (
    <AdminLayout role="admin">
      <div className="max-w-5xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-black flex items-center gap-3">
            <Sparkles size={32} strokeWidth={4} /> AI Extraction Engine
          </h1>
          <p className="text-xs font-black font-mono text-black/40 mt-2 uppercase tracking-widest bg-black/5 inline-block px-3 py-1 border-2 border-black">
            Status: <span className="text-black">Ready for ingestion</span>
          </p>
        </motion.div>

        {/* Upload Area */}
        {(uploadState === 'idle' || uploadState === 'error') && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'bg-white border-4 border-black p-16 text-center cursor-pointer shadow-[12px_12px_0px_#000] transition-all group',
              dragOver ? 'bg-[var(--primary)] shadow-none translate-x-[4px] translate-y-[4px]' : 'hover:bg-black/5'
            )}
          >
            <input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={handleFileChange} />
            <div className="w-20 h-20 bg-black border-4 border-black flex items-center justify-center mx-auto mb-6 shadow-[4px_4px_0px_var(--primary)] rotate-[-3deg] group-hover:rotate-0 transition-transform">
              <Upload size={32} strokeWidth={4} className="text-white" />
            </div>
            <p className="text-lg font-black uppercase tracking-widest text-black mb-2">Initialize Data Feed</p>
            <p className="text-xs font-black font-mono text-black/40 uppercase">Supports: PDF, DOCX, TXT · Limit: 10MB</p>
            {error && (
              <div className="mt-8 flex items-center justify-center gap-3 bg-[#ff6b6b] border-4 border-black p-4 text-white text-xs font-black uppercase tracking-widest shadow-[4px_4px_0px_#000]">
                <AlertCircle size={20} strokeWidth={4} /> {error}
              </div>
            )}
          </motion.div>
        )}

        {/* Processing State */}
        {(uploadState === 'uploading' || uploadState === 'extracting') && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white border-4 border-black p-20 text-center shadow-[12px_12px_0px_#000]">
            <motion.div animate={{ rotate: 360, scale: [1, 1.1, 1] }} transition={{ rotate: { duration: 1, repeat: Infinity, ease: 'linear' }, scale: { duration: 2, repeat: Infinity } }} className="inline-block mb-8">
              <Loader2 size={64} strokeWidth={4} className="text-black" />
            </motion.div>
            <h2 className="text-3xl font-black uppercase tracking-tighter mb-2">
              {uploadState === 'uploading' ? 'Committing bits...' : 'Neural extraction active...'}
            </h2>
            <p className="text-xs font-black font-mono text-black/40 uppercase tracking-widest bg-black/5 inline-block px-4 py-2 border-2 border-black mb-4">File: {currentFile}</p>
            {uploadState === 'extracting' && (
              <div className="max-w-xs mx-auto space-y-2 mt-4">
                <div className="h-4 border-4 border-black bg-black/5 overflow-hidden">
                  <motion.div className="h-full bg-[var(--primary)]" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 20, ease: 'linear' }} />
                </div>
                <p className="text-[10px] font-black uppercase text-black/40">AI is parsing syntax trees...</p>
              </div>
            )}
          </motion.div>
        )}

        {/* Results */}
        {uploadState === 'done' && extractedQuestions.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Summary Bar */}
            <div className="bg-white border-4 border-black p-6 flex flex-col md:flex-row items-center justify-between gap-6 shadow-[8px_8px_0px_#000]">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-[#d1ff4d] border-4 border-black flex items-center justify-center shadow-[4px_4px_0px_#000]">
                  <CheckCircle size={24} strokeWidth={4} className="text-black" />
                </div>
                <div>
                  <div className="text-sm font-black uppercase tracking-tight">{extractedQuestions.length} Items Extracted</div>
                  <div className="text-[10px] font-black font-mono text-black/40 uppercase tracking-widest">Source: {currentFile}</div>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button onClick={() => setSelected(new Set(extractedQuestions.filter(q => q.status === 'pending').map(q => q.id)))}
                  className="px-4 py-2 border-4 border-black text-[10px] font-black uppercase tracking-widest hover:bg-black/5 transition-all">Select All</button>
                <button onClick={() => setSelected(new Set())}
                  className="px-4 py-2 border-4 border-black text-[10px] font-black uppercase tracking-widest hover:bg-black/5 transition-all">Clear</button>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={handleApprove} disabled={saving || selected.size === 0}
                  className="px-6 py-3 bg-black text-white border-4 border-black text-xs font-black uppercase tracking-widest disabled:opacity-50 shadow-[4px_4px_0px_#d1ff4d] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all flex items-center gap-2">
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} strokeWidth={4} />}
                  Approve {selected.size} Selected
                </motion.button>
                <button onClick={() => { setUploadState('idle'); setExtractedQuestions([]); }}
                  className="px-4 py-3 border-4 border-black bg-white hover:bg-black/5 text-xs font-black uppercase tracking-widest transition-all">
                  New Feed
                </button>
              </div>
            </div>

            {/* Question Cards */}
            <div className="space-y-4">
              {extractedQuestions.map((eq, i) => (
                <motion.div key={eq.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                  className={cn('bg-white border-4 border-black shadow-[6px_6px_0px_#000] overflow-hidden group transition-all', eq.status === 'approved' && 'opacity-40 grayscale')}>
                  <div className="flex items-start gap-4 p-6">
                    {/* Checkbox */}
                    <button
                      onClick={() => eq.status === 'pending' && toggleSelect(eq.id)}
                      disabled={eq.status !== 'pending'}
                      className={cn('w-8 h-8 border-4 border-black flex items-center justify-center flex-shrink-0 mt-0.5 transition-all shadow-[2px_2px_0px_#000]',
                        eq.status === 'approved' ? 'bg-[#d1ff4d] border-black' :
                        selected.has(eq.id) ? 'bg-[var(--primary)] border-black' : 'bg-white hover:bg-black/5'
                      )}
                    >
                      {(selected.has(eq.id) || eq.status === 'approved') && <Check size={18} strokeWidth={4} className="text-black" />}
                    </button>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-3 flex-wrap">
                        <span className={cn('text-[9px] px-2 py-1 border-2 border-black font-black uppercase shadow-[2px_2px_0px_#000]', 
                          eq.question_data.difficulty === 'easy' ? 'bg-[#d1ff4d] text-black' : 
                          eq.question_data.difficulty === 'medium' ? 'bg-[#ffda4d] text-black' : 'bg-[#ff6b6b] text-white')}>
                          {eq.question_data.difficulty}
                        </span>
                        <span className="text-[10px] font-black uppercase tracking-widest text-black/40">{eq.question_data.category}</span>
                        <span className="text-[10px] font-black uppercase tracking-widest text-black/40">{eq.question_data.company}</span>
                        {eq.status === 'approved' && (
                          <span className="text-[10px] bg-black text-white px-2 py-1 font-black uppercase tracking-widest">Saved</span>
                        )}
                      </div>
                      <p className="text-base font-black uppercase tracking-tight text-black leading-tight mb-4">{eq.question_data.text}</p>

                      {/* Options preview */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                        {eq.question_data.options.map((opt, oi) => (
                          <div key={oi} className={cn(
                            'text-xs font-black uppercase tracking-widest px-4 py-3 border-4 border-black transition-all',
                            oi === eq.question_data.correct_answer
                              ? 'bg-[var(--primary)] shadow-[4px_4px_0px_#000]'
                              : 'bg-white group-hover:bg-black/5'
                          )}>
                            <span className="opacity-40 mr-2">{String.fromCharCode(65 + oi)}.</span> {opt}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Expand toggle */}
                    <button onClick={() => setExpanded(expanded === eq.id ? null : eq.id)}
                      className="w-10 h-10 border-4 border-black flex items-center justify-center hover:bg-black hover:text-white transition-all shadow-[2px_2px_0px_#000] hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px]">
                      {expanded === eq.id ? <ChevronUp size={20} strokeWidth={4} /> : <ChevronDown size={20} strokeWidth={4} />}
                    </button>
                  </div>

                  {/* Expanded edit view */}
                  <AnimatePresence>
                    {expanded === eq.id && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        className="border-t-4 border-black p-6 space-y-4 bg-black/5">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertCircle size={14} strokeWidth={4} />
                          <span className="text-[10px] font-black uppercase tracking-widest">Refinement Mode</span>
                        </div>
                        <textarea value={eq.question_data.text} onChange={e => updateQuestion(eq.id, 'text', e.target.value)}
                          rows={3} className="w-full bg-white border-4 border-black p-4 text-sm font-black uppercase focus:outline-none focus:bg-[var(--primary)]" />
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                          <select value={eq.question_data.difficulty} onChange={e => updateQuestion(eq.id, 'difficulty', e.target.value)}
                            className="p-3 bg-white border-4 border-black text-[10px] font-black uppercase focus:outline-none">
                            <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
                          </select>
                          <select value={eq.question_data.category} onChange={e => updateQuestion(eq.id, 'category', e.target.value)}
                            className="p-3 bg-white border-4 border-black text-[10px] font-black uppercase focus:outline-none">
                            <option value="reading comprehension">Reading Comprehension</option>
                            <option value="sentence correction">Sentence Correction</option>
                            <option value="vocabulary">Vocabulary</option>
                            <option value="grammar">Grammar</option>
                          </select>
                          <select value={eq.question_data.company} onChange={e => updateQuestion(eq.id, 'company', e.target.value)}
                            className="p-3 bg-white border-4 border-black text-[10px] font-black uppercase focus:outline-none">
                            <option value="general">General</option><option value="tcs">TCS</option>
                            <option value="amazon">Amazon</option><option value="infosys">Infosys</option>
                            <option value="google">Google</option><option value="wipro">Wipro</option>
                            <option value="microsoft">Microsoft</option>
                          </select>
                          <select value={eq.question_data.correct_answer} onChange={e => updateQuestion(eq.id, 'correct_answer', parseInt(e.target.value))}
                            className="p-3 bg-white border-4 border-black text-[10px] font-black uppercase focus:outline-none">
                            {eq.question_data.options.map((_, oi) => (
                              <option key={oi} value={oi}>Key: {String.fromCharCode(65 + oi)}</option>
                            ))}
                          </select>
                        </div>
                        {eq.question_data.explanation !== undefined && (
                          <textarea value={eq.question_data.explanation} onChange={e => updateQuestion(eq.id, 'explanation', e.target.value)}
                            rows={2} placeholder="EXPLAIN THE LOGIC..." className="w-full bg-white border-4 border-black p-4 text-[10px] font-black uppercase focus:outline-none" />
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
          <div className="bg-white border-4 border-black p-20 text-center shadow-[12px_12px_0px_#ff6b6b]">
            <XCircle size={64} strokeWidth={4} className="mx-auto text-[#ff6b6b] mb-6" />
            <h2 className="text-3xl font-black uppercase tracking-tighter mb-2">Extraction Failed</h2>
            <p className="text-xs font-black font-mono text-black/40 uppercase tracking-widest mb-8">No recognizable MCQs were detected in this stream.</p>
            <button onClick={() => setUploadState('idle')} className="px-8 py-4 bg-black text-white border-4 border-black text-xs font-black uppercase tracking-widest hover:bg-[var(--primary)] hover:text-black transition-all">Retry Feed</button>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
