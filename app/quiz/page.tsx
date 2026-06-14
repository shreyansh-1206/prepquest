'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, BookOpen, FileText, ChevronRight, Loader2, Zap } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const categories = ['All', 'Reading Comprehension', 'Sentence Correction', 'Vocabulary', 'Grammar'];

const companyColors: Record<string, string> = {
  tcs: '#6D5DFC', amazon: '#F59E0B', google: '#22C55E', infosys: '#3B82F6', wipro: '#EC4899',
};
const companyEmoji: Record<string, string> = {
  tcs: '🔷', amazon: '📦', google: '🌐', infosys: '💙', wipro: '🌿',
};

interface CompanyGroup {
  name: string;
  count: number;
  categories: string[];
}

export default function QuizPage() {
  const supabase = createClient();
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [companies, setCompanies] = useState<CompanyGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from('quizzes').select('company, category').eq('status', 'active');

      if (data) {
        const groups: Record<string, CompanyGroup> = {};
        data.forEach(q => {
          const comp = q.company || 'General';
          if (!groups[comp]) groups[comp] = { name: comp, count: 0, categories: [] };
          groups[comp].count += 1;
          if (q.category && !groups[comp].categories.includes(q.category)) {
            groups[comp].categories.push(q.category);
          }
        });
        setCompanies(Object.values(groups).sort((a, b) => b.count - a.count));
      }
      setLoading(false);
    }
    load();
  }, []);

  const filtered = companies.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) &&
    (activeCategory === 'All' || c.categories.includes(activeCategory.toLowerCase()))
  );

  return (
    <div className="max-w-6xl mx-auto">
      {/* Page Header */}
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
          Take timed mock tests and compete with other students
        </p>
      </motion.div>

      {/* Search */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="mb-4">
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
            placeholder="Search companies..."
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
        initial={{ opacity: 0, y: 10 }}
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
              boxShadow: activeCategory === cat ? 'var(--shadow-primary)' : 'none',
              fontWeight: activeCategory === cat ? 600 : 400,
            }}
          >
            {cat}
          </button>
        ))}
      </motion.div>

      {/* Company Cards */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => <div key={i} className="skeleton h-48 rounded-2xl" />)}
        </div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((company, i) => {
            const color = companyColors[company.name.toLowerCase()] ?? 'var(--color-primary)';
            const emoji = companyEmoji[company.name.toLowerCase()] ?? '🏢';
            return (
              <motion.div
                key={company.name}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05, duration: 0.4 }}
              >
                <Link href={`/quiz/${company.name.toLowerCase()}`}>
                  <div
                    className="group p-6 h-full cursor-pointer transition-all duration-200"
                    style={{
                      background: 'var(--color-surface)',
                      borderRadius: 'var(--radius-xl)',
                      border: '1px solid var(--color-border)',
                      boxShadow: 'var(--shadow-2)',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.boxShadow = 'var(--shadow-3)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.borderColor = color;
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.boxShadow = 'var(--shadow-2)';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.borderColor = 'var(--color-border)';
                    }}
                  >
                    <div className="flex items-start justify-between mb-5">
                      <div
                        className="w-12 h-12 flex items-center justify-center text-2xl"
                        style={{ background: `${color}15`, borderRadius: 'var(--radius-md)', border: `1px solid ${color}25` }}
                      >
                        {emoji}
                      </div>
                      <ChevronRight
                        size={18}
                        style={{ color: 'var(--color-text-muted)', marginTop: '6px' }}
                        className="transition-transform duration-150 group-hover:translate-x-1"
                      />
                    </div>

                    <h3 className="text-base font-semibold capitalize mb-1" style={{ color: 'var(--color-text-primary)' }}>
                      {company.name}
                    </h3>
                    <p className="text-xs mb-4" style={{ color: 'var(--color-text-muted)' }}>
                      {company.count} mock test{company.count !== 1 ? 's' : ''} available
                    </p>

                    <div className="flex items-center gap-2 mb-4">
                      <div
                        className="flex items-center gap-1.5 px-2.5 py-1"
                        style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-full)', border: '1px solid var(--color-border)' }}
                      >
                        <Zap size={11} style={{ color: 'var(--color-text-muted)' }} />
                        <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>{company.count} quizzes</span>
                      </div>
                      <div
                        className="flex items-center gap-1.5 px-2.5 py-1"
                        style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-full)', border: '1px solid var(--color-border)' }}
                      >
                        <BookOpen size={11} style={{ color: 'var(--color-text-muted)' }} />
                        <span className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>{company.categories.length} topics</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {company.categories.map(cat => (
                        <span
                          key={cat}
                          className="capitalize"
                          style={{
                            background: `${color}10`, color,
                            borderRadius: 'var(--radius-full)',
                            border: `1px solid ${color}20`,
                            fontSize: '10px', fontWeight: 500,
                            padding: '2px 8px',
                          }}
                        >
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div
          className="text-center py-16"
          style={{
            background: 'var(--color-surface)',
            borderRadius: 'var(--radius-xl)',
            border: '1px dashed var(--color-border)',
          }}
        >
          <Zap size={32} className="mx-auto mb-4" style={{ color: 'var(--color-text-muted)' }} />
          <p className="font-semibold mb-1" style={{ color: 'var(--color-text-secondary)' }}>No quizzes available</p>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Admins can create quizzes via the Test Builder.</p>
        </div>
      )}
    </div>
  );
}
