'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { createQuestion, updateQuestion, deleteQuestion } from '@/lib/actions/questions';
import type { Question } from '@/lib/supabase/types';
import {
  Search, Plus, Edit, Trash2, Check, X, AlertCircle, RefreshCcw, BookOpen
} from 'lucide-react';
import { DIFFICULTY_COLORS } from '@/lib/constants';
import { cn } from '@/lib/cn';

type QuestionForm = {
  text: string;
  options: string[];
  correct_answer: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  company: string;
  xp_reward: number;
  coin_reward: number;
  status: 'active' | 'draft';
};

const defaultForm: QuestionForm = {
  text: '', options: ['', '', '', ''], correct_answer: 0,
  explanation: '', difficulty: 'medium', category: 'reading comprehension',
  company: 'general', xp_reward: 25, coin_reward: 10, status: 'draft',
};

export default function QuestionBankPage() {
  const supabase = createClient();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDiff, setFilterDiff] = useState('all');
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
    if (search) query = query.ilike('text', `%${search}%`);

    const { data, count } = await query;
    setQuestions((data ?? []) as Question[]);
    setTotalCount(count ?? 0);
    setLoading(false);
  }, [supabase, filterStatus, filterDiff, search]);

  useEffect(() => {
    const timeout = setTimeout(loadQuestions, 300);
    return () => clearTimeout(timeout);
  }, [loadQuestions]);

  const openAdd = () => { setForm(defaultForm); setEditingId(null); setError(null); setShowForm(true); };
  
  const openEdit = (q: Question) => {
    setForm({
      text: q.text, options: q.options, correct_answer: q.correct_answer,
      explanation: q.explanation ?? '', difficulty: q.difficulty, category: q.category,
      company: q.company, xp_reward: q.xp_reward, coin_reward: q.coin_reward, status: q.status as 'active' | 'draft',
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
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black uppercase tracking-tighter text-black flex items-center gap-3">
              <BookOpen size={32} strokeWidth={4} /> Question Bank
            </h1>
            <p className="text-xs font-black font-mono text-black/40 mt-2 uppercase tracking-widest bg-black/5 inline-block px-3 py-1 border-2 border-black">
              Inventory: <span className="text-black">{totalCount}</span> validated items
            </p>
          </div>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={openAdd}
            className="flex items-center justify-center gap-2 px-6 py-4 bg-[var(--primary)] border-4 border-black text-black text-xs font-black uppercase tracking-widest shadow-[4px_4px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all">
            <Plus size={18} strokeWidth={4} /> Add Question
          </motion.button>
        </motion.div>

        {/* Add/Edit Modal */}
        <AnimatePresence>
          {showForm && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/80 backdrop-blur-sm"
              onClick={closeForm}>
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0 }}
                onClick={e => e.stopPropagation()} className="bg-white border-4 border-black p-8 w-full max-w-3xl max-h-[90vh] overflow-y-auto shadow-[12px_12px_0px_#000]">
                <div className="flex items-center justify-between mb-8 border-b-4 border-black pb-4">
                  <h3 className="text-xl font-black uppercase tracking-widest">{editingId ? 'Edit Question' : 'Add New Question'}</h3>
                  <button onClick={closeForm} className="w-10 h-10 border-4 border-black flex items-center justify-center hover:bg-black hover:text-white transition-all"><X size={20} strokeWidth={4} /></button>
                </div>

                {error && (
                  <div className="flex items-center gap-3 p-4 bg-[#ff6b6b] border-4 border-black text-white text-xs font-black uppercase tracking-widest mb-6 shadow-[4px_4px_0px_#000]">
                    <AlertCircle size={18} strokeWidth={4} /> {error}
                  </div>
                )}

                <div className="space-y-6">
                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-black/40 mb-2 block">Question Text *</label>
                    <textarea value={form.text} onChange={e => setForm(f => ({ ...f, text: e.target.value }))} rows={4}
                      placeholder="ENTER THE QUESTION..."
                      className="w-full px-4 py-3 bg-white border-4 border-black text-sm font-black text-black placeholder:text-black/20 focus:outline-none focus:bg-[var(--primary)] transition-all uppercase" />
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-black/40 mb-3 block">Options & Key</label>
                    <div className="space-y-3">
                      {form.options.map((opt, oi) => (
                        <div key={oi} className="flex items-center gap-3">
                          <button onClick={() => setForm(f => ({ ...f, correct_answer: oi }))}
                            className={cn('w-10 h-10 border-4 border-black flex items-center justify-center transition-all shadow-[2px_2px_0px_#000]',
                              form.correct_answer === oi ? 'bg-[var(--primary)]' : 'bg-white hover:bg-black/5')}>
                            {form.correct_answer === oi && <Check size={20} strokeWidth={4} className="text-black" />}
                          </button>
                          <input value={opt} onChange={e => setOption(oi, e.target.value)}
                            placeholder={`OPTION ${String.fromCharCode(65 + oi)}`}
                            className={cn('flex-1 px-4 py-3 bg-white border-4 border-black text-sm font-black uppercase placeholder:text-black/20 focus:outline-none transition-all',
                              form.correct_answer === oi ? 'bg-[var(--primary)]' : '')} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-black uppercase tracking-widest text-black/40 mb-2 block">Explanation (Strategic Context)</label>
                    <textarea value={form.explanation} onChange={e => setForm(f => ({ ...f, explanation: e.target.value }))} rows={2}
                      placeholder="WHY IS THIS THE CORRECT CHOICE?"
                      className="w-full px-4 py-3 bg-white border-4 border-black text-xs font-black text-black placeholder:text-black/20 focus:outline-none focus:bg-black/5 transition-all uppercase" />
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {[
                      { label: 'Difficulty', key: 'difficulty', opts: ['easy', 'medium', 'hard'] },
                      { label: 'Category', key: 'category', opts: ['reading comprehension', 'sentence correction', 'vocabulary', 'grammar'] },
                      { label: 'Company', key: 'company', opts: ['general', 'tcs', 'amazon', 'infosys', 'google'] },
                    ].map(field => (
                      <div key={field.key}>
                        <label className="text-[10px] font-black uppercase tracking-widest text-black/40 mb-1 block">{field.label}</label>
                        <select value={(form as any)[field.key]} onChange={e => setForm(f => ({ ...f, [field.key]: e.target.value }))}
                          className="w-full px-3 py-2 bg-white border-4 border-black text-xs font-black uppercase tracking-widest focus:outline-none focus:bg-[var(--primary)] transition-all">
                          {field.opts.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                      </div>
                    ))}
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-black/40 mb-1 block">XP Reward</label>
                      <input type="number" value={form.xp_reward} onChange={e => setForm(f => ({ ...f, xp_reward: +e.target.value }))}
                        className="w-full px-3 py-2 bg-white border-4 border-black text-xs font-black focus:outline-none focus:bg-[var(--primary)]" />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-black/40 mb-1 block">Coin Reward</label>
                      <input type="number" value={form.coin_reward} onChange={e => setForm(f => ({ ...f, coin_reward: +e.target.value }))}
                        className="w-full px-3 py-2 bg-white border-4 border-black text-xs font-black focus:outline-none focus:bg-[var(--primary)]" />
                    </div>
                    <div>
                      <label className="text-[10px] font-black uppercase tracking-widest text-black/40 mb-1 block">Status</label>
                      <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))}
                        className="w-full px-3 py-2 bg-white border-4 border-black text-xs font-black uppercase tracking-widest focus:outline-none focus:bg-[var(--primary)] transition-all">
                        <option value="draft">Draft</option><option value="active">Active</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mt-10">
                  <button onClick={closeForm} className="flex-1 py-4 border-4 border-black text-xs font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all">Cancel</button>
                  <button onClick={handleSave} disabled={saving}
                    className="flex-1 py-4 bg-black text-white border-4 border-black text-xs font-black uppercase tracking-widest disabled:opacity-60 flex items-center justify-center gap-2 hover:bg-[var(--primary)] hover:text-black transition-all shadow-[6px_6px_0px_var(--primary)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]">
                    {saving ? 'Processing...' : editingId ? 'Update Record' : 'Commit to Database'}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Search & Filters */}
        <div className="flex flex-col lg:flex-row gap-4 items-stretch">
          <div className="flex-1 relative">
            <Search size={20} strokeWidth={4} className="absolute left-4 top-1/2 -translate-y-1/2 text-black" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="SEARCH THE QUESTION REPOSITORY..." 
              className="w-full pl-12 pr-6 py-4 bg-white border-4 border-black text-xs font-black uppercase tracking-widest placeholder:text-black/30 outline-none focus:bg-[var(--primary)] shadow-[4px_4px_0px_#000] transition-all" />
          </div>
          <div className="flex flex-wrap gap-2">
            {['all', 'active', 'draft'].map(f => (
              <button key={f} onClick={() => setFilterStatus(f)}
                className={cn('px-4 py-2 border-4 border-black text-[10px] font-black uppercase tracking-widest transition-all shadow-[3px_3px_0px_#000]', 
                  filterStatus === f ? 'bg-black text-white shadow-none translate-x-[2px] translate-y-[2px]' : 'bg-white hover:bg-black/5')}>
                {f}
              </button>
            ))}
            <button onClick={loadQuestions} className="p-3 border-4 border-black bg-white hover:bg-black hover:text-white transition-all shadow-[3px_3px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]">
              <RefreshCcw size={18} strokeWidth={4} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {/* Table Container */}
        <div className="bg-white border-4 border-black shadow-[8px_8px_0px_#000] overflow-hidden">
          {loading ? (
            <div className="p-24 text-center">
              <div className="w-12 h-12 border-8 border-black border-t-[var(--primary)] animate-spin mx-auto mb-4" />
              <p className="text-xs font-black uppercase tracking-widest text-black/40">Synchronizing data...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-black text-white text-[10px] font-black uppercase tracking-widest">
                    <th className="px-6 py-4 border-r-2 border-white/20">Item Description</th>
                    <th className="px-6 py-4 border-r-2 border-white/20">Classification</th>
                    <th className="px-6 py-4 border-r-2 border-white/20">Intensity</th>
                    <th className="px-6 py-4 border-r-2 border-white/20">Entity</th>
                    <th className="px-6 py-4 border-r-2 border-white/20">Value</th>
                    <th className="px-6 py-4 border-r-2 border-white/20">Status</th>
                    <th className="px-6 py-4">Action</th>
                  </tr>
                </thead>
                <tbody className="font-black font-mono">
                  {questions.map((q, i) => (
                    <tr key={q.id} className="border-b-4 border-black hover:bg-black/5 transition-all group">
                      <td className="px-6 py-5 max-w-[320px] truncate uppercase tracking-tight text-black">{q.text}</td>
                      <td className="px-6 py-5 capitalize text-black/60 tracking-widest">{q.category}</td>
                      <td className="px-6 py-5">
                        <span className={cn('text-[9px] px-2 py-1 border-2 border-black font-black uppercase shadow-[2px_2px_0px_#000]', 
                          q.difficulty === 'easy' ? 'bg-[#d1ff4d] text-black' : 
                          q.difficulty === 'medium' ? 'bg-[#ffda4d] text-black' : 'bg-[#ff6b6b] text-white')}>
                          {q.difficulty}
                        </span>
                      </td>
                      <td className="px-6 py-5 uppercase tracking-widest text-black/60">{q.company}</td>
                      <td className="px-6 py-5">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] text-purple-600">+{q.xp_reward} XP</span>
                          <span className="text-[10px] text-amber-500">+{q.coin_reward} COINS</span>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className={cn('text-[9px] px-2 py-1 border-2 border-black font-black uppercase shadow-[2px_2px_0px_#000]', 
                          q.status === 'active' ? 'bg-[var(--primary)] text-black' : 'bg-black text-white')}>
                          {q.status}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(q)} className="w-8 h-8 border-4 border-black flex items-center justify-center hover:bg-[var(--primary)] transition-all shadow-[2px_2px_0px_#000] hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px]">
                            <Edit size={14} strokeWidth={4} />
                          </button>
                          <button onClick={() => setDeleteConfirm(q.id)} className="w-8 h-8 border-4 border-black flex items-center justify-center hover:bg-[#ff6b6b] hover:text-white transition-all shadow-[2px_2px_0px_#000] hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px]">
                            <Trash2 size={14} strokeWidth={4} />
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
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm px-4">
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }}
              className="bg-white border-8 border-black p-10 max-w-md text-center shadow-[16px_16px_0px_#ff6b6b]">
              <div className="w-16 h-16 bg-[#ff6b6b] border-4 border-black flex items-center justify-center mx-auto mb-6 rotate-[5deg] shadow-[4px_4px_0px_#000]">
                <AlertCircle size={32} strokeWidth={4} className="text-white" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tighter mb-3 text-black">Wipe Record?</h3>
              <p className="text-xs font-black font-mono text-black/40 mb-8 uppercase tracking-widest">This item will be permanently purged from the question bank. Proceed with extreme caution.</p>
              <div className="flex flex-col sm:flex-row gap-4">
                <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-4 border-4 border-black text-xs font-black uppercase tracking-widest hover:bg-black/5 transition-all">Abort</button>
                <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 py-4 bg-[#ff6b6b] text-white border-4 border-black text-xs font-black uppercase tracking-widest shadow-[4px_4px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all">Confirm Purge</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
