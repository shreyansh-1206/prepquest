'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';

export default function PracticeHeatmap() {
  const { user } = useUser();
  const supabase = createClient();
  const [activityMap, setActivityMap] = useState<Record<string, number>>({});
  const [totalActiveDays, setTotalActiveDays] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    async function loadData() {
      if (!user) return;
      const yearAgo = new Date();
      yearAgo.setFullYear(yearAgo.getFullYear() - 1);

      const { data } = await supabase
        .from('quiz_attempts')
        .select('completed_at')
        .eq('student_id', user.id)
        .gte('completed_at', yearAgo.toISOString());

      if (!data) return;

      const map: Record<string, number> = {};
      data.forEach(a => {
        const key = new Date(a.completed_at).toISOString().split('T')[0];
        map[key] = (map[key] || 0) + 1;
      });
      setActivityMap(map);
      setTotalActiveDays(Object.keys(map).length);
    }
    loadData();
  }, [user, supabase]);

  // Build 365-day data array starting from today - 364 days
  const data = useMemo(() => {
    const days: { date: string; count: number }[] = [];
    for (let i = 364; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      days.push({ date: key, count: activityMap[key] || 0 });
    }
    return days;
  }, [activityMap]);

  // Group into weeks
  const weeks = useMemo(() => {
    const w: { date: string; count: number }[][] = [];
    let currentWeek: { date: string; count: number }[] = [];
    const startDayOfWeek = new Date(data[0]?.date).getDay();
    for (let i = 0; i < startDayOfWeek; i++) {
      currentWeek.push({ date: '', count: -1 });
    }
    data.forEach(d => {
      currentWeek.push(d);
      if (currentWeek.length === 7) { w.push(currentWeek); currentWeek = []; }
    });
    if (currentWeek.length > 0) w.push(currentWeek);
    return w;
  }, [data]);

  const getLevel = (count: number) => {
    if (count <= 0) return 0;
    if (count === 1) return 1;
    if (count === 2) return 2;
    if (count === 3) return 3;
    return 4;
  };

  const heatmapColors = [
    'bg-black/5 border-black/10',
    'bg-[#d1ff4d] border-black/20',
    'bg-[#a3ff1a] border-black/30',
    'bg-[#7acc00] border-black/50',
    'bg-[#528a00] border-black'
  ];

  if (!mounted) return <div className="h-44 bg-white border-4 border-black animate-pulse col-span-full" />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.55, duration: 0.5 }}
      className="col-span-full bg-white border-4 border-black p-6 shadow-[10px_10px_0px_#111111]"
    >
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
        <div>
          <h3 className="text-sm font-black uppercase tracking-widest text-black">Practice Activity</h3>
          <p className="text-[10px] font-black font-mono text-black/40 uppercase tracking-widest">{totalActiveDays} ACTIVE DAYS LOGGED IN THE PAST YEAR</p>
        </div>
        <div className="flex items-center gap-2 bg-black text-white px-3 py-1.5 shadow-[3px_3px_0px_var(--primary)]">
          <span className="text-[9px] font-black uppercase tracking-widest font-mono">LESS</span>
          {[0, 1, 2, 3, 4].map(level => (
            <div key={level} className={`w-3 h-3 border border-white/20 ${heatmapColors[level]}`} />
          ))}
          <span className="text-[9px] font-black uppercase tracking-widest font-mono">MORE</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-4 custom-scrollbar-brutalist">
        <div className="flex gap-1 min-w-fit border-2 border-black p-4 bg-black/5">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-1">
              {week.map((day, di) => (
                <motion.div
                  key={`${wi}-${di}`}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + (wi * 7 + di) * 0.0005, duration: 0.1 }}
                  className={`w-[12px] h-[12px] border transition-all hover:scale-125 hover:z-10 cursor-pointer ${
                    day.count === -1 ? 'opacity-0 border-transparent' : `${heatmapColors[getLevel(day.count)]}`
                  }`}
                  title={day.date ? `${day.date}: ${day.count} quiz${day.count !== 1 ? 'zes' : ''}` : ''}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
