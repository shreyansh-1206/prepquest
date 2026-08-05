'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { createQuestion, updateQuestion, deleteQuestion } from '@/lib/actions/questions';
import type { Question } from '@/lib/supabase/types';
import {
  Search, Plus, Edit, Trash2, Check, X, AlertCircle, RefreshCcw, Database, Loader2, Filter
} from 'lucide-react';

type QuestionForm = {
  text: string;
  options: string[];
  correct_answer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  domain: string;
  subject: string;
  topic: string;
  company: string;
  source: string;
  status: 'active' | 'draft' | 'archived';
};

const defaultForm: QuestionForm = {
  text: '', 
  options: ['', '', '', ''], 
  correct_answer: 0,
  explanation: '', 
  difficulty: 'medium', 
  category: 'verbal',
  domain: 'Quantitative Aptitude',
  subject: 'General',
  topic: 'General',
  company: 'general',
  source: 'Manual Creation',
  status: 'active',
};

const DOMAINS = [
  'Quantitative Aptitude',
  'Logical Reasoning',
  'Verbal Ability',
  'Reading Comprehension',
  'Grammar',
  'Programming',
  'DSA',
  'Operating Systems',
  'DBMS',
  'Computer Networks',
  'OOP',
  'SQL',
  'System Design'
];

const COMPANIES = [
  'general', 'amazon', 'microsoft', 'google', 'adobe', 'oracle',
  'tcs', 'infosys', 'capgemini', 'accenture', 'wipro', 'cognizant', 'flipkart'
];

