'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, BookOpen, ChevronRight, Clock, Target, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const categories = ['All', 'Reading Comprehension', 'Sentence Correction', 'Vocabulary', 'Grammar', 'Mixed'];

const difficultyColor: Record<string, string> = {
  easy:   '#22C55E',
  medium: '#F59E0B',
  hard:   '#EF4444',
};

interface Question {
  id: string;
  text: string;
  category: string;
  difficulty: string;
  company: string;
}

export default function PracticePage() {
  const supabase = createClient();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('questions')
        .select('id, text, category, difficulty, company')
        .eq('status', 'active')
        .order('created_at', { ascending: false });
      if (data) setQuestions(data as Question[]);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = questions.filter(q => {
    const matchSearch = q.text?.toLowerCase().includes(search.toLowerCase())
      || q.company?.toLowerCase().includes(search.toLowerCase())
      || q.category?.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === 'All'
      || q.category?.toLowerCase() === activeCategory.toLowerCase();
    return matchSearch && matchCat;
  });

  // Group by category for display
  const byCategory: Record<string, Question[]> = {};
  filtered.forEach(q => {
    const cat = q.category || 'General';
    if (!byCategory[cat]) byCategory[cat] = [];
    byCategory[cat].push(q);
  });

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
          Practice Bank
        </h1>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          Browse individual questions by topic and practice at your own pace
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
            placeholder="Search questions or topics..."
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

      {/* Content */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-16 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="text-center py-20"
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px dashed var(--color-border)' }}
        >
          <BookOpen size={32} className="mx-auto mb-4" style={{ color: 'var(--color-text-muted)' }} />
          <p className="font-semibold mb-1" style={{ color: 'var(--color-text-secondary)' }}>
            {questions.length === 0 ? 'No practice questions yet' : 'No questions match your search'}
          </p>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
            {questions.length === 0
              ? 'Your admin can add questions via the AI Upload or Question Bank.'
              : 'Try a different search or category.'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(byCategory).map(([cat, qs], gi) => (
            <motion.div
              key={cat}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: gi * 0.05 }}
            >
              {/* Category heading */}
              <div className="flex items-center gap-3 mb-3">
                <div className="w-7 h-7 flex items-center justify-center" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-sm)' }}>
                  <Target size={14} style={{ color: 'var(--color-primary)' }} />
                </div>
                <h2 className="text-sm font-semibold capitalize" style={{ color: 'var(--color-text-primary)' }}>{cat}</h2>
                <span className="text-xs px-2 py-0.5" style={{ background: 'var(--color-surface-secondary)', color: 'var(--color-text-muted)', borderRadius: 'var(--radius-full)', border: '1px solid var(--color-border)' }}>
                  {qs.length} questions
                </span>
              </div>

              {/* Question list */}
              <div
                style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)', overflow: 'hidden' }}
              >
                {qs.slice(0, 8).map((q, qi) => {
                  const diffColor = difficultyColor[q.difficulty] ?? '#6D5DFC';
                  return (
                    <div
                      key={q.id}
                      className="flex items-center gap-4 px-5 py-4 transition-colors"
                      style={{ borderBottom: qi < Math.min(qs.length, 8) - 1 ? '1px solid var(--color-border)' : 'none' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    >
                      <span
                        className="flex-shrink-0 w-5 h-5 flex items-center justify-center text-xs font-bold"
                        style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-sm)', color: 'var(--color-text-muted)', border: '1px solid var(--color-border)' }}
                      >
                        {qi + 1}
                      </span>
                      <p className="flex-1 text-sm leading-snug line-clamp-2" style={{ color: 'var(--color-text-primary)' }}>
                        {q.text}
                      </p>
                      <span
                        className="flex-shrink-0 text-xs font-semibold px-2 py-0.5 capitalize"
                        style={{ background: `${diffColor}12`, color: diffColor, borderRadius: 'var(--radius-full)', border: `1px solid ${diffColor}25` }}
                      >
                        {q.difficulty}
                      </span>
                    </div>
                  );
                })}
                {qs.length > 8 && (
                  <div className="px-5 py-3 text-xs font-medium" style={{ background: 'var(--color-surface-secondary)', borderTop: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
                    +{qs.length - 8} more questions in this category
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
