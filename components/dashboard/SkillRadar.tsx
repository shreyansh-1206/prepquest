'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { Crosshair } from 'lucide-react';

const CATEGORIES = ['aptitude', 'coding', 'reasoning', 'verbal', 'technical'];

export default function SkillRadar() {
  const [data, setData] = useState(CATEGORIES.map(c => ({ subject: c, score: 0 })));
  const [loading, setLoading] = useState(true);
  const { user } = useUser();
  const supabase = createClient();

  useEffect(() => {
    async function fetchData() {
      if (!user) return;

      const { data: attempts } = await supabase
        .from('quiz_attempts')
        .select('answers')
        .eq('student_id', user.id)
        .limit(100);

      if (!attempts || attempts.length === 0) { setLoading(false); return; }

      type AnswerRecord = { question_id: string; is_correct: boolean };
      const allAnswers: AnswerRecord[] = attempts.flatMap(a => Array.isArray(a.answers) ? a.answers : []);
      const qIds = [...new Set(allAnswers.map(a => a.question_id).filter(Boolean))];

      if (qIds.length === 0) { setLoading(false); return; }

      const { data: questions } = await supabase
        .from('questions')
        .select('id, category')
        .in('id', qIds);

      const qCatMap: Record<string, string> = {};
      (questions ?? []).forEach(q => { qCatMap[q.id] = q.category; });

      const catStats: Record<string, { correct: number; total: number }> = {};
      CATEGORIES.forEach(c => { catStats[c] = { correct: 0, total: 0 }; });

      allAnswers.forEach(ans => {
        const cat = qCatMap[ans.question_id];
        if (cat && catStats[cat]) {
          catStats[cat].total++;
          if (ans.is_correct) catStats[cat].correct++;
        }
      });

      setData(CATEGORIES.map(c => ({
        subject: c.charAt(0).toUpperCase() + c.slice(1),
        score: catStats[c].total > 0 ? Math.round((catStats[c].correct / catStats[c].total) * 100) : 0,
      })));
      setLoading(false);
    }
    fetchData();
  }, [user, supabase]);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-5">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Crosshair size={16} className="text-purple-400" /> Skill Radar
        </h3>
        <span className="text-[10px] text-slate-500">Based on attempts</span>
      </div>
      {loading ? (
        <div className="h-40 bg-white/5 rounded-xl animate-pulse" />
      ) : (
        <div className="h-44">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={data}>
              <PolarGrid stroke="rgba(255,255,255,0.05)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 10 }} />
              <Radar name="Score" dataKey="score" stroke="#a855f7" fill="#a855f7" fillOpacity={0.2} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  );
}