export default function QuestionLibraryPage() {
  const supabase = createClient();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDiff, setFilterDiff] = useState('all');
  const [filterDomain, setFilterDomain] = useState('all');
  const [filterCompany, setFilterCompany] = useState('all');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<QuestionForm>(defaultForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    let query = supabase.from('questions').select('*', { count: 'exact' }).order('created_at', { ascending: false }).limit(100);
    
    if (filterStatus !== 'all') query = query.eq('status', filterStatus);
    if (filterDiff !== 'all') query = query.eq('difficulty', filterDiff);
    if (filterDomain !== 'all') query = query.eq('domain', filterDomain);
    if (filterCompany !== 'all') query = query.eq('company', filterCompany);
    if (search) query = query.ilike('text', `%${search}%`);

    const { data, count } = await query;
    setQuestions((data ?? []) as Question[]);
    setTotalCount(count ?? 0);
    setLoading(false);
  }, [supabase, filterStatus, filterDiff, filterDomain, filterCompany, search]);

  useEffect(() => {
    const timeout = setTimeout(loadQuestions, 300);
    return () => clearTimeout(timeout);
  }, [loadQuestions]);

  const openAdd = () => { setForm(defaultForm); setEditingId(null); setError(null); setShowForm(true); };
  
  const openEdit = (q: Question) => {
    setForm({
      text: q.text, 
      options: q.options, 
      correct_answer: q.correct_answer,
      explanation: q.explanation ?? '', 
      difficulty: q.difficulty, 
      category: q.category,
      domain: q.domain ?? 'Quantitative Aptitude',
      subject: q.subject ?? 'General',
      topic: q.topic ?? 'General',
      company: q.company ?? 'general', 
      source: q.source ?? 'Manual Creation',
      status: q.status as 'active' | 'draft' | 'archived',
    });
    setEditingId(q.id); setError(null); setShowForm(true);
  };

  const closeForm = () => { setShowForm(false); setEditingId(null); setForm(defaultForm); };

  const handleSave = async () => {
    if (!form.text.trim()) { setError('Question text is required.'); return; }
    if (form.options.some(o => !o.trim())) { setError('All 4 options must be filled.'); return; }
    setSaving(true); setError(null);

    const { error: saveError } = editingId
      ? await updateQuestion(editingId, form)
      : await createQuestion(form);

    if (saveError) { setError(saveError); }
    else { closeForm(); loadQuestions(); }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    const { error: delError } = await deleteQuestion(id);
    if (!delError) { setQuestions(prev => prev.filter(q => q.id !== id)); setTotalCount(c => c - 1); }
    setDeleteConfirm(null);
  };

  const setOption = (idx: number, val: string) => {
    setForm(prev => { const opts = [...prev.options]; opts[idx] = val; return { ...prev, options: opts }; });
  };

  return (
    <AdminLayout role="admin">
      <div className="max-w-7xl mx-auto space-y-6 pb-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <Database size={24} style={{ color: 'var(--color-primary)' }} /> Centralized Question Library
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
              Master repository of verified MCQs. Reusable for Assessments and Student Practice. Total: {totalCount}
            </p>
          </div>
          <button onClick={openAdd} className="btn-primary px-5 py-2.5 text-xs gap-1.5 cursor-pointer">
            <Plus size={16} /> Add Question
          </button>
        </motion.div>

        {/* Add/Edit Modal */}
        <AnimatePresence>
          {showForm && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm"
              onClick={closeForm}>
              <motion.div initial={{ scale: 0.95, y: 15 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0 }}
                onClick={e => e.stopPropagation()} className="p-6 w-full max-w-3xl max-h-[90vh] overflow-y-auto space-y-6"
                style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-3)' }}>
                
                <div className="flex items-center justify-between pb-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>
                    {editingId ? 'Edit Question Record' : 'Create Library Question'}
                  </h3>
                  <button onClick={closeForm} className="p-2 transition-colors cursor-pointer" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-text-muted)' }}>
                    <X size={16} />
                  </button>
                </div>

                {error && (
                  <div className="flex items-center gap-2.5 p-3.5 text-xs font-semibold" style={{ background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--color-danger)' }}>
                    <AlertCircle size={15} /> {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Question Text *</label>
                    <textarea value={form.text} onChange={e => setForm(f => ({ ...f, text: e.target.value }))} rows={3}
                      placeholder="Enter the question text..." className="w-full px-4 py-2 text-sm clay-input" />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Options & Correct Answer</label>
                    <div className="space-y-2.5">
                      {form.options.map((opt, oi) => (
                        <div key={oi} className="flex items-center gap-2.5">
                          <button onClick={() => setForm(f => ({ ...f, correct_answer: oi }))}
                            className="w-8 h-8 flex items-center justify-center transition-colors border cursor-pointer"
                            style={{
                              background: form.correct_answer === oi ? 'var(--color-primary-subtle)' : 'var(--color-surface)',
                              borderColor: form.correct_answer === oi ? 'var(--color-primary)' : 'var(--color-border)',
                              color: 'var(--color-primary)',
                              borderRadius: 'var(--radius-md)'
                            }}>
                            {form.correct_answer === oi ? <Check size={16} /> : <span className="text-xs font-bold" style={{ color: 'var(--color-text-muted)' }}>{String.fromCharCode(65 + oi)}</span>}
                          </button>
                          <input value={opt} onChange={e => setOption(oi, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                            className="flex-1 px-4 py-2 text-sm clay-input" />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Explanation</label>
                    <textarea value={form.explanation} onChange={e => setForm(f => ({ ...f, explanation: e.target.value }))} rows={2}
                      placeholder="Detailed solution breakdown..." className="w-full px-4 py-2 text-sm clay-input resize-none" />
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Domain *</label>
                      <select value={form.domain} onChange={e => setForm(f => ({ ...f, domain: e.target.value }))}
                        className="w-full px-3 py-2 bg-white border text-xs font-semibold cursor-pointer rounded" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                        {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Target Company</label>
                      <select value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
                        className="w-full px-3 py-2 bg-white border text-xs font-semibold cursor-pointer rounded capitalize" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                        {COMPANIES.map(c => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Difficulty</label>
                      <select value={form.difficulty} onChange={e => setForm(f => ({ ...f, difficulty: e.target.value as any }))}
                        className="w-full px-3 py-2 bg-white border text-xs font-semibold cursor-pointer rounded capitalize" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                        <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Subject / Topic</label>
                      <input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                        placeholder="e.g. Computer Science" className="w-full px-3 py-2 bg-white border text-xs font-semibold rounded" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }} />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Source Paper</label>
                      <input value={form.source} onChange={e => setForm(f => ({ ...f, source: e.target.value }))}
                        placeholder="e.g. TCS NQT 2025 Paper" className="w-full px-3 py-2 bg-white border text-xs font-semibold rounded" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }} />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Status</label>
                      <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))}
                        className="w-full px-3 py-2 bg-white border text-xs font-semibold cursor-pointer rounded" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                        <option value="active">Active</option><option value="draft">Draft</option><option value="archived">Archived</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4" style={{ borderTop: '1px solid var(--color-border)' }}>
                  <button onClick={closeForm} className="px-4 py-2 text-xs font-semibold cursor-pointer"
                    style={{ background: 'var(--color-surface-secondary)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-md)' }}>
                    Cancel
                  </button>
                  <button onClick={handleSave} disabled={saving} className="btn-primary px-5 py-2 text-xs gap-1.5 cursor-pointer">
                    {saving ? <Loader2 className="animate-spin" size={14} /> : null}
                    {editingId ? 'Update Record' : 'Save Question to Library'}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search & Filters */}
        <div className="p-4 space-y-3" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <div className="flex flex-col lg:flex-row gap-3 items-center justify-between">
            <div className="relative w-full lg:w-96">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2" size={15} style={{ color: 'var(--color-text-muted)' }} />
              <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search question text or keywords..." className="w-full pl-9 pr-4 py-2 text-sm clay-input" />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto justify-end">
              <select value={filterDomain} onChange={e => setFilterDomain(e.target.value)}
                className="px-3 py-2 text-xs font-semibold bg-white border rounded cursor-pointer" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                <option value="all">All Domains</option>
                {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>

              <select value={filterCompany} onChange={e => setFilterCompany(e.target.value)}
                className="px-3 py-2 text-xs font-semibold bg-white border rounded cursor-pointer capitalize" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                <option value="all">All Companies</option>
                {COMPANIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>

              <select value={filterDiff} onChange={e => setFilterDiff(e.target.value)}
                className="px-3 py-2 text-xs font-semibold bg-white border rounded cursor-pointer capitalize" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}>
                <option value="all">All Difficulties</option>
                <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
              </select>

              <button onClick={loadQuestions} className="p-2 border transition-all cursor-pointer" style={{ borderColor: 'var(--color-border)', borderRadius: 'var(--radius-md)', background: 'var(--color-surface)' }}>
                <RefreshCcw size={15} className={loading ? 'animate-spin' : ''} style={{ color: 'var(--color-text-secondary)' }} />
              </button>
            </div>
          </div>
        </div>

        {/* Table Container */}
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)', overflow: 'hidden' }}>
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center">
              <Loader2 className="animate-spin mb-2" size={28} style={{ color: 'var(--color-primary)' }} />
              <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Loading library records...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                    {['Question Text', 'Domain', 'Company Target', 'Difficulty', 'Status', 'Action'].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-xs font-semibold" style={{ color: 'var(--color-text-muted)', background: 'var(--color-surface-secondary)' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {questions.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-12 text-sm" style={{ color: 'var(--color-text-muted)' }}>No questions match current filters.</td>
                    </tr>
                  ) : questions.map((q) => (
                    <tr key={q.id} style={{ borderBottom: '1px solid var(--color-border)' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                      <td className="px-5 py-4 max-w-[320px] truncate text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>{q.text}</td>
                      <td className="px-5 py-4 text-xs font-medium" style={{ color: 'var(--color-primary)' }}>{q.domain || q.category || 'General'}</td>
                      <td className="px-5 py-4 text-xs uppercase font-semibold" style={{ color: 'var(--color-text-secondary)' }}>{q.company}</td>
                      <td className="px-5 py-4">
                        <span className="text-[10px] font-bold px-2 py-0.5 capitalize" style={{
                          background: q.difficulty === 'easy' ? 'rgba(34,197,94,0.1)' : q.difficulty === 'medium' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                          color: q.difficulty === 'easy' ? 'var(--color-success)' : q.difficulty === 'medium' ? '#D97706' : 'var(--color-danger)',
                          borderRadius: 'var(--radius-full)'
                        }}>
                          {q.difficulty}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="text-xs font-semibold px-2 py-0.5 capitalize" style={{
                          background: q.status === 'active' ? 'rgba(34,197,94,0.1)' : 'var(--color-surface-secondary)',
                          color: q.status === 'active' ? 'var(--color-success)' : 'var(--color-text-muted)',
                          borderRadius: 'var(--radius-full)',
                          border: `1px solid ${q.status === 'active' ? 'rgba(34,197,94,0.15)' : 'var(--color-border)'}`
                        }}>
                          {q.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEdit(q)} className="p-2 transition-colors cursor-pointer" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-text-muted)' }}>
                            <Edit size={14} />
                          </button>
                          <button onClick={() => setDeleteConfirm(q.id)} className="p-2 transition-colors cursor-pointer" style={{ borderRadius: 'var(--radius-danger)', color: 'var(--color-danger)' }}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {deleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4" onClick={() => setDeleteConfirm(null)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              onClick={e => e.stopPropagation()} className="p-6 max-w-sm text-center"
              style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-3)' }}>
              <div className="w-12 h-12 flex items-center justify-center mx-auto mb-4" style={{ background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-full)', color: 'var(--color-danger)' }}>
                <AlertCircle size={24} />
              </div>
              <h3 className="text-base font-bold mb-1" style={{ color: 'var(--color-text-primary)' }}>Delete Question?</h3>
              <p className="text-xs mb-6" style={{ color: 'var(--color-text-muted)' }}>This question record will be permanently deleted from the central library.</p>
              <div className="flex items-center justify-center gap-3">
                <button onClick={() => setDeleteConfirm(null)} className="px-4 py-2 text-xs font-semibold flex-1 transition-colors cursor-pointer"
                  style={{ background: 'var(--color-surface-secondary)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-md)' }}>
                  Cancel
                </button>
                <button onClick={() => handleDelete(deleteConfirm)} className="px-4 py-2 text-xs font-semibold flex-1 text-white transition-colors cursor-pointer"
                  style={{ background: 'var(--color-danger)', borderRadius: 'var(--radius-md)' }}>
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
