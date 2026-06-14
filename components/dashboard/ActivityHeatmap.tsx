'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { Activity } from 'lucide-react';

export default function ActivityHeatmap() {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [weeks, setWeeks] = useState<{count: number, actualCount: number, date: string}[]>([]);
  const [totalContributions, setTotalContributions] = useState(0);
  const { user } = useUser();
  const supabase = createClient();

  useEffect(() => {
    async function loadData() {
      if (!user) return;

      const startOfYear = new Date(selectedYear, 0, 1).toISOString();
      const endOfYear = new Date(selectedYear, 11, 31, 23, 59, 59).toISOString();

      const { data, error } = await supabase
        .from('quiz_attempts')
        .select('completed_at')
        .eq('student_id', user.id)
        .gte('completed_at', startOfYear)
        .lte('completed_at', endOfYear);

      if (error || !data) return;

      const activityMap = new Map<string, number>();
      data.forEach(attempt => {
        const dateString = new Date(attempt.completed_at).toISOString().split('T')[0];
        activityMap.set(dateString, (activityMap.get(dateString) || 0) + 1);
      });

      setTotalContributions(data.length);

      const generatedWeeks = Array.from({ length: 52 }).map((_, w) =>
        Array.from({ length: 7 }).map((_, d) => {
          const date = new Date(selectedYear, 0, 1 + (w * 7) + d);
          const dateString = date.toISOString().split('T')[0];
          const count = activityMap.get(dateString) || 0;
          return { count: Math.min(count, 4), actualCount: count, date: dateString };
        })
      ).flat();
      setWeeks(generatedWeeks);
    }

    loadData();
  }, [user, selectedYear]);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const years = [currentYear, currentYear - 1, currentYear - 2];

  const heatmapColors = [
    'rgba(241,245,249,1)',
    'rgba(109,93,252,0.18)',
    'rgba(109,93,252,0.38)',
    'rgba(109,93,252,0.62)',
    'rgba(109,93,252,0.90)',
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.15, duration: 0.5 }}
      className="col-span-full"
      style={{
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-2)',
        padding: '24px',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 flex items-center justify-center" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-sm)' }}>
            <Activity size={16} style={{ color: 'var(--color-primary)' }} />
          </div>
          <div>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Activity Heatmap</h3>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{totalContributions} quizzes completed in {selectedYear}</p>
          </div>
        </div>

        {/* Year selector */}
        <div className="flex items-center gap-1 p-1" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-md)' }}>
          {years.map(y => (
            <button
              key={y}
              onClick={() => setSelectedYear(y)}
              className="px-3 py-1.5 text-xs font-medium transition-all duration-150"
              style={{
                borderRadius: 'var(--radius-sm)',
                background: selectedYear === y ? 'var(--color-surface)' : 'transparent',
                color: selectedYear === y ? 'var(--color-primary)' : 'var(--color-text-muted)',
                boxShadow: selectedYear === y ? 'var(--shadow-1)' : 'none',
                fontWeight: selectedYear === y ? 600 : 400,
              }}
            >
              {y}
            </button>
          ))}
        </div>
      </div>

      {/* Heatmap Grid */}
      <div className="overflow-x-auto scrollbar-hide">
        {/* Month labels */}
        <div className="flex ml-10 mb-2 min-w-[700px]">
          {months.map(m => (
            <span key={m} className="flex-1 text-xs" style={{ color: 'var(--color-text-muted)' }}>{m}</span>
          ))}
        </div>

        <div className="flex min-w-[700px]">
          {/* Day labels */}
          <div className="flex flex-col gap-1 pr-3 pt-0.5">
            {['Mon', '', 'Wed', '', 'Fri', '', ''].map((d, i) => (
              <span key={i} className="text-[10px] h-3.5 flex items-center" style={{ color: 'var(--color-text-muted)' }}>{d}</span>
            ))}
          </div>

          {/* Grid */}
          <div className="flex-1 grid gap-1" style={{ gridTemplateRows: 'repeat(7, 1fr)', gridAutoFlow: 'column', gridAutoColumns: '1fr' }}>
            {weeks.map((day, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.3 }}
                className="w-3.5 h-3.5 cursor-help"
                style={{
                  background: heatmapColors[day.count],
                  borderRadius: '3px',
                  transition: 'background 150ms ease',
                }}
                title={`${day.date}: ${day.actualCount} quiz${day.actualCount !== 1 ? 'zes' : ''}`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center justify-end gap-2 mt-4">
        <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Less</span>
        <div className="flex gap-1">
          {heatmapColors.map((color, i) => (
            <div
              key={i}
              className="w-3 h-3"
              style={{ background: color, borderRadius: '3px' }}
            />
          ))}
        </div>
        <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>More</span>
      </div>
    </motion.div>
  );
}
