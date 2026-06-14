'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Target, TrendingDown } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';

type TopicStat = { category: string; incorrect: number; total: number; accuracy: number };

export default function WeakTopics() {
  const [topics, setTopics] = useState<TopicStat[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useUser();
  const supabase = createClient();

  useEffect(() => {
    async function fetchData() {
      if (!user) return;

      const { data, error } = await supabase
        .from('quiz_attempts')
        .select('answers, quiz_id')
        .eq('student_id', user.id)
        .limit(50);

      if (error || !data) { setLoading(false); return; }

      type AnswerRecord = { question_id: string; is_correct: boolean };
      const categoryMap: Record<string, { correct: number; total: number }> = {};
      const allAnswers: AnswerRecord[] = data.flatMap(a => Array.isArray(a.answers) ? a.answers : []);
      const questionIds = allAnswers.map(a => a.question_id).filter(Boolean);

      if (questionIds.length === 0) { setLoading(false); return; }

      const { data: questions } = await supabase
        .from('questions')
        .select('id, category')
        .in('id', [...new Set(questionIds)]);

      const qCatMap: Record<string, string> = {};
      (questions ?? []).forEach(q => { qCatMap[q.id] = q.category; });

      allAnswers.forEach(ans => {
        const cat = qCatMap[ans.question_id] ?? 'general';
        if (!categoryMap[cat]) categoryMap[cat] = { correct: 0, total: 0 };
        categoryMap[cat].total++;
        if (ans.is_correct) categoryMap[cat].correct++;
      });

      const sorted = Object.entries(categoryMap)
        .map(([category, { correct, total }]) => ({
          category,
          incorrect: total - correct,
          total,
          accuracy: Math.round((correct / total) * 100),
        }))
        .filter(t => t.total >= 2)
        .sort((a, b) => a.accuracy - b.accuracy)
        .slice(0, 5);

      setTopics(sorted);
      setLoading(false);
    }
    fetchData();
  }, [user]);

  const getBarColor = (acc: number) =>
    acc < 50 ? 'var(--color-danger)' : acc < 70 ? '#F59E0B' : 'var(--color-success)';

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      style={{
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-2)',
        padding: '24px',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 flex items-center justify-center" style={{ background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-sm)' }}>
            <TrendingDown size={16} style={{ color: 'var(--color-danger)' }} />
          </div>
          <div>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Weak Topics</h3>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Focus here to improve</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="skeleton h-12 rounded-xl" />
          ))}
        </div>
      ) : topics.length === 0 ? (
        <div className="text-center py-10">
          <Target size={28} className="mx-auto mb-3" style={{ color: 'var(--color-text-muted)' }} />
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Take more quizzes to see your weak areas!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {topics.map((topic, i) => (
            <motion.div
              key={topic.category}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium capitalize" style={{ color: 'var(--color-text-primary)' }}>{topic.category}</span>
                <span
                  className="text-xs font-semibold px-2 py-0.5"
                  style={{
                    background: topic.accuracy < 50 ? 'rgba(239,68,68,0.08)' : topic.accuracy < 70 ? 'rgba(245,158,11,0.08)' : 'rgba(34,197,94,0.08)',
                    color: getBarColor(topic.accuracy),
                    borderRadius: 'var(--radius-full)',
                  }}
                >
                  {topic.accuracy}%
                </span>
              </div>
              <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-secondary)' }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: getBarColor(topic.accuracy) }}
                  initial={{ width: 0 }}
                  animate={{ width: `${topic.accuracy}%` }}
                  transition={{ delay: 0.3 + i * 0.05, duration: 0.6 }}
                />
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>{topic.incorrect} wrong / {topic.total} questions</p>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
