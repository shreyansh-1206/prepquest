'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Loader2, Brain, BookOpen, Edit3, Sparkles, ChevronRight } from 'lucide-react';

const sectionConfig: Record<string, { icon: React.ReactNode; color: string; description: string }> = {
  'reading comprehension': {
    icon: <BookOpen size={22} />,
    color: '#6D5DFC',
    description: 'Analyze passages and answer comprehension questions',
  },
  'sentence correction': {
    icon: <Edit3 size={22} />,
    color: '#3B82F6',
    description: 'Identify and correct grammatical errors in sentences',
  },
  'vocabulary': {
    icon: <Sparkles size={22} />,
    color: '#22C55E',
    description: 'Expand your word power and contextual usage',
  },
  'grammar': {
    icon: <Brain size={22} />,
    color: '#F59E0B',
    description: 'Master the rules of English grammar',
  },
};

export default function PracticeCompanyPage() {
  const { company } = useParams();
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [sections, setSections] = useState<{name: string, count: number}[]>([]);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('questions')
        .select('category')
        .eq('company', company as string)
        .eq('status', 'active');

      if (data) {
        const counts: Record<string, number> = {};
        data.forEach(q => { counts[q.category] = (counts[q.category] || 0) + 1; });

        const mainSections = ['reading comprehension', 'sentence correction', 'vocabulary', 'grammar'];
        setSections(mainSections.map(s => ({ name: s, count: counts[s] || 0 })));
      }
      setLoading(false);
    }
    load();
  }, [company]);

  const companyName = typeof company === 'string' ? company : 'Company';

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <button
          onClick={() => router.push('/practice')}
          className="flex items-center gap-2 text-sm font-medium mb-4 transition-colors duration-150"
          style={{ color: 'var(--color-text-muted)' }}
          onMouseEnter={e => e.currentTarget.style.color = 'var(--color-text-primary)'}
          onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-muted)'}
        >
          <ArrowLeft size={15} /> Back to Practice
        </button>
        <h1
          className="text-2xl font-bold capitalize mb-1"
          style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}
        >
          {companyName} Practice
        </h1>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>
          Choose a section to begin your practice session
        </p>
      </motion.div>

      {loading ? (
        <div className="flex justify-center p-16">
          <Loader2 className="animate-spin" size={28} style={{ color: 'var(--color-primary)' }} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {sections.map((section, i) => {
            const config = sectionConfig[section.name];
            const isAvailable = section.count > 0;
            return (
              <motion.div
                key={section.name}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.4 }}
              >
                <Link
                  href={isAvailable ? `/practice/${company}/${encodeURIComponent(section.name)}` : '#'}
                  onClick={e => !isAvailable && e.preventDefault()}
                >
                  <div
                    className="group h-full p-6 transition-all duration-200"
                    style={{
                      background: 'var(--color-surface)',
                      borderRadius: 'var(--radius-xl)',
                      border: '1px solid var(--color-border)',
                      boxShadow: 'var(--shadow-2)',
                      opacity: isAvailable ? 1 : 0.55,
                      cursor: isAvailable ? 'pointer' : 'not-allowed',
                    }}
                    onMouseEnter={e => {
                      if (!isAvailable) return;
                      e.currentTarget.style.boxShadow = 'var(--shadow-3)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.borderColor = config?.color ?? 'var(--color-primary)';
                    }}
                    onMouseLeave={e => {
                      if (!isAvailable) return;
                      e.currentTarget.style.boxShadow = 'var(--shadow-2)';
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.borderColor = 'var(--color-border)';
                    }}
                  >
                    {/* Icon */}
                    <div
                      className="w-12 h-12 flex items-center justify-center mb-5"
                      style={{
                        background: config ? `${config.color}12` : 'var(--color-surface-secondary)',
                        color: config?.color ?? 'var(--color-text-secondary)',
                        borderRadius: 'var(--radius-md)',
                        border: config ? `1px solid ${config.color}25` : 'var(--color-border)',
                      }}
                    >
                      {config?.icon}
                    </div>

                    <h3 className="text-sm font-semibold capitalize mb-1.5" style={{ color: 'var(--color-text-primary)' }}>
                      {section.name}
                    </h3>
                    <p className="text-xs mb-5 leading-relaxed" style={{ color: 'var(--color-text-muted)' }}>
                      {config?.description}
                    </p>

                    <div className="flex items-center justify-between">
                      <span
                        className="text-xs font-semibold px-2.5 py-1"
                        style={{
                          background: isAvailable ? (config ? `${config.color}10` : 'var(--color-surface-secondary)') : 'var(--color-surface-secondary)',
                          color: isAvailable ? (config?.color ?? 'var(--color-text-secondary)') : 'var(--color-text-muted)',
                          borderRadius: 'var(--radius-full)',
                          border: isAvailable ? `1px solid ${config?.color ?? 'transparent'}20` : 'var(--color-border)',
                        }}
                      >
                        {section.count} Questions
                      </span>
                      {isAvailable && (
                        <ChevronRight
                          size={15}
                          style={{ color: 'var(--color-text-muted)' }}
                          className="transition-transform duration-150 group-hover:translate-x-1"
                        />
                      )}
                    </div>

                    {!isAvailable && (
                      <p className="text-xs mt-3" style={{ color: 'var(--color-text-muted)' }}>Content not yet available</p>
                    )}
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
