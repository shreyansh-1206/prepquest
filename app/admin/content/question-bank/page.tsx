'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { Search, Edit2, Check, X, Filter } from 'lucide-react';
import type { Question } from '@/lib/supabase/types';

export default function QuestionBankPage() {
  const supabase = createClient();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [search, setSearch] = useState('');
  const [companyFilter, setCompanyFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Question>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadQuestions();
  }, [supabase]);

  const loadQuestions = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('questions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(200); // Limit for performance, in a real app use pagination
      
    if (data) setQuestions(data);
    setLoading(false);
  };

  const companies = Array.from(new Set(questions.map(q => q.company))).filter(Boolean);
  const categories = Array.from(new Set(questions.map(q => q.category))).filter(Boolean);

  const filtered = questions.filter(q => {
    const matchSearch = q.text.toLowerCase().includes(search.toLowerCase());
    const matchCompany = companyFilter === 'all' || q.company === companyFilter;
    const matchCategory = categoryFilter === 'all' || q.category === categoryFilter;
    return matchSearch && matchCompany && matchCategory;
  });

  const startEdit = (q: Question) => {
    setEditingId(q.id);
    setEditForm({ ...q });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const saveEdit = async () => {
    if (!editingId || !editForm.text) return;
    setSaving(true);
    
    const { error } = await supabase
      .from('questions')
      .update({
        text: editForm.text,
        options: editForm.options,
        correct_answer: editForm.correct_answer,
        explanation: editForm.explanation,
        difficulty: editForm.difficulty,
        company: editForm.company ? editForm.company.toLowerCase() : undefined,
        category: editForm.category ? editForm.category.toLowerCase() : undefined,
      })
      .eq('id', editingId);

    if (!error) {
      setQuestions(prev => prev.map(q => q.id === editingId ? { ...q, ...editForm } as Question : q));
      setEditingId(null);
    } else {
      console.error(error);
      alert('Failed to save question.');
    }
    setSaving(false);
  };

  const handleOptionChange = (idx: number, val: string) => {
    const newOptions = [...(editForm.options || [])];
    newOptions[idx] = val;
    setEditForm({ ...editForm, options: newOptions });
  };

  return (
    <AdminLayout role="admin">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight">Question Bank</h1>
            <p className="text-sm font-bold text-slate-500">Edit and replace mock questions with real data.</p>
          </div>
        </div>

        {/* Filters */}
        <div className="glass-card p-4 flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input 
              type="text" 
              placeholder="Search questions..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-purple-500"
            />
          </div>
          <div className="flex gap-2">
            <select 
              value={companyFilter} onChange={e => setCompanyFilter(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none capitalize"
            >
              <option value="all">All Companies</option>
              {companies.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select 
              value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm focus:outline-none capitalize"
            >
              <option value="all">All Sections</option>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Questions List */}
        <div className="space-y-4">
          {loading ? (
            <div className="p-10 text-center text-slate-500 font-bold animate-pulse">Loading bank...</div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center bg-white/5 border border-white/10 rounded-xl text-slate-500">
              No questions found.
            </div>
          ) : (
            filtered.map(q => (
              <div key={q.id} className="glass-card p-5 relative group">
                {editingId === q.id ? (
                  // Edit Mode
                  <div className="space-y-4">
                    <input 
                      type="text" value={editForm.text || ''} 
                      onChange={e => setEditForm({...editForm, text: e.target.value})}
                      className="w-full bg-white/5 border border-white/20 rounded-lg p-3 font-bold"
                    />
                    <div className="grid grid-cols-2 gap-4">
                      {editForm.options?.map((opt, i) => (
                        <div key={i} className="flex items-center gap-2">
                          <input 
                            type="radio" name={`correct-${q.id}`} 
                            checked={editForm.correct_answer === i}
                            onChange={() => setEditForm({...editForm, correct_answer: i})}
                            className="accent-purple-500"
                          />
                          <input 
                            type="text" value={opt} 
                            onChange={e => handleOptionChange(i, e.target.value)}
                            className={`w-full bg-white/5 border rounded-lg p-2 text-sm ${editForm.correct_answer === i ? 'border-emerald-500/50' : 'border-white/10'}`}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                       <select value={editForm.company || ''} onChange={e => setEditForm({...editForm, company: e.target.value})} className="bg-white/5 border border-white/10 rounded-lg p-2 text-sm">
                          {companies.map(c => <option key={c} value={c}>{c}</option>)}
                          <option value="new">Add New...</option>
                       </select>
                       <select value={editForm.category || ''} onChange={e => setEditForm({...editForm, category: e.target.value})} className="bg-white/5 border border-white/10 rounded-lg p-2 text-sm">
                          {categories.map(c => <option key={c} value={c}>{c}</option>)}
                       </select>
                       <select value={editForm.difficulty || ''} onChange={e => setEditForm({...editForm, difficulty: e.target.value as any})} className="bg-white/5 border border-white/10 rounded-lg p-2 text-sm">
                          <option value="easy">Easy</option>
                          <option value="medium">Medium</option>
                          <option value="hard">Hard</option>
                       </select>
                    </div>
                    <div className="flex justify-end gap-2 pt-2">
                      <button onClick={cancelEdit} className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-bold transition-all"><X size={16}/></button>
                      <button onClick={saveEdit} disabled={saving} className="px-6 py-2 bg-purple-500 hover:bg-purple-400 rounded-lg text-sm font-bold transition-all flex items-center gap-2 disabled:opacity-50">
                        {saving ? 'Saving...' : <><Check size={16}/> Save Changes</>}
                      </button>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <>
                    <button onClick={() => startEdit(q)} className="absolute top-4 right-4 p-2 bg-white/5 hover:bg-white/20 rounded-lg opacity-0 group-hover:opacity-100 transition-all">
                      <Edit2 size={16} />
                    </button>
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-purple-500/20 text-purple-400 rounded-sm uppercase tracking-widest">{q.company}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-cyan-500/20 text-cyan-400 rounded-sm uppercase tracking-widest">{q.category}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-sm uppercase tracking-widest ${q.difficulty === 'hard' ? 'bg-rose-500/20 text-rose-400' : q.difficulty === 'medium' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'}`}>{q.difficulty}</span>
                    </div>
                    <p className="font-medium text-lg leading-relaxed mb-4">{q.text}</p>
                    <div className="grid grid-cols-2 gap-3">
                      {q.options.map((opt, i) => (
                        <div key={i} className={`p-3 rounded-lg text-sm border ${q.correct_answer === i ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 font-bold' : 'bg-white/5 border-white/5 text-slate-300'}`}>
                          {opt}
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
