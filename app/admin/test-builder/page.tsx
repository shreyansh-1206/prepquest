'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { createQuiz, updateQuiz } from '@/lib/actions/questions';
import type { Question, Class, Quiz } from '@/lib/supabase/types';
import {
  Plus, Search, Calendar, Clock, Target,
  Users, Check, AlertCircle, Sparkles, Zap, Trash2, Share2, Eye
} from 'lucide-react';
import { cn } from '@/lib/cn';

function TestBuilderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const editId = searchParams.get('id');
  const supabase = createClient();

  const [questions, setQuestions] = useState<Question[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [selectedQs, setSelectedQs] = useState<Question[]>([]);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Quiz settings
  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState(15);
  const [passingScore, setPassingScore] = useState(60);
  const [status, setStatus] = useState<'active' | 'draft'>('active');
  const [joinCode, setJoinCode] = useState('');

  useEffect(() => {
    async function load() {
      // 1. Load Question Bank & Classes
      const [{ data: qs }, { data: cls }] = await Promise.all([
        supabase.from('questions').select('*').eq('status', 'active').order('created_at', { ascending: false }),
        supabase.from('classes').select('*').order('created_at', { ascending: false }),
      ]);
      setQuestions((qs ?? []) as Question[]);
      setClasses((cls ?? []) as Class[]);

      // 2. Load Existing Quiz if editing
      if (editId) {
        const { data: quiz } = await supabase
          .from('quizzes')
          .select('*, quiz_questions(question_id)')
          .eq('id', editId)
          .single();

        if (quiz) {
          setTitle(quiz.title);
          setDuration(quiz.duration);
          setPassingScore(quiz.passing_score);
          setStatus(quiz.status);
          
          // Generate join code if not present (simple mock for demo)
          if (editId) {
            setJoinCode(editId.substring(0, 6).toUpperCase());
          }

          // Fetch the actual question objects for selectedQs
          const qIds = quiz.quiz_questions.map((qq: any) => qq.question_id);
          const { data: qData } = await supabase.from('questions').select('*').in('id', qIds);
          if (qData) {
            // Maintain order from the bridge table if possible, or just set them
            setSelectedQs(qData as Question[]);
          }
        }
      }
    }
    load();
  }, [editId]);

  const filtered = questions.filter(q => {
    const matchSearch = q.text.toLowerCase().includes(search.toLowerCase()) || q.company.toLowerCase().includes(search.toLowerCase());
    return matchSearch && !selectedQs.find(s => s.id === q.id);
  });

  const addQuestion = (q: Question) => setSelectedQs(prev => [...prev, q]);
  const removeQuestion = (id: string) => setSelectedQs(prev => prev.filter(q => q.id !== id));

  const handleSave = async () => {
    if (!title.trim()) { setError('Please enter a quiz title.'); return; }
    if (selectedQs.length === 0) { setError('Please add at least one question.'); return; }
    setSaving(true); setError(null);

    const totalXP = selectedQs.reduce((sum, q) => sum + q.xp_reward, 0);
    const totalCoins = selectedQs.reduce((sum, q) => sum + q.coin_reward, 0);

    const dominantCat = selectedQs.reduce((acc, q) => { acc[q.category] = (acc[q.category] ?? 0) + 1; return acc; }, {} as Record<string, number>);
    const category = Object.entries(dominantCat).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'mixed';
    const dominantComp = selectedQs.reduce((acc, q) => { acc[q.company] = (acc[q.company] ?? 0) + 1; return acc; }, {} as Record<string, number>);
    const company = Object.entries(dominantComp).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'general';
    
    const diffMix = selectedQs.reduce((acc, q) => { acc[q.difficulty] = (acc[q.difficulty] ?? 0) + 1; return acc; }, {} as Record<string, number>);
    const difficulty = (diffMix.hard || 0) > (diffMix.easy || 0) ? 'hard' : (diffMix.easy || 0) > (diffMix.medium || 0) ? 'easy' : 'medium';

    const quizData = {
      title,
      duration,
      passing_score: passingScore,
      xp_reward: totalXP,
      coin_reward: totalCoins,
      status,
      category,
      company,
      difficulty: difficulty as 'easy' | 'medium' | 'hard',
      questionIds: selectedQs.map(q => q.id),
    };

    let result;
    if (editId) {
      result = await updateQuiz(editId, quizData);
    } else {
      result = await createQuiz(quizData);
    }

    if (result.error) {
      setError(result.error);
    } else {
      setSaved(true);
      setTimeout(() => {
        setSaved(false);
        if (!editId) {
          router.push('/admin/quizzes');
        }
      }, 2000);
    }
    setSaving(false);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-2">
            <Zap className="text-yellow-500 fill-yellow-500" /> {editId ? 'Edit Challenge' : 'New Challenge'}
          </h1>
          <p className="text-sm font-medium text-slate-500 italic">Configure your assessment parameters</p>
        </div>
        <div className="flex gap-3">
           <button className="bg-white border-2 border-black px-4 py-2 rounded-xl font-bold flex items-center gap-2 shadow-[4px_4px_0px_#000] hover:shadow-none transition-all">
             <Eye size={18} /> Preview
           </button>
           <button 
             onClick={handleSave}
             disabled={saving}
             className="bg-[#d1ff4d] border-2 border-black px-6 py-2 rounded-xl font-black flex items-center gap-2 shadow-[4px_4px_0px_#000] hover:shadow-none transition-all disabled:opacity-50"
           >
             {saving ? <Zap className="animate-spin" size={18} /> : <Check size={18} strokeWidth={3} />}
             {editId ? 'UPDATE QUIZ' : 'PUBLISH QUIZ'}
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* TOP LEFT: Quiz Details */}
        <div className="lg:col-span-2 bg-[#d7f5db] border-[3px] border-black p-6 rounded-xl shadow-[8px_8px_0px_#000]">
          <h3 className="text-lg font-black mb-6 uppercase tracking-wide">Quiz Details</h3>
          <div className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase mb-2">Quiz Title</label>
              <input 
                value={title} 
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. INFOSYS - APTITUDE MODEL PAPERS"
                className="w-full bg-white/50 border-2 border-black p-3 rounded-xl font-bold placeholder:text-slate-400 outline-none focus:bg-white transition-all"
              />
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Duration (mins)</label>
                <div className="text-2xl font-black">{duration}</div>
                <input 
                  type="range" min="5" max="120" step="5"
                  value={duration} onChange={e => setDuration(+e.target.value)}
                  className="w-full accent-black cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase mb-1">Passing Score (%)</label>
                <div className="text-2xl font-black">{passingScore}</div>
                <input 
                  type="range" min="0" max="100" step="5"
                  value={passingScore} onChange={e => setPassingScore(+e.target.value)}
                  className="w-full accent-black cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>

        {/* TOP RIGHT: Live Settings */}
        <div className="bg-[#d7f5db] border-[3px] border-black p-6 rounded-xl shadow-[8px_8px_0px_#000] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black uppercase tracking-wide flex items-center gap-2">
                <Zap size={20} className="text-cyan-500" /> Live Quiz Settings
              </h3>
            </div>
            <p className="text-xs text-slate-500 mb-6">Make this quiz live to generate a join code for students.</p>
            
            <div className="flex items-center justify-between mb-8">
              <span className="font-bold text-sm">Status</span>
              <button 
                onClick={() => setStatus(status === 'active' ? 'draft' : 'active')}
                className={cn(
                  "px-4 py-1.5 rounded-full text-[10px] font-black border-2 border-black transition-all",
                  status === 'active' ? "bg-rose-500 text-white shadow-[2px_2px_0px_#000]" : "bg-slate-200 text-slate-500"
                )}
              >
                {status.toUpperCase()}
              </button>
            </div>
          </div>

          <div className="bg-white/40 border-2 border-black border-dashed p-4 rounded-2xl text-center">
            <span className="text-[10px] font-black text-cyan-600 uppercase">Join Code</span>
            <div className="text-4xl font-black tracking-widest mt-1 mb-2 font-mono">{joinCode || '------'}</div>
            <p className="text-[9px] text-slate-500 px-4">Students can enter this code on their dashboard to join instantly.</p>
          </div>
        </div>

        {/* BOTTOM LEFT: Questions in Quiz */}
        <div className="lg:col-span-2 bg-[#d7f5db] border-[3px] border-black p-6 rounded-xl shadow-[8px_8px_0px_#000]">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-black uppercase tracking-wide">Questions in this Quiz ({selectedQs.length})</h3>
            {selectedQs.length > 0 && (
              <button onClick={() => setSelectedQs([])} className="text-[10px] font-black text-rose-500 hover:underline">CLEAR ALL</button>
            )}
          </div>
          
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            <AnimatePresence>
              {selectedQs.map((q, idx) => (
                <motion.div 
                  key={q.id} 
                  initial={{ opacity: 0, x: -10 }} 
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="group relative bg-white/40 border-2 border-black p-4 rounded-xl flex items-start gap-4"
                >
                  <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center text-[10px] font-black text-purple-600 shrink-0">
                    {idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold leading-snug mb-2">{q.text}</p>
                    <div className="flex gap-2">
                      <span className="text-[9px] px-2 py-0.5 bg-amber-100 text-amber-700 rounded-lg font-bold border border-amber-200 uppercase">{q.category}</span>
                      <span className="text-[9px] px-2 py-0.5 bg-slate-100 text-slate-600 rounded-lg font-bold border border-slate-200 uppercase">{q.difficulty}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => removeQuestion(q.id)}
                    className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
            {selectedQs.length === 0 && (
              <div className="py-20 text-center border-2 border-dashed border-black/10 rounded-2xl">
                <p className="text-sm font-bold text-slate-400">No questions added yet.</p>
                <p className="text-[10px] text-slate-400 mt-1">Select from the question bank to start.</p>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM RIGHT: Question Bank */}
        <div className="bg-[#d7f5db] border-[3px] border-black p-6 rounded-xl shadow-[8px_8px_0px_#000]">
          <h3 className="text-lg font-black uppercase tracking-wide mb-6">Question Bank</h3>
          
          <div className="relative mb-6">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search questions..."
              className="w-full bg-white/50 border-2 border-black pl-10 pr-4 py-2.5 rounded-xl font-bold outline-none focus:bg-white transition-all text-sm"
            />
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {filtered.map(q => (
              <div key={q.id} className="bg-white/60 border-2 border-black p-4 rounded-xl">
                <p className="text-xs font-bold leading-relaxed mb-3 line-clamp-2">{q.text}</p>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{q.category}</span>
                  <button 
                    onClick={() => addQuestion(q)}
                    className="px-3 py-1 bg-purple-500 text-white text-[10px] font-black rounded-lg border-2 border-black shadow-[2px_2px_0px_#000] hover:shadow-none transition-all"
                  >
                    ADD
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TestBuilderPage() {
  const [role, setRole] = useState<'admin' | 'super_admin'>('admin');
  const supabase = createClient();

  useEffect(() => {
    async function checkRole() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
        if (profile?.role === 'super_admin') setRole('super_admin');
      }
    }
    checkRole();
  }, []);

  return (
    <AdminLayout role={role}>
      <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><Zap className="animate-spin text-black" size={48} /></div>}>
        <TestBuilderContent />
      </Suspense>
    </AdminLayout>
  );
}
