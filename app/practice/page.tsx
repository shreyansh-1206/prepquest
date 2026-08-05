'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, BookOpen, Target, ChevronDown, ChevronUp, Check, Filter } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import type { Question } from '@/lib/supabase/types';

const COMPANIES = [
  'All Companies', 'Amazon', 'Microsoft', 'Google', 'Adobe', 'Oracle',
  'TCS', 'Infosys', 'Capgemini', 'Accenture', 'Wipro', 'Cognizant', 'Flipkart'
];

const DOMAINS = [
  'All Domains',
  'Quantitative Aptitude',
  'Logical Reasoning',
  'Verbal Ability',
  'Reading Comprehension',
  'Grammar',
  'Programming',
  'DSA',
  'Operating Systems',
  'DBMS',
  'Computer Networks',
  'OOP',
  'SQL',
  'System Design'
];

const difficultyColor: Record<string, string> = {
  easy:   '#22C55E',
  medium: '#F59E0B',
  hard:   '#EF4444',
};

export default function PracticePage() {
  const supabase = createClient();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Combinatorial Filters
  const [selectedCompany, setSelectedCompany] = useState('All Companies');
  const [selectedDomain, setSelectedDomain] = useState('All Domains');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All Difficulties');

  // Interactive Question Expansion
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('questions')
        .select('*')
        .eq('status', 'active')
        .order('created_at', { ascending: false });
      if (data) setQuestions(data as Question[]);
      setLoading(false);
    }
    load();
  }, []);

  const filtered = questions.filter(q => {
    const textMatch = !search || q.text.toLowerCase().includes(search.toLowerCase()) || (q.explanation && q.explanation.toLowerCase().includes(search.toLowerCase()));
    
    const companyMatch = selectedCompany === 'All Companies' || q.company?.toLowerCase() === selectedCompany.toLowerCase();
    
    const domainMatch = selectedDomain === 'All Domains' || 
      (q.domain && q.domain.toLowerCase() === selectedDomain.toLowerCase()) || 
      (q.category && q.category.toLowerCase() === selectedDomain.toLowerCase());

    const diffMatch = selectedDifficulty === 'All Difficulties' || q.difficulty?.toLowerCase() === selectedDifficulty.toLowerCase();

    return textMatch && companyMatch && domainMatch && diffMatch;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
          Interactive Practice Bank
        </h1>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          Practice domain-specific & company placement questions at your own pace
        </p>
      </motion.div>

      {/* Combinatorial Filter Controls */}
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
        className="p-4 space-y-4" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
        
        {/* Search */}
        <div className="flex items-center gap-2.5 px-4 py-2.5 w-full"
          style={{ background: 'var(--color-surface-secondary)', border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)' }}>
          <Search size={15} style={{ color: 'var(--color-text-muted)', flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Search question text or concepts..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-sm outline-none flex-1"
            style={{ color: 'var(--color-text-primary)' }}
          />
        </div>

        {/* Dropdowns row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Company Filter */}
          <div className="space-y-1">
            <label className="text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>Company Target</label>
            <select
              value={selectedCompany}
              onChange={e => setSelectedCompany(e.target.value)}
              className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border rounded cursor-pointer"
              style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
            >
              {COMPANIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          {/* Domain Filter */}
          <div className="space-y-1">
            <label className="text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>Domain / Topic</label>
            <select
              value={selectedDomain}
              onChange={e => setSelectedDomain(e.target.value)}
              className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border rounded cursor-pointer"
              style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
            >
              {DOMAINS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          {/* Difficulty Filter */}
          <div className="space-y-1">
            <label className="text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>Difficulty Level</label>
            <select
              value={selectedDifficulty}
              onChange={e => setSelectedDifficulty(e.target.value)}
              className="w-full px-3 py-2 text-xs font-semibold bg-white dark:bg-slate-900 border rounded cursor-pointer"
              style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
            >
              <option value="All Difficulties">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>
        </div>

        {/* Filter Summary */}
        <div className="flex items-center justify-between pt-2 text-xs" style={{ borderTop: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
          <span>Showing <strong style={{ color: 'var(--color-primary)' }}>{filtered.length}</strong> matching questions</span>
          {(selectedCompany !== 'All Companies' || selectedDomain !== 'All Domains' || selectedDifficulty !== 'All Difficulties' || search) && (
            <button
              onClick={() => { setSelectedCompany('All Companies'); setSelectedDomain('All Domains'); setSelectedDifficulty('All Difficulties'); setSearch(''); }}
              className="text-xs font-semibold underline cursor-pointer" style={{ color: 'var(--color-danger)' }}>
              Reset Filters
            </button>
          )}
        </div>
      </motion.div>

      {/* Question List */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => <div key={i} className="skeleton h-20 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px dashed var(--color-border)' }}>
          <BookOpen size={32} className="mx-auto mb-4" style={{ color: 'var(--color-text-muted)' }} />
          <p className="font-semibold mb-1" style={{ color: 'var(--color-text-secondary)' }}>No practice questions match your filter</p>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Try adjusting the company or domain filter above.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q, idx) => {
            const isExpanded = expandedId === q.id;
            const diffColor = difficultyColor[q.difficulty] ?? '#6D5DFC';
            return (
              <motion.div
                key={q.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(idx * 0.03, 0.3) }}
                className="p-5 transition-all duration-150 cursor-pointer"
                style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-1)' }}
                onClick={() => setExpandedId(isExpanded ? null : q.id)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <span className="w-6 h-6 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5"
                      style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)', borderRadius: 'var(--radius-sm)' }}>
                      {idx + 1}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold leading-relaxed" style={{ color: 'var(--color-text-primary)' }}>
                        {q.text}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className="text-[11px] font-semibold px-2 py-0.5" style={{ background: 'var(--color-surface-secondary)', color: 'var(--color-primary)', borderRadius: 'var(--radius-md)' }}>
                          {q.domain || q.category || 'General'}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 uppercase" style={{ background: 'var(--color-surface-secondary)', color: 'var(--color-text-muted)', borderRadius: 'var(--radius-md)' }}>
                          {q.company || 'General'}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 capitalize"
                          style={{ background: `${diffColor}15`, color: diffColor, borderRadius: 'var(--radius-full)' }}>
                          {q.difficulty}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button className="p-1 text-slate-400">
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>
                </div>

                {/* Expanded Answer Review View */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mt-4 pt-4 space-y-3"
                      style={{ borderTop: '1px solid var(--color-border)' }}
                      onClick={e => e.stopPropagation()}
                    >
                      <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--color-text-muted)' }}>Options:</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {q.options.map((opt, oi) => {
                          const isCorrect = oi === q.correct_answer;
                          return (
                            <div key={oi} className="flex items-center gap-2.5 p-2.5 rounded-lg text-xs font-medium border"
                              style={{
                                background: isCorrect ? 'rgba(34,197,94,0.08)' : 'var(--color-surface-secondary)',
                                borderColor: isCorrect ? 'var(--color-success)' : 'var(--color-border)',
                                color: isCorrect ? 'var(--color-success)' : 'var(--color-text-primary)'
                              }}>
                              <span className="w-5 h-5 flex items-center justify-center font-bold text-[10px] rounded-full"
                                style={{ background: isCorrect ? 'var(--color-success)' : 'var(--color-border)', color: 'white' }}>
                                {String.fromCharCode(65 + oi)}
                              </span>
                              <span className="flex-1">{opt}</span>
                              {isCorrect && <Check size={14} className="text-emerald-500" />}
                            </div>
                          );
                        })}
                      </div>

                      {q.explanation && (
                        <div className="p-3 text-xs leading-relaxed rounded-lg" style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-text-secondary)', border: '1px solid rgba(109,93,252,0.15)' }}>
                          <strong style={{ color: 'var(--color-primary)' }}>Explanation:</strong> {q.explanation}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
