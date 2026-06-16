'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function StudyTimeChart() {
  const [chartData, setChartData] = useState<{ day: string; minutes: number }[]>([]);
  const [totalMinutes, setTotalMinutes] = useState(0);
  const [loading, setLoading] = useState(true);
  const { user } = useUser();
  const supabase = createClient();

  useEffect(() => {
    async function fetchData() {
      if (!user) return;

      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      const { data, error } = await supabase
        .from('quiz_attempts')
        .select('time_taken, completed_at')
        .eq('student_id', user.id)
        .gte('completed_at', sevenDaysAgo.toISOString());

      if (error || !data) { setLoading(false); return; }

      // Build a map of day -> total seconds
      const dayMap: Record<string, number> = {};
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        dayMap[d.toISOString().split('T')[0]] = 0;
      }

      let total = 0;
      data.forEach(attempt => {
        const dateKey = new Date(attempt.completed_at).toISOString().split('T')[0];
        if (dayMap[dateKey] !== undefined) {
          dayMap[dateKey] += attempt.time_taken;
          total += attempt.time_taken;
        }
      });

      setTotalMinutes(Math.round(total / 60));
      setChartData(
        Object.entries(dayMap).map(([date, secs]) => ({
          day: DAYS[new Date(date).getDay()],
          minutes: Math.round(secs / 60),
        }))
      );
      setLoading(false);
    }
    fetchData();
  }, [user, supabase]);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      transition={{ delay: 0.15 }}
      className="clay-card p-6"
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold flex items-center gap-2 text-[var(--color-text-primary)]">
          <Clock size={18} className="text-[var(--color-primary)]" /> Study Time
        </h3>
        <div className="bg-[var(--color-primary-subtle)] border border-[var(--color-primary-muted)] px-2.5 py-1 rounded-full text-xs font-bold text-[var(--color-primary)] shadow-sm">
          {totalMinutes}m total
        </div>
      </div>

      {loading ? (
        <div className="h-[140px] bg-[var(--color-surface-secondary)] border border-[var(--color-border)] rounded-2xl animate-pulse" />
      ) : chartData.every(d => d.minutes === 0) ? (
        <div className="h-[140px] flex items-center justify-center text-xs border border-dashed border-[var(--color-border)] rounded-2xl bg-[var(--color-surface-secondary)] text-[var(--color-text-muted)] font-medium">Take a quiz to see your study time!</div>
      ) : (
        <div className="h-[140px] border border-[var(--color-border)] bg-[var(--color-surface-secondary)] p-4 rounded-2xl relative overflow-hidden">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="studyGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--color-primary)" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="var(--color-primary)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: 'var(--color-text-secondary)', fontSize: 10, fontWeight: 600 }} />
              <YAxis hide />
              <Tooltip 
                contentStyle={{ 
                  background: 'var(--color-surface)', 
                  border: '1px solid var(--color-border)', 
                  borderRadius: 'var(--radius-md)', 
                  fontSize: 10, 
                  fontWeight: 600,
                  boxShadow: 'var(--shadow-2)'
                }}
                labelStyle={{ color: 'var(--color-text-primary)', marginBottom: 2 }}
                itemStyle={{ color: 'var(--color-primary)', padding: 0 }}
                formatter={(v: unknown) => [`${v as number} min`, 'Study']} 
              />
              <Area 
                type="monotone" 
                dataKey="minutes" 
                stroke="var(--color-primary)" 
                strokeWidth={2} 
                fill="url(#studyGradient)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  );
}
