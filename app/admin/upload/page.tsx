'use client';

import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { bulkApproveExtractedQuestions } from '@/lib/actions/questions';
import { useRouter } from 'next/navigation';
import {
  Upload, FileText, Loader2, CheckCircle, XCircle, Check,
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
    domain?: string;
    subject?: string;
    topic?: string;
  };
  status: 'pending' | 'approved' | 'rejected';
};

type UploadState = 'idle' | 'uploading' | 'extracting' | 'done' | 'error';

export default function UploadPage() {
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
  const [creatingAssessment, setCreatingAssessment] = useState(false);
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

    const path = `uploads/${user.id}/${Date.now()}_${file.name}`;
    let finalPath = path;
    const { error: storageError } = await supabase.storage.from('question-files').upload(path, file);
    if (storageError) {
      if (storageError.message.includes('Bucket not found') || storageError.message.includes('bucket not found') || storageError.message.includes('404')) {
        console.warn('Bucket "question-files" not found. Skipping file storage, proceeding with AI extraction.');
        finalPath = `skipped/${path}`;
      } else {
        console.error('Storage upload error:', storageError);
        finalPath = `local-fallback/${path}`;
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
      setExtractedQuestions(prev => prev.map(q =>
        selected.has(q.id) ? { ...q, status: 'approved' } : q
      ));
      setSelected(new Set());
    }
    setSaving(false);
  };

  return (
    <AdminLayout role="admin">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-extrabold flex items-center gap-2.5 mb-1 tracking-tight" style={{ color: 'var(--color-text-primary)' }}>
            <Sparkles size={24} style={{ color: 'var(--color-primary)' }} /> AI Ingestion <span className="serif-italic font-normal">Document Processing</span>
          </h1>
          <p className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>Upload syllabus documents or question papers to automatically extract MCQs & metadata</p>
        </motion.div>

        {/* Upload Area */}
        {(uploadState === 'idle' || uploadState === 'error') && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            onDragOver={e => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              'p-12 text-center cursor-pointer transition-all duration-200 border-2 border-dashed flex flex-col items-center justify-center saas-card',
              dragOver ? 'bg-[var(--color-primary-subtle)] border-[var(--color-primary)]' : 'bg-[var(--color-surface)] border-[var(--color-border)] hover:bg-[var(--color-surface-secondary)]'
            )}
            style={{ borderRadius: 'var(--radius-xl)' }}
          >
            <input ref={fileInputRef} type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={handleFileChange} />
            <div className="w-14 h-14 flex items-center justify-center mb-4 text-white shadow-sm"
              style={{ background: 'var(--color-primary)', borderRadius: 'var(--radius-pill)' }}>
              <Upload size={22} />
            </div>
            <p className="text-sm font-bold mb-1" style={{ color: 'var(--color-text-primary)' }}>Upload assessment file</p>
            <p className="text-xs font-medium mono-chip" style={{ color: 'var(--color-text-muted)' }}>Supports PDF, DOCX, TXT up to 10MB</p>
            {error && (
              <div className="mt-6 flex items-center gap-2.5 p-3.5 text-xs font-semibold mono-chip" style={{ background: 'var(--color-danger-subtle)', borderRadius: 'var(--radius-pill)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--color-danger)' }}>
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
            {uploadState === 'extracting' && (
              <div className="max-w-xs mx-auto space-y-2">
                <div className="h-2 bg-slate-100 overflow-hidden" style={{ borderRadius: 'var(--radius-full)' }}>
                  <motion.div className="h-full" style={{ background: 'var(--color-primary)' }} initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 15, ease: 'linear' }} />
                </div>
                <p className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>Parsing sentences & formatting choices...</p>
              </div>
            )}
          </motion.div>
        )}

        {/* Results */}
        {uploadState === 'done' && extractedQuestions.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
            {/* Summary Bar */}
            <div className="p-4 flex flex-col md:flex-row items-center justify-between gap-4"
              style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 flex items-center justify-center rounded-full" style={{ background: 'rgba(34,197,94,0.1)', color: 'var(--color-success)' }}>
                  <CheckCircle size={20} />
                </div>
                <div>
                  <div className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>{extractedQuestions.length} Items Extracted</div>
                  <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Source: {currentFile}</div>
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
                <button onClick={handleApprove} disabled={saving || selected.size === 0} className="btn-primary px-4 py-2 text-xs gap-1.5 cursor-pointer">
                  {saving ? <Loader2 className="animate-spin" size={14} /> : <Check size={14} />}
                  Save {selected.size} to Question Library
                </button>
                <button onClick={async () => {
                  setCreatingAssessment(true);
                  setError(null);

                  // 1. Get the extracted items to use (selected or all)
                  const targetItems = selected.size > 0
                    ? extractedQuestions.filter(q => selected.has(q.id))
                    : extractedQuestions;

                  if (targetItems.length === 0) {
                    setError('No questions available to create assessment.');
                    setCreatingAssessment(false);
                    return;
                  }

                  // 2. Always store raw question objects as instant fallback for test builder
                  const rawDataObjects = targetItems.map(q => q.question_data);
                  sessionStorage.setItem('testbuilder_extracted_objects', JSON.stringify(rawDataObjects));

                  // 3. Approve and insert questions in DB (if still pending)
                  const pendingIds = targetItems.filter(q => q.status === 'pending').map(q => q.id);
                  if (pendingIds.length > 0) {
                    const result = await bulkApproveExtractedQuestions(pendingIds);
                    if (result.error) {
                      console.warn('DB approve notice:', result.error);
                    } else if (result.questionIds && result.questionIds.length > 0) {
                      sessionStorage.setItem('testbuilder_preselect', JSON.stringify(result.questionIds));
                    }
                  }

                  router.push('/admin/test-builder');
                }} disabled={creatingAssessment || saving} className="px-4 py-2 text-xs font-semibold text-white transition-all cursor-pointer shadow-sm hover:opacity-90 flex items-center gap-1.5"
                  style={{ background: 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)', borderRadius: 'var(--radius-md)', opacity: (creatingAssessment || saving) ? 0.7 : 1 }}>
                  {creatingAssessment ? <Loader2 className="animate-spin" size={14} /> : null}
                  {creatingAssessment ? 'Saving & redirecting…' : 'Create Assessment Now'}
                </button>
                <button onClick={() => { setUploadState('idle'); setExtractedQuestions([]); }}
                  className="px-3 py-2 text-xs font-semibold transition-colors"
                  style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-md)' }}>
                  New Ingestion
                </button>
              </div>
            </div>

            {/* Question Cards */}
            <div className="space-y-4">
              {extractedQuestions.map((eq, i) => {
                const isApproved = eq.status === 'approved';
                return (
                  <motion.div key={eq.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
                    className={cn('p-5 space-y-4 transition-opacity duration-200', isApproved && 'opacity-60')}
                    style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
                    <div className="flex items-start gap-4">
                      {/* Checkbox */}
                      <button
                        onClick={() => eq.status === 'pending' && toggleSelect(eq.id)}
                        disabled={eq.status !== 'pending'}
                        className="w-7 h-7 flex items-center justify-center transition-colors border"
                        style={{
                          background: selected.has(eq.id) || isApproved ? 'var(--color-primary-subtle)' : 'var(--color-surface)',
                          borderColor: selected.has(eq.id) || isApproved ? 'var(--color-primary)' : 'var(--color-border)',
                          color: 'var(--color-primary)',
                          borderRadius: 'var(--radius-md)'
                        }}
                      >
                        {(selected.has(eq.id) || isApproved) && <Check size={14} />}
                      </button>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2 flex-wrap">
                          <span className="text-[10px] font-bold px-2 py-0.5 capitalize" style={{
                            background: eq.question_data.difficulty === 'easy' ? 'rgba(34,197,94,0.1)' : eq.question_data.difficulty === 'medium' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                            color: eq.question_data.difficulty === 'easy' ? 'var(--color-success)' : eq.question_data.difficulty === 'medium' ? '#D97706' : 'var(--color-danger)',
                            borderRadius: 'var(--radius-full)'
                          }}>
                            {eq.question_data.difficulty}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>{eq.question_data.category}</span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>{eq.question_data.company}</span>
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
                                <span className="opacity-60 mr-1.5">{String.fromCharCode(65 + oi)}.</span> {opt}
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Expand */}
                      <button onClick={() => setExpanded(expanded === eq.id ? null : eq.id)}
                        className="p-2 transition-colors" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-text-muted)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        {expanded === eq.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </div>

                    {/* Edit form */}
                    <AnimatePresence>
                      {expanded === eq.id && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                          className="pt-4 border-t space-y-4" style={{ borderColor: 'var(--color-border)' }}>
                          <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>
                            <AlertCircle size={14} /> Refine Extracted MCQ
                          </div>
                          <textarea value={eq.question_data.text} onChange={e => updateQuestion(eq.id, 'text', e.target.value)}
                            rows={2} className="w-full px-4 py-2 text-sm clay-input" />
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            <select value={eq.question_data.difficulty} onChange={e => updateQuestion(eq.id, 'difficulty', e.target.value)}
                              className="px-3 py-2 bg-white border text-xs font-semibold rounded cursor-pointer" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                              <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
                            </select>
                            <select value={eq.question_data.category} onChange={e => updateQuestion(eq.id, 'category', e.target.value)}
                              className="px-3 py-2 bg-white border text-xs font-semibold rounded cursor-pointer" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                              <option value="reading comprehension">Reading Comprehension</option>
                              <option value="sentence correction">Sentence Correction</option>
                              <option value="vocabulary">Vocabulary</option>
                              <option value="grammar">Grammar</option>
                            </select>
                            <select value={eq.question_data.company} onChange={e => updateQuestion(eq.id, 'company', e.target.value)}
                              className="px-3 py-2 bg-white border text-xs font-semibold rounded cursor-pointer" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                              <option value="general">General</option><option value="tcs">TCS</option>
                              <option value="amazon">Amazon</option><option value="infosys">Infosys</option>
                              <option value="google">Google</option><option value="wipro">Wipro</option>
                              <option value="microsoft">Microsoft</option>
                            </select>
                            <select value={eq.question_data.correct_answer} onChange={e => updateQuestion(eq.id, 'correct_answer', parseInt(e.target.value))}
                              className="px-3 py-2 bg-white border text-xs font-semibold rounded cursor-pointer" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                              {eq.question_data.options.map((_, oi) => (
                                <option key={oi} value={oi}>Correct: {String.fromCharCode(65 + oi)}</option>
                              ))}
                            </select>
                          </div>
                          <textarea value={eq.question_data.explanation} onChange={e => updateQuestion(eq.id, 'explanation', e.target.value)}
                            rows={1} placeholder="Explain the rationale..." className="w-full px-4 py-2 text-xs clay-input" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {uploadState === 'done' && extractedQuestions.length === 0 && (
          <div className="p-12 text-center space-y-4" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
            <XCircle size={40} style={{ color: 'var(--color-danger)' }} className="mx-auto" />
            <div>
              <h2 className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>Extraction Failed</h2>
              <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>Could not detect any multiple-choice questions in the uploaded document.</p>
            </div>
            <button onClick={() => setUploadState('idle')} className="btn-primary px-5 py-2 text-xs">Retry Ingestion</button>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
