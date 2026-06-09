'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, BookOpen, FileText, ChevronRight, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/cn';

const categories = ['All', 'Reading Comprehension', 'Sentence Correction', 'Vocabulary', 'Grammar'];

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
      // In Quiz mode, we look for companies that have active Quizzes
      const { data } = await supabase.from('quizzes').select('company, category').eq('status', 'active');
      
      if (data) {
        const groups: Record<string, CompanyGroup> = {};
        data.forEach(q => {
          const comp = q.company || 'General';
          if (!groups[comp]) {
            groups[comp] = { name: comp, count: 0, categories: [] };
          }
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
  }, [supabase]);

  const filtered = companies.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) &&
    (activeCategory === 'All' || c.categories.includes(activeCategory.toLowerCase()))
  );

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
        <h1 className="text-3xl font-display font-bold mb-1 text-black">Quiz Arena</h1>
        <p className="text-sm font-bold font-mono text-black/60">Take timed mock tests for specific companies</p>
      </motion.div>

      {/* Search + Filter */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="flex-1 flex items-center gap-2 bg-white border-2 border-black shadow-[4px_4px_0px_#111111] rounded-none px-4 py-3 focus-within:shadow-[6px_6px_0px_#111111] transition-all">
          <Search size={18} strokeWidth={3} className="text-black" />
          <input type="text" placeholder="Search companies..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent text-sm font-bold text-black placeholder:text-black/40 outline-none w-full" />
        </div>
      </motion.div>

      {/* Category Tabs */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {categories.map(cat => (
          <button key={cat} onClick={() => setActiveCategory(cat)}
            className={cn('px-4 py-2 rounded-none border-2 text-xs font-bold whitespace-nowrap transition-all',
              activeCategory === cat ? 'bg-black text-[#d1ff4d] border-black shadow-[2px_2px_0px_#111111]' : 'bg-white border-transparent text-black/60 hover:text-black hover:border-black'
            )}>
            {cat}
          </button>
        ))}
      </motion.div>

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="animate-spin text-black" size={32} /></div>
      ) : filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((company, i) => (
            <motion.div key={company.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 + i * 0.05 }} whileHover={{ y: -4 }}>
              <Link href={`/quiz/${company.name.toLowerCase()}`} className="block bg-white border-2 border-black p-6 h-full group shadow-[4px_4px_0px_#111111] hover:shadow-[6px_6px_0px_#111111] transition-all text-black">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-none flex items-center justify-center text-3xl font-display bg-black text-[#d1ff4d] border-2 border-black shadow-[2px_2px_0px_#ffffff]">
                    {company.name[0]?.toUpperCase() || 'C'}
                  </div>
                  <ChevronRight size={20} strokeWidth={3} className="text-black/40 group-hover:text-black group-hover:translate-x-1 transition-all" />
                </div>
                <h3 className="font-bold text-lg font-display mb-1 capitalize">{company.name}</h3>
                <p className="text-xs font-mono font-bold text-black/60 mb-6 line-clamp-2">Take {company.count} official mock tests for {company.name}.</p>
                <div className="flex items-center gap-3 text-[10px] font-bold text-black">
                  <div className="flex items-center gap-1 bg-[#ffda4d] px-2 py-1 border border-black shadow-[1px_1px_0px_#111111]"><FileText size={11} strokeWidth={3} /><span>{company.count} tests</span></div>
                  <div className="flex items-center gap-1 bg-[#b68cf2] px-2 py-1 border border-black shadow-[1px_1px_0px_#111111]"><BookOpen size={11} strokeWidth={3} /><span>{company.categories.length} categories</span></div>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-4">
                  {company.categories.map(cat => (
                    <span key={cat} className="text-[9px] font-bold px-2 py-0.5 rounded-none bg-black/5 border border-black/20 text-black capitalize">{cat}</span>
                  ))}
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white border-4 border-dashed border-black/20 rounded-none">
          <p className="font-bold text-black/60 mb-2 font-mono">No active mock tests found.</p>
          <p className="text-xs font-bold text-black/40 font-mono">Admins can create tests via the Test Builder.</p>
        </div>
      )}
    </div>
  );
}
