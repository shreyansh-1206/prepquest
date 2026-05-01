'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, Filter, BookOpen, FileText, ChevronRight } from 'lucide-react';
import { companies } from '@/lib/mock-data/companies';
import { cn } from '@/lib/cn';

const categories = ['All', 'Aptitude', 'Coding', 'Reasoning', 'Verbal', 'Technical'];

export default function PracticePage() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = companies.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) &&
    (activeCategory === 'All' || c.categories.includes(activeCategory.toLowerCase()))
  );

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl font-bold mb-1">Practice</h1>
        <p className="text-sm text-slate-400">Browse and practice company-specific papers</p>
      </motion.div>

      {/* Search + Filter */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="flex flex-col sm:flex-row gap-3 mb-6"
      >
        <div className="flex-1 flex items-center gap-2 bg-white/5 border border-purple-500/10 rounded-xl px-4 py-2.5 focus-within:border-purple-500/30 transition-colors">
          <Search size={16} className="text-slate-500" />
          <input
            type="text"
            placeholder="Search companies..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent text-sm text-slate-200 placeholder:text-slate-600 outline-none w-full"
          />
        </div>
      </motion.div>

      {/* Category Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex gap-2 mb-6 overflow-x-auto pb-2"
      >
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={cn(
              'px-4 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all',
              activeCategory === cat
                ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                : 'bg-white/5 text-slate-400 border border-transparent hover:bg-white/10'
            )}
          >
            {cat}
          </button>
        ))}
      </motion.div>

      {/* Company Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((company, i) => (
          <motion.div
            key={company.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.05 }}
            whileHover={{ y: -4 }}
          >
            <Link href={`/practice/${company.id}`} className="block glass-card p-6 h-full group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                  style={{ background: `${company.color}15` }}
                >
                  {company.logo}
                </div>
                <ChevronRight size={16} className="text-slate-600 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="font-semibold mb-1">{company.name}</h3>
              <p className="text-xs text-slate-400 mb-4 line-clamp-2">{company.description}</p>
              <div className="flex items-center gap-3 text-[10px] text-slate-500">
                <div className="flex items-center gap-1">
                  <FileText size={11} />
                  <span>{company.papers.length} papers</span>
                </div>
                <div className="flex items-center gap-1">
                  <BookOpen size={11} />
                  <span>{company.categories.length} categories</span>
                </div>
              </div>
              {/* Category Tags */}
              <div className="flex flex-wrap gap-1.5 mt-3">
                {company.categories.map(cat => (
                  <span key={cat} className="text-[9px] px-2 py-0.5 rounded-full bg-white/5 text-slate-400 capitalize">
                    {cat}
                  </span>
                ))}
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
