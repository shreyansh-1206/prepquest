'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Loader2, Clock, Star, Coins, Zap, ChevronRight, PlayCircle } from 'lucide-react';

const difficultyConfig: Record<string, { color: string; bg: string }> = {
  easy:   { color: '#16A34A', bg: 'rgba(34,197,94,0.08)' },
  medium: { color: '#B45309', bg: 'rgba(245,158,11,0.08)' },
  hard:   { color: 'var(--color-danger)', bg: 'rgba(239,68,68,0.08)' },
};

export default function QuizSectionPage() {
  const { company, section } = useParams();
  const decodedSection = decodeURIComponent(section as string);
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [quizzes, setQuizzes] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('quizzes').select('*')
        .eq('company', company as string).eq('category', decodedSection)
        .eq('status', 'active').order('created_at', { ascending: false });
      if (data) setQuizzes(data);
      setLoading(false);
    }
    load();
  }, [company, decodedSection]);

  const companyName = typeof company === 'string' ? company : 'Company';

  return (
    <div className="max-w-5xl mx-auto">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <button onClick={() => router.push(`/quiz/${company}`)} className="flex items-center gap-2 text-sm font-medium mb-4 transition-colors duration-150" style={{ color: 'var(--color-text-muted)' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--color-text-primary)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-muted)'}
        >
          <ArrowLeft size={15} /> Back to {companyName}
        </button>
        <h1 className="text-2xl font-bold capitalize mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
          {companyName} — {decodedSection}
        </h1>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          {quizzes.length > 0 ? `${quizzes.length} mock test${quizzes.length !== 1 ? 's' : ''} available` : 'Choose a mock test below'}
        </p>
      </motion.div>

      {loading ? (
        <div className="flex justify-center p-16">
          <Loader2 className="animate-spin" size={28} style={{ color: 'var(--color-primary)' }} />
        </div>
      ) : quizzes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {quizzes.map((quiz, i) => {
            const diff = difficultyConfig[quiz.difficulty] ?? difficultyConfig.medium;
            return (
              <motion.div key={quiz.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <Link href={`/quiz/play/${quiz.id}`}>
                  <div className="group p-6 h-full transition-all duration-200"
                    style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}
                    onMouseEnter={e => { e.currentTarget.style.boxShadow = 'var(--shadow-3)'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = 'var(--color-primary)'; }}
                    onMouseLeave={e => { e.currentTarget.style.boxShadow = 'var(--shadow-2)'; e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'var(--color-border)'; }}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <span className="text-xs font-semibold px-2.5 py-1 capitalize" style={{ background: diff.bg, color: diff.color, borderRadius: 'var(--radius-full)', border: `1px solid ${diff.color}25` }}>
                        {quiz.difficulty}
                      </span>
                      <ChevronRight size={16} style={{ color: 'var(--color-text-muted)' }} className="transition-transform duration-150 group-hover:translate-x-1" />
                    </div>
                    <h3 className="text-base font-semibold mb-2 line-clamp-2" style={{ color: 'var(--color-text-primary)' }}>{quiz.title}</h3>
                    <div className="flex items-center gap-3 mb-5 text-xs" style={{ color: 'var(--color-text-muted)' }}>
                      <span className="flex items-center gap-1"><Clock size={12} /> {quiz.duration} mins</span>
                      <span>·</span>
                      <span className="flex items-center gap-1"><Zap size={12} /> {quiz.passing_score}% to pass</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5 px-2.5 py-1" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-full)', border: '1px solid rgba(109,93,252,0.15)' }}>
                        <Star size={11} style={{ color: 'var(--color-primary)' }} />
                        <span className="text-xs font-medium" style={{ color: 'var(--color-primary)' }}>+{quiz.xp_reward} XP</span>
                      </div>
                      <div className="flex items-center gap-1.5 px-2.5 py-1" style={{ background: 'rgba(245,158,11,0.08)', borderRadius: 'var(--radius-full)', border: '1px solid rgba(245,158,11,0.15)' }}>
                        <Coins size={11} style={{ color: '#B45309' }} />
                        <span className="text-xs font-medium" style={{ color: '#B45309' }}>+{quiz.coin_reward}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-16" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px dashed var(--color-border)' }}>
          <PlayCircle size={32} className="mx-auto mb-4" style={{ color: 'var(--color-text-muted)' }} />
          <p className="font-semibold mb-1" style={{ color: 'var(--color-text-secondary)' }}>No mock tests available yet</p>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Ask your admin to create tests for this section.</p>
        </div>
      )}
    </div>
  );
}
