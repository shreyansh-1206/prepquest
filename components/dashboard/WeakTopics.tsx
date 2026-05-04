'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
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

      // Gather all question ids from answers
      type AnswerRecord = { question_id: string; is_correct: boolean };
      const categoryMap: Record<string, { correct: number; total: number }> = {};

      const allAnswers: AnswerRecord[] = data.flatMap(a => Array.isArray(a.answers) ? a.answers : []);
      const questionIds = allAnswers.map(a => a.question_id).filter(Boolean);

      if (questionIds.length === 0) { setLoading(false); return; }

      // Fetch categories for those questions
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
        .sort((a, b) => a.accuracy - b.accuracy) // worst first
        .slice(0, 5);

      setTopics(sorted);
      setLoading(false);
    }
    fetchData();
  }, [user, supabase]);

  const getColor = (acc: number) =>
    acc < 50 ? 'bg-[#ff6b6b]' : acc < 70 ? 'bg-[#ffda4d]' : 'bg-[#d1ff4d]';

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
      className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-black">
          <AlertTriangle size={18} strokeWidth={3} className="text-black" /> Weak Topics
        </h3>
        <span className="text-[10px] font-black font-mono text-black/40 uppercase tracking-widest">Target Improvement</span>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => <div key={i} className="h-10 bg-black/5 border-2 border-black animate-pulse" />)}
        </div>
      ) : topics.length === 0 ? (
        <div className="text-center py-8 border-2 border-dashed border-black bg-black/5">
          <p className="text-black/30 text-[10px] font-black uppercase tracking-widest">Take more quizzes to see weak topics!</p>
        </div>
      ) : (
        <div className="space-y-5">
          {topics.map((topic, i) => (
            <motion.div key={topic.category} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black uppercase tracking-tight text-black">{topic.category}</span>
                <span className="text-[10px] font-black font-mono text-black/50 uppercase">{topic.accuracy}% ACCURACY</span>
              </div>
              <div className="h-4 bg-black/10 border-2 border-black relative overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${topic.accuracy}%` }}
                  transition={{ delay: 0.3 + i * 0.05, duration: 0.6 }}
                  className={`h-full border-r-2 border-black ${getColor(topic.accuracy)}`}
                />
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}
