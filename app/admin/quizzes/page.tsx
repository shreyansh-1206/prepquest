'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Plus, Edit, Trash2, Eye, Copy, Clock, Users, Zap, ToggleLeft, ToggleRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function QuizManagerPage() {
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('quizzes')
      .select('*, quiz_questions(count), quiz_attempts(count)')
      .order('created_at', { ascending: false });
    
    if (data) setQuizzes(data);
    setLoading(false);
  };

  const createQuiz = async () => {
    const { data, error } = await supabase
      .from('quizzes')
      .insert({ title: 'New Untitled Quiz', status: 'draft' })
      .select()
      .single();
    
    if (data) {
      router.push(`/admin/quizzes/${data.id}`);
    }
  };

  return (
    <AdminLayout role="admin">
      <div className="max-w-6xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold">Quiz Manager</h1>
          <p className="text-sm text-slate-400">Create, edit, and manage quizzes</p>
        </motion.div>

        <div className="flex gap-3">
          <motion.button onClick={createQuiz} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl text-white text-xs font-medium">
            <Plus size={14} /> Create Quiz
          </motion.button>
          <button className="flex items-center gap-1.5 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-400">
            <Copy size={14} /> Duplicate Template
          </button>
        </div>

        {loading ? (
          <div className="text-sm text-slate-400">Loading quizzes...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {quizzes.map((quiz, i) => (
              <motion.div key={quiz.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + i * 0.04 }}
                className="glass-card p-4 hover:bg-white/[0.03] transition-all group">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-sm font-semibold">{quiz.title}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[9px] bg-cyan-500/15 text-cyan-400 px-1.5 py-0.5 rounded-full capitalize">{quiz.category || 'mixed'}</span>
                      <span className="text-[9px] text-slate-500">{quiz.company || 'general'}</span>
                      {quiz.is_live && <span className="text-[9px] bg-rose-500/15 text-rose-400 px-1.5 py-0.5 rounded-full font-bold">LIVE</span>}
                    </div>
                  </div>
                  <span className={`text-[9px] px-2 py-0.5 rounded-full capitalize ${
                    quiz.status === 'active' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'
                  }`}>{quiz.status}</span>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-3">
                  <div className="text-center p-2 bg-white/[0.02] rounded-lg">
                    <div className="text-xs font-bold">{quiz.quiz_questions?.[0]?.count || 0}</div>
                    <div className="text-[8px] text-slate-500">Questions</div>
                  </div>
                  <div className="text-center p-2 bg-white/[0.02] rounded-lg">
                    <div className="text-xs font-bold">{quiz.duration}m</div>
                    <div className="text-[8px] text-slate-500">Duration</div>
                  </div>
                  <div className="text-center p-2 bg-white/[0.02] rounded-lg">
                    <div className="text-xs font-bold text-cyan-400">{quiz.passing_score || 60}%</div>
                    <div className="text-[8px] text-slate-500">Pass Mark</div>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[9px] text-slate-500 flex items-center gap-1"><Users size={9} /> {quiz.quiz_attempts?.[0]?.count || 0} attempts</span>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 hover:text-white"><Eye size={12} /></button>
                    <button onClick={() => router.push(`/admin/quizzes/${quiz.id}`)} className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 hover:text-cyan-400"><Edit size={12} /></button>
                    <button className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 hover:text-rose-400"><Trash2 size={12} /></button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
