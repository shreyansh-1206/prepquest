'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Plus, Edit, Trash2, Eye, Copy, Clock, Users, Zap, ToggleLeft, ToggleRight } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/cn';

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
      <div className="max-w-6xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-black uppercase tracking-tighter text-black">Quiz Protocols</h1>
            <p className="text-xs font-black font-mono text-black/40 mt-1 uppercase tracking-widest bg-black/5 inline-block px-3 py-1 border-2 border-black">Management Interface [ACTIVE]</p>
          </div>
          <div className="flex gap-4">
            <motion.button onClick={createQuiz} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 px-6 py-4 bg-black text-[var(--primary)] border-4 border-black text-xs font-black uppercase tracking-widest shadow-[6px_6px_0px_var(--primary)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all">
              <Plus size={18} strokeWidth={4} /> Initialize Quiz
            </motion.button>
            <button className="flex items-center gap-2 px-6 py-4 bg-white border-4 border-black text-xs font-black uppercase tracking-widest shadow-[6px_6px_0px_#000] hover:bg-black/5 transition-all">
              <Copy size={18} strokeWidth={4} /> Template Library
            </button>
          </div>
        </motion.div>

        {loading ? (
          <div className="flex items-center gap-4 p-12 border-4 border-black bg-white shadow-[8px_8px_0px_#000]">
            <Zap size={32} className="animate-pulse" />
            <span className="text-sm font-black uppercase tracking-widest">Scanning network for active modules...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {quizzes.map((quiz, i) => (
              <motion.div key={quiz.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + i * 0.04 }}
                className="bg-white border-4 border-black p-6 hover:bg-black/5 transition-all group shadow-[8px_8px_0px_#000] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px]">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h3 className="text-xl font-black uppercase tracking-tight text-black leading-none mb-2">{quiz.title}</h3>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] bg-black text-white px-2 py-1 font-black uppercase tracking-widest">{quiz.category || 'MIXED'}</span>
                      <span className="text-[10px] font-black uppercase tracking-widest text-black/40 border-2 border-black/10 px-2 py-0.5">{quiz.company || 'GENERAL'}</span>
                      {quiz.is_live && <span className="text-[10px] bg-[#ff6b6b] text-white px-2 py-1 font-black uppercase tracking-widest animate-pulse">LIVE</span>}
                    </div>
                  </div>
                  <span className={cn(
                    "text-[10px] px-2 py-1 border-4 border-black font-black uppercase tracking-widest shadow-[3px_3px_0px_#000]",
                    quiz.status === 'active' ? 'bg-[#d1ff4d]' : 'bg-[#ffda4d]'
                  )}>{quiz.status}</span>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6">
                  <div className="text-center p-3 border-2 border-black bg-black/5">
                    <div className="text-xl font-black text-black leading-none">{quiz.quiz_questions?.[0]?.count || 0}</div>
                    <div className="text-[9px] font-black uppercase text-black/40 mt-1">Items</div>
                  </div>
                  <div className="text-center p-3 border-2 border-black bg-black/5">
                    <div className="text-xl font-black text-black leading-none">{quiz.duration}M</div>
                    <div className="text-[9px] font-black uppercase text-black/40 mt-1">Clock</div>
                  </div>
                  <div className="text-center p-3 border-2 border-black bg-[var(--primary)] shadow-[2px_2px_0px_#000]">
                    <div className="text-xl font-black text-black leading-none">{quiz.passing_score || 60}%</div>
                    <div className="text-[9px] font-black uppercase text-black/60 mt-1">Pass</div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t-4 border-black/5">
                  <span className="text-[10px] font-black uppercase tracking-widest text-black/40 flex items-center gap-2">
                    <Users size={14} strokeWidth={4} /> {quiz.quiz_attempts?.[0]?.count || 0} SECTOR LOGS
                  </span>
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="w-10 h-10 border-4 border-black flex items-center justify-center hover:bg-black hover:text-white transition-all shadow-[2px_2px_0px_#000]">
                      <Eye size={18} strokeWidth={4} />
                    </button>
                    <button onClick={() => router.push(`/admin/quizzes/${quiz.id}`)} 
                      className="w-10 h-10 border-4 border-black flex items-center justify-center hover:bg-[var(--primary)] transition-all shadow-[2px_2px_0px_#000]">
                      <Edit size={18} strokeWidth={4} />
                    </button>
                    <button className="w-10 h-10 border-4 border-black flex items-center justify-center hover:bg-[#ff6b6b] hover:text-white transition-all shadow-[2px_2px_0px_#000]">
                      <Trash2 size={18} strokeWidth={4} />
                    </button>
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
