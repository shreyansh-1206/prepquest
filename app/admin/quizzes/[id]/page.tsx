'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Trash2, Search, Zap, Check, Save } from 'lucide-react';

export default function QuizEditorPage() {
  const params = useParams();
  const router = useRouter();
  const supabase = createClient();
  
  const [quiz, setQuiz] = useState<any>(null);
  const [quizQuestions, setQuizQuestions] = useState<any[]>([]);
  const [allQuestions, setAllQuestions] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadData();
  }, [params.id]);

  const loadData = async () => {
    // 1. Fetch Quiz
    const { data: qData } = await supabase.from('quizzes').select('*').eq('id', params.id).single();
    if (qData) setQuiz(qData);

    // 2. Fetch linked questions
    const { data: linkedData } = await supabase
      .from('quiz_questions')
      .select('*, questions(*)')
      .eq('quiz_id', params.id)
      .order('sort_order', { ascending: true });
    if (linkedData) setQuizQuestions(linkedData);

    // 3. Fetch all active questions to add
    const { data: allQ } = await supabase.from('questions').select('*').eq('status', 'active');
    if (allQ) setAllQuestions(allQ);
  };

  const updateQuiz = async (updates: any) => {
    setQuiz({ ...quiz, ...updates });
    await supabase.from('quizzes').update(updates).eq('id', quiz.id);
  };

  const addQuestion = async (question: any) => {
    const newOrder = quizQuestions.length;
    const { data, error } = await supabase
      .from('quiz_questions')
      .insert({ quiz_id: quiz.id, question_id: question.id, sort_order: newOrder })
      .select('*, questions(*)').single();
    
    if (data) setQuizQuestions([...quizQuestions, data]);
  };

  const removeQuestion = async (questionId: string) => {
    await supabase.from('quiz_questions').delete().match({ quiz_id: quiz.id, question_id: questionId });
    setQuizQuestions(quizQuestions.filter(q => q.question_id !== questionId));
  };

  const generateJoinCode = () => {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  };

  if (!quiz) return <AdminLayout role="admin"><div className="p-10 text-center">Loading...</div></AdminLayout>;

  return (
    <AdminLayout role="admin">
      <div className="max-w-6xl mx-auto space-y-6">
        <button onClick={() => router.push('/admin/quizzes')} className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
          <ArrowLeft size={16} /> Back to Quizzes
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content (Quiz Info & Selected Questions) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass-card p-6 space-y-4">
              <h2 className="text-xl font-bold">Quiz Details</h2>
              <input 
                type="text" 
                value={quiz.title} 
                onChange={(e) => updateQuiz({ title: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-lg font-semibold focus:outline-none focus:border-purple-500 transition-colors"
              />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-slate-400 ml-1">Duration (mins)</label>
                  <input type="number" value={quiz.duration} onChange={e => updateQuiz({ duration: parseInt(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 mt-1 focus:outline-none" />
                </div>
                <div>
                  <label className="text-xs text-slate-400 ml-1">Passing Score (%)</label>
                  <input type="number" value={quiz.passing_score} onChange={e => updateQuiz({ passing_score: parseInt(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 mt-1 focus:outline-none" />
                </div>
              </div>
            </div>

            <div className="glass-card p-6">
              <h2 className="text-xl font-bold mb-4">Questions in this Quiz ({quizQuestions.length})</h2>
              <div className="space-y-3">
                {quizQuestions.length === 0 ? (
                  <div className="text-center py-10 bg-white/5 rounded-xl border border-white/10 text-slate-500 text-sm">
                    No questions added yet. Select from the bank on the right.
                  </div>
                ) : (
                  quizQuestions.map((qq, index) => (
                    <div key={qq.question_id} className="flex items-start gap-4 p-4 bg-white/5 border border-white/10 rounded-xl">
                      <div className="w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium leading-relaxed mb-2">{qq.questions.text}</p>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] px-2 py-0.5 bg-white/10 rounded-full capitalize">{qq.questions.category}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full capitalize ${qq.questions.difficulty === 'hard' ? 'bg-rose-500/20 text-rose-400' : qq.questions.difficulty === 'medium' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
                            {qq.questions.difficulty}
                          </span>
                        </div>
                      </div>
                      <button onClick={() => removeQuestion(qq.question_id)} className="p-2 hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 rounded-lg transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Sidebar (Live Options & Question Bank) */}
          <div className="space-y-6">
            <div className="glass-card p-6 border-cyan-500/30">
              <div className="flex items-center gap-2 mb-4">
                <Zap className="text-cyan-400" size={20} />
                <h2 className="text-lg font-bold">Live Quiz Settings</h2>
              </div>
              <p className="text-xs text-slate-400 mb-4">Make this quiz live to generate a join code for students.</p>
              
              <div className="flex items-center justify-between mb-4 bg-white/5 p-3 rounded-xl">
                <span className="text-sm font-medium">Status</span>
                <button onClick={() => updateQuiz({ is_live: !quiz.is_live, join_code: !quiz.is_live && !quiz.join_code ? generateJoinCode() : quiz.join_code })}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors ${quiz.is_live ? 'bg-rose-500 text-white' : 'bg-white/10 text-slate-400'}`}>
                  {quiz.is_live ? 'LIVE' : 'OFFLINE'}
                </button>
              </div>

              {quiz.is_live && (
                <div className="p-4 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-center">
                  <div className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest mb-1">Join Code</div>
                  <div className="text-3xl font-mono font-bold tracking-widest">{quiz.join_code}</div>
                  <p className="text-[10px] text-slate-500 mt-2">Students can enter this code on their dashboard to join instantly.</p>
                </div>
              )}
            </div>

            <div className="glass-card p-6 flex-1 flex flex-col h-[600px]">
              <h2 className="text-lg font-bold mb-4">Question Bank</h2>
              <div className="relative mb-4">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input 
                  type="text" 
                  placeholder="Search questions..." 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-purple-500 transition-colors"
                />
              </div>

              <div className="flex-1 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
                {allQuestions.filter(q => q.text.toLowerCase().includes(searchQuery.toLowerCase())).map(q => {
                  const isAdded = quizQuestions.some(qq => qq.question_id === q.id);
                  return (
                    <div key={q.id} className={`p-3 rounded-xl border transition-colors ${isAdded ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-white/5 border-white/10 hover:border-purple-500/30'}`}>
                      <p className="text-xs font-medium line-clamp-2 mb-2">{q.text}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] text-slate-500 capitalize">{q.category}</span>
                        <button 
                          onClick={() => !isAdded && addQuestion(q)}
                          disabled={isAdded}
                          className={`p-1 rounded-md text-[10px] font-bold ${isAdded ? 'text-emerald-400' : 'bg-purple-500 text-white hover:bg-purple-600'}`}>
                          {isAdded ? <Check size={14} /> : 'Add'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
