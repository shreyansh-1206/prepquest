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
  explanation: '', difficulty: 'medium', category: 'aptitude',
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
      <div className="max-w-7xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2"><BookOpen size={20} className="text-cyan-400" /> Question Bank</h1>
            <p className="text-sm text-slate-400">{totalCount} questions total</p>
          </div>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={openAdd}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl text-white text-sm font-medium">
            <Plus size={16} /> Add Question
          </motion.button>
        </motion.div>

        {/* Add/Edit Modal */}
        <AnimatePresence>
          {showForm && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm"
              onClick={closeForm}>
              <motion.div initial={{ scale: 0.95, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
                onClick={e => e.stopPropagation()} className="glass-card p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="font-semibold">{editingId ? 'Edit Question' : 'Add New Question'}</h3>
                  <button onClick={closeForm} className="text-slate-500 hover:text-white"><X size={18} /></button>
                </div>

                {error && (
                  <div className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-sm mb-4">
                    <AlertCircle size={14} /> {error}
                  </div>
                )}

                <div className="space-y-4">
                  <div>
                    <label className="text-xs text-slate-400 mb-1.5 block">Question *</label>
                    <textarea value={form.text} onChange={e => setForm(f => ({ ...f, text: e.target.value }))} rows={3}
                      placeholder="Enter the question..."
                      className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/30 resize-none" />
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 mb-1.5 block">Options (select the correct one)</label>
                    <div className="space-y-2">
                      {form.options.map((opt, oi) => (
                        <div key={oi} className="flex items-center gap-2">
                          <button onClick={() => setForm(f => ({ ...f, correct_answer: oi }))}
                            className={cn('w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all',
                              form.correct_answer === oi ? 'bg-emerald-500 border-emerald-500' : 'border-white/20 hover:border-emerald-500/50')}>
                            {form.correct_answer === oi && <Check size={12} className="text-white" />}
                          </button>
                          <input value={opt} onChange={e => setOption(oi, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                            className={cn('flex-1 px-3 py-2 bg-white/5 border rounded-lg text-sm text-white placeholder:text-slate-500 focus:outline-none',
                              form.correct_answer === oi ? 'border-emerald-500/40 focus:border-emerald-500/60' : 'border-white/10 focus:border-cyan-500/30')} />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-xs text-slate-400 mb-1.5 block">Explanation (optional)</label>
                    <textarea value={form.explanation} onChange={e => setForm(f => ({ ...f, explanation: e.target.value }))} rows={2}
                      placeholder="Explain why the correct answer is correct..."
                      className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-slate-300 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/30 resize-none" />
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">Difficulty</label>
                      <select value={form.difficulty} onChange={e => setForm(f => ({ ...f, difficulty: e.target.value as any }))}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-slate-400 focus:outline-none">
                        <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">Category</label>
                      <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-slate-400 focus:outline-none">
                        <option value="aptitude">Aptitude</option><option value="coding">Coding</option>
                        <option value="reasoning">Reasoning</option><option value="verbal">Verbal</option>
                        <option value="technical">Technical</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">Company</label>
                      <select value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-slate-400 focus:outline-none">
                        <option value="general">General</option><option value="tcs">TCS</option>
                        <option value="amazon">Amazon</option><option value="infosys">Infosys</option>
                        <option value="google">Google</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">XP Reward</label>
                      <input type="number" value={form.xp_reward} onChange={e => setForm(f => ({ ...f, xp_reward: +e.target.value }))}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none" />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">Coin Reward</label>
                      <input type="number" value={form.coin_reward} onChange={e => setForm(f => ({ ...f, coin_reward: +e.target.value }))}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none" />
                    </div>
                    <div>
                      <label className="text-xs text-slate-400 mb-1 block">Status</label>
                      <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as any }))}
                        className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-slate-400 focus:outline-none">
                        <option value="draft">Draft</option><option value="active">Active</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 mt-6">
                  <button onClick={closeForm} className="flex-1 py-2.5 bg-white/5 rounded-xl text-sm text-slate-400">Cancel</button>
                  <button onClick={handleSave} disabled={saving}
                    className="flex-1 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl text-white text-sm font-medium disabled:opacity-60 flex items-center justify-center gap-2">
                    {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Question'}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* List & Filters */}
        <div className="flex flex-wrap gap-3 items-center">
          <div className="flex-1 min-w-[200px] relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search questions..." className="w-full pl-9 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white outline-none focus:border-cyan-500/30" />
          </div>
          <div className="flex gap-2">
            {['all', 'active', 'draft'].map(f => (
              <button key={f} onClick={() => setFilterStatus(f)}
                className={cn('px-3 py-2 rounded-lg text-[10px] font-medium capitalize', 
                  filterStatus === f ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'bg-white/5 text-slate-400')}>
                {f}
              </button>
            ))}
          </div>
          <button onClick={loadQuestions} className="p-2.5 bg-white/5 rounded-xl text-slate-400 hover:text-white">
            <RefreshCcw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        <div className="glass-card overflow-hidden">
          {loading ? (
            <div className="p-12 text-center"><div className="w-6 h-6 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto" /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] text-slate-500 font-medium uppercase tracking-wider">
                    <th className="px-4 py-3">Question</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Difficulty</th>
                    <th className="px-4 py-3">Company</th>
                    <th className="px-4 py-3">Rewards</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {questions.map((q, i) => (
                    <tr key={q.id} className="border-b border-white/[0.03] hover:bg-white/[0.02] transition-colors">
                      <td className="px-4 py-3 max-w-[300px] truncate text-slate-300 text-xs">{q.text}</td>
                      <td className="px-4 py-3 capitalize text-slate-400 text-xs">{q.category}</td>
                      <td className="px-4 py-3">
                        <span className={cn('text-[10px] px-2 py-0.5 rounded-full capitalize', DIFFICULTY_COLORS[q.difficulty].bg, DIFFICULTY_COLORS[q.difficulty].text)}>
                          {q.difficulty}
                        </span>
                      </td>
                      <td className="px-4 py-3 capitalize text-slate-400 text-xs">{q.company}</td>
                      <td className="px-4 py-3">
                        <span className="text-[10px] text-purple-400">+{q.xp_reward}XP</span>
                        <span className="text-[10px] text-yellow-400 ml-2">+{q.coin_reward}🪙</span>
                      </td>
                      <td className="px-4 py-3 capitalize">
                        <span className={cn('text-[10px] px-2 py-0.5 rounded-full', q.status === 'active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400')}>
                          {q.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <button onClick={() => openEdit(q)} className="p-1.5 hover:bg-white/5 text-slate-500 hover:text-cyan-400"><Edit size={13} /></button>
                          <button onClick={() => setDeleteConfirm(q.id)} className="p-1.5 hover:bg-white/5 text-slate-500 hover:text-rose-400"><Trash2 size={13} /></button>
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
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card p-6 max-w-sm text-center">
              <h3 className="font-bold mb-2">Delete Question?</h3>
              <p className="text-sm text-slate-400 mb-6">This action cannot be undone.</p>
              <div className="flex gap-2">
                <button onClick={() => setDeleteConfirm(null)} className="flex-1 py-2 bg-white/5 rounded-lg text-sm">Cancel</button>
                <button onClick={() => handleDelete(deleteConfirm)} className="flex-1 py-2 bg-rose-500/20 text-rose-400 rounded-lg text-sm">Delete</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
