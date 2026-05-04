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
      className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-black uppercase tracking-widest flex items-center gap-2 text-black">
          <Clock size={18} strokeWidth={3} className="text-black" /> Study Time
        </h3>
        <div className="bg-black text-white px-2 py-1 text-[10px] font-black uppercase tracking-widest shadow-[2px_2px_0px_var(--primary)]">
          {totalMinutes}M TOTAL
        </div>
      </div>

      {loading ? (
        <div className="h-[140px] bg-black/5 border-2 border-black animate-pulse" />
      ) : chartData.every(d => d.minutes === 0) ? (
        <div className="h-[140px] flex items-center justify-center text-black/30 text-[10px] font-black uppercase tracking-widest border-2 border-dashed border-black bg-black/5">Take a quiz to see your study time!</div>
      ) : (
        <div className="h-[140px] border-2 border-black bg-black/5 p-4 relative overflow-hidden">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#000', fontSize: 10, fontWeight: 900 }} />
              <YAxis hide />
              <Tooltip 
                contentStyle={{ 
                  background: '#fff', 
                  border: '2px solid #000', 
                  borderRadius: 0, 
                  fontSize: 10, 
                  fontWeight: 900,
                  boxShadow: '4px 4px 0px #000'
                }}
                labelStyle={{ color: '#000', marginBottom: 4 }}
                itemStyle={{ color: '#000', padding: 0 }}
                formatter={(v: unknown) => [`${v as number} MIN`, 'STUDY']} 
              />
              <Area 
                type="stepAfter" 
                dataKey="minutes" 
                stroke="#000" 
                strokeWidth={3} 
                fill="var(--primary)" 
                fillOpacity={1}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </motion.div>
  );
}
