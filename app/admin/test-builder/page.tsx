'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { createQuiz } from '@/lib/actions/questions';
import type { Question, Class } from '@/lib/supabase/types';
import {
  Plus, Minus, Search, GripVertical, Calendar, Clock, Target,
  Users, Check, AlertCircle, Sparkles, BarChart3
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { DIFFICULTY_COLORS } from '@/lib/constants';

export default function TestBuilderPage() {
  const supabase = createClient();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedQs, setSelectedQs] = useState<Question[]>([]);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('all');
  const [filterDiff, setFilterDiff] = useState('all');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Quiz settings
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState(15);
  const [passingScore, setPassingScore] = useState(60);
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [scheduledAt, setScheduledAt] = useState('');
  const [deadline, setDeadline] = useState('');

  useEffect(() => {
    async function load() {
      const [{ data: qs }, { data: cls }] = await Promise.all([
        supabase.from('questions').select('*').eq('status', 'active').order('created_at', { ascending: false }),
        supabase.from('classes').select('*').order('created_at', { ascending: false }),
      ]);
      setQuestions((qs ?? []) as Question[]);
      setClasses((cls ?? []) as Class[]);

      // Fallback to mock if DB empty
      if (!qs || qs.length === 0) {
        const { questionBank } = await import('@/lib/mock-data/questions');
        setQuestions(questionBank.map(q => ({
          id: q.id, text: q.text, options: q.options,
          correct_answer: q.correctAnswer, explanation: q.explanation,
          difficulty: q.difficulty, category: q.category, company: q.company,
          xp_reward: q.xpReward, coin_reward: q.coinReward,
          status: 'active', tags: [], created_by: null,
          created_at: '', updated_at: '',
        })) as Question[]);
      }
    }
    load();
  }, []);

  const filtered = questions.filter(q => {
    const matchSearch = q.text.toLowerCase().includes(search.toLowerCase()) || q.company.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === 'all' || q.category === filterCat;
    const matchDiff = filterDiff === 'all' || q.difficulty === filterDiff;
    return matchSearch && matchCat && matchDiff && !selectedQs.find(s => s.id === q.id);
  });

  const addQuestion = (q: Question) => setSelectedQs(prev => [...prev, q]);
  const removeQuestion = (id: string) => setSelectedQs(prev => prev.filter(q => q.id !== id));
  const moveUp = (idx: number) => {
    if (idx === 0) return;
    setSelectedQs(prev => { const a = [...prev]; [a[idx - 1], a[idx]] = [a[idx], a[idx - 1]]; return a; });
  };
  const moveDown = (idx: number) => {
    setSelectedQs(prev => {
      if (idx === prev.length - 1) return prev;
      const a = [...prev]; [a[idx], a[idx + 1]] = [a[idx + 1], a[idx]]; return a;
    });
  };

  const totalXP = selectedQs.reduce((sum, q) => sum + q.xp_reward, 0);
  const totalCoins = selectedQs.reduce((sum, q) => sum + q.coin_reward, 0);
  const diffMix = selectedQs.reduce((acc, q) => { acc[q.difficulty] = (acc[q.difficulty] ?? 0) + 1; return acc; }, {} as Record<string, number>);

  const handleSave = async () => {
    if (!title.trim()) { setError('Please enter a quiz title.'); return; }
    if (selectedQs.length === 0) { setError('Please add at least one question.'); return; }
    setSaving(true); setError(null);

    const dominantCat = selectedQs.reduce((acc, q) => { acc[q.category] = (acc[q.category] ?? 0) + 1; return acc; }, {} as Record<string, number>);
    const category = Object.entries(dominantCat).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'mixed';
    const dominantComp = selectedQs.reduce((acc, q) => { acc[q.company] = (acc[q.company] ?? 0) + 1; return acc; }, {} as Record<string, number>);
    const company = Object.entries(dominantComp).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'general';
    const diffCount = { easy: diffMix.easy ?? 0, medium: diffMix.medium ?? 0, hard: diffMix.hard ?? 0 };
    const difficulty = diffCount.hard > diffCount.easy ? 'hard' : diffCount.easy > diffCount.medium ? 'easy' : 'medium';

    const { error: saveError } = await createQuiz({
      title, description, category, company, difficulty,
      duration, passing_score: passingScore,
      xp_reward: totalXP, coin_reward: totalCoins,
      class_id: selectedClass || null,
      scheduled_at: scheduledAt || null,
      deadline: deadline || null,
      questionIds: selectedQs.map(q => q.id),
    });

    if (saveError) { setError(saveError); }
    else {
      setSaved(true);
      setTimeout(() => {
        setSaved(false); setTitle(''); setDescription(''); setSelectedQs([]);
        setSelectedClass(''); setScheduledAt(''); setDeadline('');
      }, 2000);
    }
    setSaving(false);
  };

  const catOptions = ['all', 'aptitude', 'coding', 'reasoning', 'verbal', 'technical'];

  return (
    <AdminLayout role="admin">
      <div className="max-w-7xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold flex items-center gap-2"><Sparkles size={20} className="text-cyan-400" /> Test Builder</h1>
          <p className="text-sm text-slate-400">Build, configure, and publish tests for your students</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Left: Question Bank */}
          <div className="lg:col-span-3 space-y-4">
            <div className="glass-card p-4 space-y-3">
              <h3 className="text-sm font-semibold">Question Bank</h3>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="Search questions..." className="w-full pl-8 pr-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/30" />
                </div>
                <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
                  className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-slate-400 focus:outline-none capitalize">
                  {catOptions.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
                </select>
                <select value={filterDiff} onChange={e => setFilterDiff(e.target.value)}
                  className="px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-slate-400 focus:outline-none">
                  <option value="all">All</option><option value="easy">Easy</option>
                  <option value="medium">Medium</option><option value="hard">Hard</option>
                </select>
              </div>
              <p className="text-[10px] text-slate-500">{filtered.length} available</p>
            </div>

            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
              <AnimatePresence>
                {filtered.map((q, i) => {
                  const dc = DIFFICULTY_COLORS[q.difficulty];
                  return (
                    <motion.div key={q.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
                      className="glass-card p-3 flex items-start gap-3 hover:bg-white/[0.04] transition-colors">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-300 line-clamp-2 mb-1.5">{q.text}</p>
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] px-1.5 py-0.5 rounded-full capitalize ${dc.bg} ${dc.text}`}>{q.difficulty}</span>
                          <span className="text-[9px] text-slate-500 capitalize">{q.category}</span>
                          <span className="text-[9px] text-slate-500">+{q.xp_reward} XP</span>
                        </div>
                      </div>
                      <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                        onClick={() => addQuestion(q)}
                        className="flex-shrink-0 w-7 h-7 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 flex items-center justify-center transition-all">
                        <Plus size={14} />
                      </motion.button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              {filtered.length === 0 && (
                <div className="text-center py-8 text-slate-500 text-sm">No questions match your filters</div>
              )}
            </div>
          </div>

          {/* Right: Test Config + Selected Questions */}
          <div className="lg:col-span-2 space-y-4">
            {/* Settings */}
            <div className="glass-card p-5 space-y-4">
              <h3 className="text-sm font-semibold">Test Settings</h3>

              {error && (
                <div className="flex items-center gap-2 p-2.5 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400 text-xs">
                  <AlertCircle size={13} /> {error}
                </div>
              )}

              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Quiz Title *"
                className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/30" />
              <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Description (optional)" rows={2}
                className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-xl text-sm text-slate-300 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/30 resize-none" />

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-500 mb-1 flex items-center gap-1"><Clock size={10} /> Duration (min)</label>
                  <input type="number" value={duration} onChange={e => setDuration(+e.target.value)} min={5} max={180}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500/30" />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 mb-1 flex items-center gap-1"><Target size={10} /> Passing Score (%)</label>
                  <input type="number" value={passingScore} onChange={e => setPassingScore(+e.target.value)} min={0} max={100}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white focus:outline-none focus:border-cyan-500/30" />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-500 mb-1 flex items-center gap-1"><Users size={10} /> Assign to Class</label>
                <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}
                  className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-slate-400 focus:outline-none">
                  <option value="">All Students (Global)</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-500 mb-1 flex items-center gap-1"><Calendar size={10} /> Start Date</label>
                  <input type="datetime-local" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-slate-400 focus:outline-none" />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 mb-1 flex items-center gap-1"><Calendar size={10} /> Deadline</label>
                  <input type="datetime-local" value={deadline} onChange={e => setDeadline(e.target.value)}
                    className="w-full px-3 py-2 bg-white/5 border border-white/10 rounded-lg text-xs text-slate-400 focus:outline-none" />
                </div>
              </div>

              {/* Stats */}
              {selectedQs.length > 0 && (
                <div className="p-3 bg-white/[0.02] rounded-xl space-y-1.5">
                  <div className="flex items-center gap-1 text-[10px] text-slate-500 mb-2"><BarChart3 size={10} /> Test Summary</div>
                  <div className="flex justify-between text-xs"><span className="text-slate-400">Questions</span><span className="font-medium">{selectedQs.length}</span></div>
                  <div className="flex justify-between text-xs"><span className="text-slate-400">Total XP</span><span className="text-purple-400 font-medium">+{totalXP}</span></div>
                  <div className="flex justify-between text-xs"><span className="text-slate-400">Total Coins</span><span className="text-yellow-400 font-medium">+{totalCoins}</span></div>
                  <div className="flex gap-1.5 mt-1">
                    {Object.entries(diffMix).map(([d, count]) => {
                      const dc = DIFFICULTY_COLORS[d as keyof typeof DIFFICULTY_COLORS];
                      return <span key={d} className={`text-[9px] px-1.5 py-0.5 rounded-full capitalize ${dc?.bg} ${dc?.text}`}>{count} {d}</span>;
                    })}
                  </div>
                </div>
              )}

              <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                onClick={handleSave} disabled={saving || saved}
                className={cn(
                  'w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all',
                  saved ? 'bg-emerald-500/20 text-emerald-400' :
                  'bg-gradient-to-r from-cyan-500 to-blue-500 text-white hover:shadow-lg disabled:opacity-60'
                )}>
                {saving ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Saving...</> :
                 saved ? <><Check size={16} /> Test Published!</> :
                 <>Publish Test</>}
              </motion.button>
            </div>

            {/* Selected Questions */}
            {selectedQs.length > 0 && (
              <div className="glass-card p-4 space-y-3">
                <h3 className="text-sm font-semibold">Selected Questions ({selectedQs.length})</h3>
                <div className="space-y-2 max-h-[40vh] overflow-y-auto">
                  <AnimatePresence>
                    {selectedQs.map((q, idx) => (
                      <motion.div key={q.id} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                        className="flex items-center gap-2 p-2.5 bg-white/[0.03] rounded-lg border border-white/5">
                        <GripVertical size={12} className="text-slate-600 flex-shrink-0" />
                        <span className="text-[10px] text-slate-500 font-mono w-4">{idx + 1}</span>
                        <p className="flex-1 text-xs text-slate-300 line-clamp-1">{q.text}</p>
                        <div className="flex items-center gap-1">
                          <button onClick={() => moveUp(idx)} className="text-slate-600 hover:text-white text-[10px] px-1">↑</button>
                          <button onClick={() => moveDown(idx)} className="text-slate-600 hover:text-white text-[10px] px-1">↓</button>
                          <button onClick={() => removeQuestion(q.id)} className="text-slate-600 hover:text-rose-400 transition-colors ml-1">
                            <Minus size={12} />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
