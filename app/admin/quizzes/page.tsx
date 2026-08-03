'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Plus, Edit, Trash2, Search, Users, Zap, Loader2, BarChart3 } from 'lucide-react';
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

  const handleDeleteQuiz = async (quizId: string) => {
    if (!window.confirm('Are you sure you want to delete this quiz?')) return;
    
    const { error } = await supabase
      .from('quizzes')
      .delete()
      .eq('id', quizId);

    if (error) {
      alert('Failed to delete quiz: ' + error.message);
    } else {
      setQuizzes(prev => prev.filter(q => q.id !== quizId));
    }
  };

  const filtered = quizzes.filter(q => 
    q.title.toLowerCase().includes(search.toLowerCase()) || 
    q.company?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AdminLayout role="admin">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <Zap size={24} style={{ color: 'var(--color-primary)' }} /> Assessment Lab
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Configure verbal mock challenges, live test links, and examine question volume</p>
          </div>
          <button 
            onClick={() => router.push('/admin/test-builder')}
            className="btn-primary px-5 py-2.5 text-xs gap-1.5"
          >
            <Plus size={16} /> Create Mock Test
          </button>
        </motion.div>

        {/* Search Bar */}
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2" size={15} style={{ color: 'var(--color-text-muted)' }} />
          <input 
            type="text" 
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search mock tests..."
            className="w-full pl-9 pr-4 py-2 text-sm clay-input"
          />
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-64 rounded-2xl animate-pulse bg-slate-100" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
            {filtered.map((quiz, i) => (
              <motion.div key={quiz.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                className="p-5 flex flex-col justify-between"
                style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[9px] font-bold px-2 py-0.5 uppercase" style={{ background: 'rgba(109,93,252,0.1)', color: 'var(--color-primary)', borderRadius: 'var(--radius-full)' }}>
                        {quiz.category || 'general'}
                      </span>
                      <span className="text-[9px] font-bold px-2 py-0.5 uppercase" style={{ background: 'var(--color-surface-secondary)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-full)' }}>
                        {quiz.company || 'general'}
                      </span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 capitalize" style={{
                      background: quiz.status === 'active' ? 'rgba(34,197,94,0.1)' : 'var(--color-surface-secondary)',
                      color: quiz.status === 'active' ? 'var(--color-success)' : 'var(--color-text-muted)',
                      borderRadius: 'var(--radius-full)'
                    }}>{quiz.status}</span>
                  </div>

                  <h3 className="text-base font-bold mb-6 line-clamp-2" style={{ color: 'var(--color-text-primary)' }}>
                    {quiz.title}
                  </h3>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="p-2.5" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)' }}>
                      <div className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>{quiz.quiz_questions?.[0]?.count || 0}</div>
                      <div className="text-[9px] font-semibold uppercase mt-0.5" style={{ color: 'var(--color-text-muted)' }}>MCQs</div>
                    </div>
                    <div className="p-2.5" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)' }}>
                      <div className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>{quiz.duration}m</div>
                      <div className="text-[9px] font-semibold uppercase mt-0.5" style={{ color: 'var(--color-text-muted)' }}>Time</div>
                    </div>
                    <div className="p-2.5" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)' }}>
                      <div className="text-sm font-bold" style={{ color: 'var(--color-text-primary)' }}>{quiz.passing_score || 60}%</div>
                      <div className="text-[9px] font-semibold uppercase mt-0.5" style={{ color: 'var(--color-text-muted)' }}>Pass</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t" style={{ borderColor: 'var(--color-border)' }}>
                    <div className="flex items-center gap-2">
                      <Users size={14} style={{ color: 'var(--color-text-muted)' }} />
                      <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>
                        {quiz.quiz_attempts?.[0]?.count || 0} Attempts
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button 
                        onClick={() => router.push(`/admin/quizzes/${quiz.id}/analytics`)}
                        className="p-2 transition-colors" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-primary)' }}
                        title="View Results & Download Excel"
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--color-primary-subtle)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <BarChart3 size={14} />
                      </button>
                      <button 
                        onClick={() => router.push(`/admin/test-builder?id=${quiz.id}`)}
                        className="p-2 transition-colors" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-text-muted)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <Edit size={14} />
                      </button>
                      <button 
                        onClick={() => handleDeleteQuiz(quiz.id)}
                        className="p-2 transition-colors" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-danger)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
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
