'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Plus, Edit, Trash2, Search, Users, Zap, Calendar, ArrowRight, Upload } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { cn } from '@/lib/cn';

export default function QuizManagerPage() {
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const supabase = createClient();
  const router = useRouter();

  useEffect(() => {
    fetchQuizzes();
  }, []);

  const fetchQuizzes = async () => {
    setLoading(true);
    const { data } = await supabase
      .from('quizzes')
      .select('*, quiz_questions(count), quiz_attempts(count)')
      .order('created_at', { ascending: false });
    
    if (data) setQuizzes(data);
    setLoading(false);
  };

  const filtered = quizzes.filter(q => 
    q.title.toLowerCase().includes(search.toLowerCase()) || 
    q.company?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout role="admin">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-black uppercase tracking-tighter text-slate-900 flex items-center gap-3">
              <Zap size={32} className="text-yellow-500 fill-yellow-500" /> Assessment Lab
            </h1>
            <p className="text-xs font-black font-mono text-slate-400 mt-1 uppercase tracking-widest bg-slate-100 inline-block px-3 py-1 border-2 border-slate-200">System Core [ACTIVE]</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <motion.button 
              onClick={() => router.push('/admin/upload')} 
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className="flex items-center gap-3 px-8 py-4 bg-white text-black border-[3px] border-black text-sm font-black uppercase tracking-widest shadow-[6px_6px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all rounded-xl"
            >
              <Upload size={20} strokeWidth={4} /> AI Import [PDF]
            </motion.button>
            <motion.button 
              onClick={() => router.push('/admin/test-builder')} 
              whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className="flex items-center gap-3 px-8 py-4 bg-[#d1ff4d] text-black border-[3px] border-black text-sm font-black uppercase tracking-widest shadow-[6px_6px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all rounded-xl"
            >
              <Plus size={20} strokeWidth={4} /> Create New Quiz
            </motion.button>
          </div>
        </motion.div>

        {/* Search Bar */}
        <div className="relative group">
          <div className="absolute inset-0 bg-black rounded-2xl translate-x-1 translate-y-1 group-hover:translate-x-0 group-hover:translate-y-0 transition-all opacity-10"></div>
          <div className="relative bg-white border-[3px] border-black p-4 rounded-2xl flex items-center gap-4">
            <Search size={22} className="text-slate-400 ml-2" />
            <input 
              type="text" 
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by title, company, or sector..."
              className="flex-1 bg-transparent border-none outline-none font-bold text-lg placeholder:text-slate-300"
            />
            <div className="hidden md:flex gap-2">
              <span className="px-3 py-1 bg-slate-100 border-2 border-slate-200 rounded-lg text-[10px] font-black text-slate-400 uppercase">ALL CATEGORIES</span>
              <span className="px-3 py-1 bg-slate-100 border-2 border-slate-200 rounded-lg text-[10px] font-black text-slate-400 uppercase">RECENT</span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-72 bg-slate-50 border-[3px] border-slate-200 rounded-3xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
            {filtered.map((quiz, i) => (
              <motion.div key={quiz.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
                className="group relative bg-[#d7f5db] border-[3px] border-black p-6 hover:shadow-none shadow-[8px_8px_0px_#000] hover:translate-x-[4px] hover:translate-y-[4px] rounded-3xl transition-all"
              >
                {/* Status Float */}
                <div className={cn(
                  "absolute -top-3 -right-3 px-4 py-1.5 rounded-full text-[10px] font-black border-[3px] border-black shadow-[4px_4px_0px_#000] uppercase",
                  quiz.status === 'active' ? "bg-emerald-400 text-black" : "bg-rose-400 text-white"
                )}>
                  {quiz.status}
                </div>

                <div className="mb-8 pt-2">
                  <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 leading-tight mb-4 group-hover:text-emerald-700 transition-colors line-clamp-2 min-h-[3.5rem]">
                    {quiz.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[9px] bg-white/60 border-2 border-black/10 px-2.5 py-1 font-black uppercase rounded-lg text-slate-600">
                      {quiz.category || 'GENERAL'}
                    </span>
                    <span className="text-[9px] bg-white/60 border-2 border-black/10 px-2.5 py-1 font-black uppercase rounded-lg text-slate-600">
                      {quiz.company || 'PLATFORM'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-8">
                  <div className="text-center p-3 bg-white/40 border-2 border-black/5 rounded-2xl">
                    <div className="text-xl font-black text-slate-900 leading-none">{quiz.quiz_questions?.[0]?.count || 0}</div>
                    <div className="text-[8px] font-black uppercase text-slate-400 mt-1">ITEMS</div>
                  </div>
                  <div className="text-center p-3 bg-white/40 border-2 border-black/5 rounded-2xl">
                    <div className="text-xl font-black text-slate-900 leading-none">{quiz.duration}m</div>
                    <div className="text-[8px] font-black uppercase text-slate-400 mt-1">TIME</div>
                  </div>
                  <div className="text-center p-3 bg-white/40 border-2 border-black/5 rounded-2xl">
                    <div className="text-xl font-black text-slate-900 leading-none">{quiz.passing_score || 60}%</div>
                    <div className="text-[8px] font-black uppercase text-slate-400 mt-1">PASS</div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-6 border-t-2 border-black/10">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-white/60 border-2 border-black/10 flex items-center justify-center">
                      <Users size={14} className="text-slate-600" />
                    </div>
                    <span className="text-[10px] font-black text-slate-500 uppercase">
                      {quiz.quiz_attempts?.[0]?.count || 0} Attempts
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => router.push(`/admin/test-builder?id=${quiz.id}`)}
                      className="w-10 h-10 border-[3px] border-black bg-white flex items-center justify-center hover:bg-black hover:text-white transition-all shadow-[3px_3px_0px_#000] rounded-xl"
                    >
                      <Edit size={18} strokeWidth={3} />
                    </button>
                    <button className="w-10 h-10 border-[3px] border-black bg-white flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all shadow-[3px_3px_0px_#000] rounded-xl">
                      <Trash2 size={18} strokeWidth={3} />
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
