'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, TrendingUp } from 'lucide-react';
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
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
      className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold flex items-center gap-2">
          <Clock size={16} className="text-cyan-400" /> Study Time (Last 7 Days)
        </h3>
        <span className="text-xs font-bold text-cyan-400">{totalMinutes}m total</span>
      </div>

      {loading ? (
        <div className="h-28 bg-white/5 rounded-xl animate-pulse" />
      ) : chartData.every(d => d.minutes === 0) ? (
        <div className="h-28 flex items-center justify-center text-slate-500 text-xs">Take a quiz to see your study time!</div>
      ) : (
        <div className="h-28">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="studyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
              <YAxis hide />
              <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, fontSize: 11 }}
                formatter={(v: unknown) => [`${v as number} min`, 'Study']} />
              <Area type="monotone" dataKey="minutes" stroke="#06b6d4" strokeWidth={2} fill="url(#studyGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  );
}
