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
  return (
    <AdminLayout role="admin">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-black uppercase tracking-tighter text-black flex items-center gap-3">
              <Sparkles size={32} strokeWidth={4} /> Test Architect
            </h1>
            <p className="text-xs font-black font-mono text-black/40 mt-1 uppercase tracking-widest bg-black/5 inline-block px-3 py-1 border-2 border-black">Assessment Configuration Terminal [ACTIVE]</p>
          </div>
          <div className="flex gap-4">
             <div className="bg-white border-4 border-black px-6 py-4 shadow-[6px_6px_0px_#000] flex flex-col justify-center">
                <span className="text-[10px] font-black uppercase text-black/40 leading-none mb-1">Status</span>
                <span className="text-xs font-black uppercase text-emerald-600 leading-none">Ready for Sync</span>
             </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Left: Question Bank */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-white border-4 border-black p-6 space-y-6 shadow-[10px_10px_0px_#000]">
              <div className="flex items-center justify-between border-b-4 border-black pb-4">
                <h3 className="text-sm font-black uppercase tracking-widest">Question Archive</h3>
                <span className="text-[10px] font-black font-mono bg-black text-white px-2 py-1">{filtered.length} AVAILABLE</span>
              </div>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search size={18} strokeWidth={4} className="absolute left-4 top-1/2 -translate-y-1/2 text-black/40" />
                  <input type="text" value={search} onChange={e => setSearch(e.target.value)}
                    placeholder="SEARCH BY CONTENT OR SECTOR..." 
                    className="w-full pl-12 pr-4 py-4 bg-black/5 border-4 border-black text-xs font-black uppercase tracking-widest placeholder:text-black/20 focus:bg-white transition-all outline-none" />
                </div>
                <div className="flex gap-2">
                  <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
                    className="px-4 py-4 bg-white border-4 border-black text-xs font-black uppercase tracking-widest outline-none focus:bg-black focus:text-white transition-all cursor-pointer">
                    {catOptions.map(c => <option key={c} value={c} className="capitalize">{c}</option>)}
                  </select>
                  <select value={filterDiff} onChange={e => setFilterDiff(e.target.value)}
                    className="px-4 py-4 bg-white border-4 border-black text-xs font-black uppercase tracking-widest outline-none focus:bg-black focus:text-white transition-all cursor-pointer">
                    <option value="all">ALL LVL</option>
                    <option value="easy">EASY</option>
                    <option value="medium">MED</option>
                    <option value="hard">HARD</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
              <AnimatePresence>
                {filtered.map((q, i) => {
                  const dc = DIFFICULTY_COLORS[q.difficulty];
                  return (
                    <motion.div key={q.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.02 }}
                      className="bg-white border-4 border-black p-5 flex items-start gap-4 hover:translate-x-[2px] hover:translate-y-[2px] shadow-[6px_6px_0px_#000] hover:shadow-none transition-all">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-black uppercase tracking-tight text-black line-clamp-2 mb-3 leading-tight">{q.text}</p>
                        <div className="flex flex-wrap items-center gap-3">
                          <span className={cn("text-[9px] px-2 py-1 border-2 border-black font-black uppercase tracking-widest shadow-[2px_2px_0px_#000]", dc.bg, dc.text)}>{q.difficulty}</span>
                          <span className="text-[9px] font-black uppercase tracking-widest text-black/40 font-mono">[{q.category}]</span>
                          <span className="text-[9px] font-black uppercase tracking-widest text-black/40 font-mono">+{q.xp_reward} XP</span>
                        </div>
                      </div>
                      <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                        onClick={() => addQuestion(q)}
                        className="flex-shrink-0 w-10 h-10 border-4 border-black bg-black text-[var(--primary)] flex items-center justify-center hover:bg-[var(--primary)] hover:text-black transition-all shadow-[4px_4px_0px_#000] hover:shadow-none">
                        <Plus size={20} strokeWidth={4} />
                      </motion.button>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              {filtered.length === 0 && (
                <div className="bg-black/5 border-4 border-dashed border-black p-12 text-center">
                  <p className="text-xs font-black uppercase tracking-widest text-black/40 font-mono">No matching protocols in archive</p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Test Config + Selected Questions */}
          <div className="lg:col-span-2 space-y-8">
            {/* Settings */}
            <div className="bg-white border-4 border-black p-6 space-y-6 shadow-[12px_12px_0px_var(--primary)]">
              <h3 className="text-sm font-black uppercase tracking-widest border-b-4 border-black pb-3">Configuration</h3>

              {error && (
                <div className="flex items-center gap-3 p-4 bg-[#ff6b6b] border-4 border-black text-white text-[10px] font-black uppercase tracking-widest shadow-[4px_4px_0px_#000]">
                  <AlertCircle size={18} strokeWidth={4} /> {error}
                </div>
              )}

              <input value={title} onChange={e => setTitle(e.target.value)} placeholder="PROTOCOL TITLE *"
                className="w-full px-4 py-4 bg-black/5 border-4 border-black text-sm font-black uppercase tracking-widest placeholder:text-black/20 focus:bg-white outline-none transition-all" />
              
              <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="MISSION BRIEFING (OPTIONAL)" rows={2}
                className="w-full px-4 py-4 bg-black/5 border-4 border-black text-sm font-black uppercase tracking-widest placeholder:text-black/20 focus:bg-white outline-none transition-all resize-none" />

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-black/40 uppercase tracking-widest mb-2 flex items-center gap-2 font-mono"><Clock size={12} strokeWidth={3} /> Duration (M)</label>
                  <input type="number" value={duration} onChange={e => setDuration(+e.target.value)} min={5} max={180}
                    className="w-full px-4 py-3 bg-white border-4 border-black text-sm font-black focus:bg-black focus:text-white outline-none transition-all" />
                </div>
                <div>
                  <label className="text-[9px] font-black text-black/40 uppercase tracking-widest mb-2 flex items-center gap-2 font-mono"><Target size={12} strokeWidth={3} /> Pass (%)</label>
                  <input type="number" value={passingScore} onChange={e => setPassingScore(+e.target.value)} min={0} max={100}
                    className="w-full px-4 py-3 bg-white border-4 border-black text-sm font-black focus:bg-black focus:text-white outline-none transition-all" />
                </div>
              </div>

              <div>
                <label className="text-[9px] font-black text-black/40 uppercase tracking-widest mb-2 flex items-center gap-2 font-mono"><Users size={12} strokeWidth={3} /> Target Node</label>
                <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}
                  className="w-full px-4 py-3 bg-white border-4 border-black text-sm font-black uppercase tracking-widest focus:bg-black focus:text-white outline-none transition-all cursor-pointer">
                  <option value="">GLOBAL UPLINK</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[9px] font-black text-black/40 uppercase tracking-widest mb-2 flex items-center gap-2 font-mono"><Calendar size={12} strokeWidth={3} /> Start</label>
                  <input type="datetime-local" value={scheduledAt} onChange={e => setScheduledAt(e.target.value)}
                    className="w-full px-3 py-2 border-2 border-black text-[10px] font-black uppercase" />
                </div>
                <div>
                  <label className="text-[9px] font-black text-black/40 uppercase tracking-widest mb-2 flex items-center gap-2 font-mono"><Calendar size={12} strokeWidth={3} /> End</label>
                  <input type="datetime-local" value={deadline} onChange={e => setDeadline(e.target.value)}
                    className="w-full px-3 py-2 border-2 border-black text-[10px] font-black uppercase" />
                </div>
              </div>

              {/* Stats */}
              {selectedQs.length > 0 && (
                <div className="p-5 bg-black border-4 border-black shadow-[6px_6px_0px_var(--primary)] space-y-4">
                  <div className="flex items-center gap-2 text-[10px] font-black text-[var(--primary)] uppercase tracking-widest border-b-2 border-[var(--primary)]/20 pb-2"><BarChart3 size={14} strokeWidth={3} /> Payload Analysis</div>
                  <div className="grid grid-cols-2 gap-4">
                     <div className="text-center">
                        <div className="text-xl font-black text-white">{selectedQs.length}</div>
                        <div className="text-[8px] font-black text-white/40 uppercase">UNITS</div>
                     </div>
                     <div className="text-center">
                        <div className="text-xl font-black text-[var(--secondary)]">+{totalXP}</div>
                        <div className="text-[8px] font-black text-white/40 uppercase">POTENTIAL XP</div>
                     </div>
                  </div>
                  <div className="flex flex-wrap gap-2 justify-center pt-2">
                    {Object.entries(diffMix).map(([d, count]) => {
                      const dc = DIFFICULTY_COLORS[d as keyof typeof DIFFICULTY_COLORS];
                      return <span key={d} className={cn("text-[8px] px-2 py-1 border-2 border-white font-black uppercase tracking-widest", dc.text)}>{count} {d}</span>;
                    })}
                  </div>
                </div>
              )}

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={handleSave} disabled={saving || saved}
                className={cn(
                  'w-full py-5 border-4 border-black text-sm font-black uppercase tracking-widest flex items-center justify-center gap-3 transition-all',
                  saved ? 'bg-[#d1ff4d] text-black shadow-none' :
                  'bg-black text-white hover:bg-[var(--primary)] hover:text-black shadow-[8px_8px_0px_#ff6b6b] disabled:opacity-50'
                )}>
                {saving ? <><Zap size={20} className="animate-spin" /> SYNCING...</> :
                 saved ? <><Check size={20} strokeWidth={4} /> MISSION PUBLISHED</> :
                 <>INITIALIZE MISSION</>}
              </motion.button>
            </div>

            {/* Selected Questions */}
            {selectedQs.length > 0 && (
              <div className="bg-white border-4 border-black p-6 space-y-6 shadow-[10px_10px_0px_#000]">
                <h3 className="text-sm font-black uppercase tracking-widest border-b-4 border-black pb-3">Assigned Units ({selectedQs.length})</h3>
                <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                  <AnimatePresence>
                    {selectedQs.map((q, idx) => (
                      <motion.div key={q.id} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                        className="flex items-center gap-3 p-4 bg-black/5 border-2 border-black hover:bg-white transition-all group">
                        <GripVertical size={16} strokeWidth={3} className="text-black/20 cursor-grab" />
                        <span className="text-[10px] font-black font-mono text-black/40 w-4">{idx + 1}</span>
                        <p className="flex-1 text-[10px] font-black uppercase text-black line-clamp-1">{q.text}</p>
                        <div className="flex items-center gap-2">
                          <button onClick={() => moveUp(idx)} className="w-6 h-6 border-2 border-black flex items-center justify-center text-[10px] font-black hover:bg-black hover:text-white transition-all">↑</button>
                          <button onClick={() => moveDown(idx)} className="w-6 h-6 border-2 border-black flex items-center justify-center text-[10px] font-black hover:bg-black hover:text-white transition-all">↓</button>
                          <button onClick={() => removeQuestion(q.id)} className="w-6 h-6 border-2 border-black flex items-center justify-center text-[#ff6b6b] hover:bg-[#ff6b6b] hover:text-white transition-all ml-2">
                            <Minus size={14} strokeWidth={4} />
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
