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
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} 
      className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]">
      <div className="flex items-center justify-between mb-4 border-b-4 border-black pb-3">
        <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-black">
          <Crosshair size={20} strokeWidth={3} className="text-black" /> Skill Radar
        </h3>
        <span className="text-[10px] font-black font-mono text-black/40 uppercase tracking-widest">Perf Matrix</span>
      </div>
      {loading ? (
        <div className="h-44 bg-black/5 border-2 border-black animate-pulse" />
      ) : (
        <div className="h-52 bg-black/5 border-2 border-black p-4 relative">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={data}>
              <PolarGrid stroke="#000" strokeWidth={1} strokeOpacity={0.2} />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#000', fontSize: 10, fontWeight: 900 }} />
              <Radar 
                name="Score" 
                dataKey="score" 
                stroke="#000" 
                fill="var(--primary)" 
                fillOpacity={1} 
                strokeWidth={3} 
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  );
}
