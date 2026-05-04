'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';

export default function ActivityHeatmap() {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [weeks, setWeeks] = useState<{count: number, day: number, actualCount: number, date: string}[]>([]);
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
          return {
            count: count > 4 ? 4 : count,
            day: d,
            actualCount: count,
            date: dateString
          };
        })
      ).flat();
      setWeeks(generatedWeeks);
    }
    
    loadData();
  }, [user, selectedYear, supabase]);

  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const years = [currentYear, currentYear - 1, currentYear - 2];

  const heatmapColors = [
    'bg-black/5 border-black/10',
    'bg-[#d1ff4d] border-black/20',
    'bg-[#a3ff1a] border-black/30',
    'bg-[#7acc00] border-black/50',
    'bg-[#528a00] border-black'
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full">
      <div className="flex items-center justify-between mb-5 border-b-4 border-black pb-3">
        <h2 className="text-sm font-black uppercase tracking-widest text-black">{totalContributions} CONTRIBUTIONS IN {selectedYear}</h2>
        <div className="flex items-center gap-2 bg-black text-white px-2 py-1 shadow-[2px_2px_0px_var(--primary)] text-[9px] font-black uppercase tracking-widest cursor-pointer">
          SETTINGS <ChevronDown size={12} strokeWidth={4} />
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        <div className="flex-1 bg-white border-4 border-black p-6 overflow-hidden shadow-[8px_8px_0px_#111111]">
          <div className="relative">
            <div className="flex ml-12 mb-3 justify-between pr-4 overflow-x-auto scrollbar-hide">
              {months.map(m => (
                <span key={m} className="text-[10px] font-black text-black/40 uppercase tracking-widest">{m}</span>
              ))}
            </div>

            <div className="flex">
              <div className="flex flex-col gap-1.5 pr-4 pt-1">
                <span className="text-[10px] font-black text-black/40 uppercase h-3.5 flex items-center">MON</span>
                <span className="text-[10px] font-black text-transparent h-3.5 flex items-center">TUE</span>
                <span className="text-[10px] font-black text-black/40 uppercase h-3.5 flex items-center">WED</span>
                <span className="text-[10px] font-black text-transparent h-3.5 flex items-center">THU</span>
                <span className="text-[10px] font-black text-black/40 uppercase h-3.5 flex items-center">FRI</span>
              </div>

              <div className="flex-1 flex flex-wrap gap-1 border-2 border-black p-4 bg-black/5 min-h-[140px]">
                {weeks.map((day, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ scale: 1.4, zIndex: 10 }}
                    className={`w-3.5 h-3.5 border border-black/10 transition-all cursor-help ${heatmapColors[day.count]}`}
                    title={`${day.date}: ${day.actualCount} contributions`}
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between mt-6 ml-12 gap-4">
              <div className="text-[10px] font-black font-mono text-black/40 hover:text-black cursor-pointer transition-colors border-b-2 border-transparent hover:border-black uppercase tracking-widest">
                Contribution Counting Logic
              </div>
              <div className="flex items-center gap-3 bg-white border-2 border-black px-3 py-1.5 shadow-[3px_3px_0px_#000]">
                <span className="text-[9px] font-black uppercase tracking-widest text-black/40">LESS</span>
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4].map(i => (
                    <div key={i} className={`w-3.5 h-3.5 border border-black/20 ${heatmapColors[i]}`} />
                  ))}
                </div>
                <span className="text-[9px] font-black uppercase tracking-widest text-black/40">MORE</span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex lg:flex-col gap-2 w-full lg:w-32">
          {years.map(y => (
            <button
              key={y}
              onClick={() => setSelectedYear(y)}
              className={`flex-1 text-center lg:text-left px-5 py-3 border-4 border-black text-xs font-black transition-all uppercase tracking-widest ${
                selectedYear === y 
                ? 'bg-[var(--primary)] text-black shadow-[4px_4px_0px_#000]' 
                : 'bg-white text-black/40 hover:text-black hover:bg-black/5'
              }`}
            >
              {y}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
