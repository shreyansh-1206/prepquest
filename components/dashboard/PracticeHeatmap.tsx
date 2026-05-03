'use client';

import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { generateHeatmapData } from '@/lib/mock-data/dashboard';

export default function PracticeHeatmap() {
  const [mounted, setMounted] = React.useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  React.useEffect(() => setMounted(true), []);

  const data = useMemo(() => generateHeatmapData(), []);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const totalPracticed = data.filter(d => d.count > 0).length;

  // Group by week
  const weeks = useMemo(() => {
    const w: { date: string; count: number }[][] = [];
    let currentWeek: { date: string; count: number }[] = [];
    const startDayOfWeek = new Date(data[0]?.date).getDay();

    // Pad the first week
    for (let i = 0; i < startDayOfWeek; i++) {
      currentWeek.push({ date: '', count: -1 });
    }

    data.forEach(d => {
      currentWeek.push(d);
      if (currentWeek.length === 7) {
        w.push(currentWeek);
        currentWeek = [];
      }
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

  if (!mounted) return <div className="h-40 glass-card animate-pulse" />;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.55, duration: 0.5 }}
      className="col-span-full glass-card p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold">Practice Activity</h3>
          <p className="text-[10px] text-slate-500">{totalPracticed} active days in the past year</p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[9px] text-slate-600">Less</span>
          {[0, 1, 2, 3, 4].map(level => (
            <div key={level} className={`w-2.5 h-2.5 rounded-sm heatmap-${level}`} />
          ))}
          <span className="text-[9px] text-slate-600">More</span>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex gap-[3px] min-w-fit">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[3px]">
              {week.map((day, di) => (
                <motion.div
                  key={`${wi}-${di}`}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + (wi * 7 + di) * 0.001, duration: 0.2 }}
                  className={`w-[11px] h-[11px] rounded-[2px] ${
                    day.count === -1 ? 'opacity-0' : `heatmap-${getLevel(day.count)}`
                  }`}
                  title={day.date ? `${day.date}: ${day.count} sessions` : ''}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
