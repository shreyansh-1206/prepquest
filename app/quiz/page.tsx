'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, Zap, Clock, Users, ChevronRight, Loader2, BookOpen } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const categories = ['All', 'Reading Comprehension', 'Sentence Correction', 'Vocabulary', 'Grammar', 'Mixed'];

const difficultyColor: Record<string, string> = {
  easy:   '#22C55E',
  medium: '#F59E0B',
  hard:   '#EF4444',
};

interface Quiz {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  company: string;
  duration: number;
  passing_score: number;
  question_count: number;
  attempt_count: number;
}

export default function QuizPage() {
  const supabase = createClient();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('quizzes')
        .select('id, title, description, category, difficulty, company, duration, passing_score, quiz_questions(count), quiz_attempts(count)')
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (data) {
        setQuizzes(data.map((q: any) => ({
          ...q,
          question_count: q.quiz_questions?.[0]?.count ?? 0,
          attempt_count: q.quiz_attempts?.[0]?.count ?? 0,
        })));
      }
      setLoading(false);
    }
    load();
  }, []);

  const filtered = quizzes.filter(q => {
    const matchSearch = q.title.toLowerCase().includes(search.toLowerCase())
      || q.company?.toLowerCase().includes(search.toLowerCase())
      || q.category?.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === 'All'
      || q.category?.toLowerCase() === activeCategory.toLowerCase();
    return matchSearch && matchCat;
  });

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-2xl font-bold" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
            Quiz Arena
          </h1>
          <span
            className="flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold"
            style={{
              background: 'rgba(239,68,68,0.08)',
              color: 'var(--color-danger)',
              borderRadius: 'var(--radius-full)',
              border: '1px solid rgba(239,68,68,0.2)',
            }}
          >
            <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: 'var(--color-danger)' }} />
            Live
          </span>
        </div>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          Take timed mock tests and track your scores
        </p>
      </motion.div>

      {/* Search */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mb-4">
        <div
          className="flex items-center gap-2.5 px-4 py-3 w-full max-w-md"
          style={{
            background: 'var(--color-surface)',
            border: '1.5px solid var(--color-border)',
            borderRadius: 'var(--radius-md)',
            boxShadow: 'var(--shadow-1)',
          }}
        >
          <Search size={15} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Search quizzes..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-sm outline-none flex-1"
            style={{ color: 'var(--color-text-primary)' }}
            onFocus={e => {
              e.currentTarget.parentElement!.style.borderColor = 'var(--color-primary)';
              e.currentTarget.parentElement!.style.boxShadow = '0 0 0 3px rgba(109,93,252,0.1)';
            }}
            onBlur={e => {
              e.currentTarget.parentElement!.style.borderColor = 'var(--color-border)';
              e.currentTarget.parentElement!.style.boxShadow = 'var(--shadow-1)';
            }}
          />
        </div>
      </motion.div>

      {/* Category Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex gap-2 mb-6 overflow-x-auto pb-1 scrollbar-hide"
      >
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className="px-4 py-2 text-sm font-medium whitespace-nowrap transition-all duration-150 flex-shrink-0"
            style={{
              borderRadius: 'var(--radius-full)',
              background: activeCategory === cat ? 'var(--color-primary)' : 'var(--color-surface)',
              color: activeCategory === cat ? 'white' : 'var(--color-text-secondary)',
              border: `1px solid ${activeCategory === cat ? 'transparent' : 'var(--color-border)'}`,
              fontWeight: activeCategory === cat ? 600 : 400,
            }}
          >
            {cat}
          </button>
        ))}
      </motion.div>

      {/* Quiz Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-52 rounded-2xl" />)}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((quiz, i) => {
            const diffColor = difficultyColor[quiz.difficulty] ?? '#6D5DFC';
            return (
              <motion.div
                key={quiz.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + i * 0.04 }}
              >
                <Link href={`/quiz/play/${quiz.id}`}>
                  <div
                    className="group p-6 h-full cursor-pointer transition-all duration-200 flex flex-col"
                    style={{
                      background: 'var(--color-surface)',
                      borderRadius: 'var(--radius-xl)',
                      border: '1px solid var(--color-border)',
                      boxShadow: 'var(--shadow-2)',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.boxShadow = 'var(--shadow-3)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.borderColor = 'var(--color-primary)';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.boxShadow = 'var(--shadow-2)';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.borderColor = 'var(--color-border)';
                    }}
                  >
                    {/* Top row */}
                    <div className="flex items-start justify-between mb-4">
                      <div
                        className="w-11 h-11 flex items-center justify-center"
                        style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-md)' }}
                      >
                        <Zap size={20} style={{ color: 'var(--color-primary)' }} />
                      </div>
                      <span
                        className="text-xs font-semibold px-2.5 py-1 capitalize"
                        style={{
                          background: `${diffColor}12`,
                          color: diffColor,
                          borderRadius: 'var(--radius-full)',
                          border: `1px solid ${diffColor}25`,
                        }}
                      >
                        {quiz.difficulty}
                      </span>
                    </div>

                    {/* Title & desc */}
                    <h3 className="text-sm font-semibold mb-1 flex-1" style={{ color: 'var(--color-text-primary)' }}>
                      {quiz.title}
                    </h3>
                    {quiz.description && (
                      <p className="text-xs mb-4 line-clamp-2 leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
                        {quiz.description}
                      </p>
                    )}

                    {/* Meta pills */}
                    <div className="flex items-center gap-2 flex-wrap mb-4">
                      <div className="flex items-center gap-1.5 px-2 py-1" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-full)', border: '1px solid var(--color-border)' }}>
                        <Clock size={10} style={{ color: 'var(--color-text-muted)' }} />
                        <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{quiz.duration}m</span>
                      </div>
                      <div className="flex items-center gap-1.5 px-2 py-1" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-full)', border: '1px solid var(--color-border)' }}>
                        <BookOpen size={10} style={{ color: 'var(--color-text-muted)' }} />
                        <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{quiz.question_count} Qs</span>
                      </div>
                      {quiz.attempt_count > 0 && (
                        <div className="flex items-center gap-1.5 px-2 py-1" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-full)', border: '1px solid var(--color-border)' }}>
                          <Users size={10} style={{ color: 'var(--color-text-muted)' }} />
                          <span className="text-xs" style={{ color: 'var(--color-text-secondary)' }}>{quiz.attempt_count} taken</span>
                        </div>
                      )}
                    </div>

                    {/* Category chip + arrow */}
                    <div className="flex items-center justify-between mt-auto">
                      <span
                        className="text-xs font-medium px-2 py-0.5 capitalize"
                        style={{
                          background: 'var(--color-primary-subtle)',
                          color: 'var(--color-primary)',
                          borderRadius: 'var(--radius-full)',
                          border: '1px solid rgba(109,93,252,0.15)',
                          fontSize: '10px',
                        }}
                      >
                        {quiz.category || 'General'}
                      </span>
                      <ChevronRight size={15} style={{ color: 'var(--color-text-muted)' }} className="transition-transform duration-150 group-hover:translate-x-1" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div
          className="text-center py-20"
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px dashed var(--color-border)' }}
        >
          <Zap size={32} className="mx-auto mb-4" style={{ color: 'var(--color-text-muted)' }} />
          <p className="font-semibold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
            {quizzes.length === 0 ? 'No quizzes available yet' : 'No quizzes match your search'}
          </p>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
            {quizzes.length === 0 ? 'Your teacher will add quizzes — check back soon.' : 'Try a different search or category.'}
          </p>
        </div>
      )}
    </div>
  );
}
