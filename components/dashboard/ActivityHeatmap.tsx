'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';

export default function ActivityHeatmap() {
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState(currentYear);
  const [weeks, setWeeks] = useState<{count: number, day: number}[][]>([]);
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

      // Generate 52 weeks
      const generatedWeeks = Array.from({ length: 52 }).map((_, w) => 
        Array.from({ length: 7 }).map((_, d) => {
          // Calculate the exact date for this cell (rough approximation for visual purposes)
          const date = new Date(selectedYear, 0, 1 + (w * 7) + d);
          const dateString = date.toISOString().split('T')[0];
          const count = activityMap.get(dateString) || 0;
          return {
            count: count > 4 ? 4 : count, // max out color index at 4
            day: d,
            actualCount: count,
            date: dateString
          };
        })
      );
      setWeeks(generatedWeeks);
    }
    
    loadData();
  }, [user, selectedYear, supabase]);

  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const years = [currentYear, currentYear - 1, currentYear - 2];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <div className="flex items-center justify-between mb-4 px-2">
        <h2 className="text-sm font-bold text-black font-mono">{totalContributions} contributions in {selectedYear}</h2>
        <div className="flex items-center gap-1 text-[10px] font-bold text-black/60 cursor-pointer hover:text-black transition-colors">
          Contribution settings <ChevronDown size={10} strokeWidth={3} />
        </div>
      </div>

      <div className="flex gap-4">
        {/* Main Grid Card */}
        <div className="flex-1 bg-white border-2 border-black p-6 overflow-hidden shadow-[4px_4px_0px_#111111]">
          <div className="relative">
            {/* Month Labels */}
            <div className="flex ml-10 mb-2 justify-between pr-4">
              {months.map(m => (
                <span key={m} className="text-[10px] font-bold text-black/60">{m}</span>
              ))}
            </div>

            <div className="flex">
              {/* Day Labels */}
              <div className="flex flex-col gap-[7px] pr-3 pt-1">
                <span className="text-[10px] font-bold text-black/60 h-3 flex items-center">Mon</span>
                <span className="text-[10px] font-bold text-transparent h-3 flex items-center">Tue</span>
                <span className="text-[10px] font-bold text-black/60 h-3 flex items-center">Wed</span>
                <span className="text-[10px] font-bold text-transparent h-3 flex items-center">Thu</span>
                <span className="text-[10px] font-bold text-black/60 h-3 flex items-center">Fri</span>
              </div>

              {/* The Grid */}
              <div className="flex-1 flex gap-1 overflow-x-auto pb-4 scrollbar-hide">
                {weeks.map((week, wi) => (
                  <div key={wi} className="flex flex-col gap-1 flex-shrink-0">
                    {week.map((day, di) => (
                      <motion.div
                        key={di}
                        whileHover={{ scale: 1.3, zIndex: 10 }}
                        className={`w-3 h-3 rounded-[2px] transition-colors cursor-help heatmap-${day.count}`}
                        title={`Contribution count: ${day.count}`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between mt-4 ml-10">
              <div className="text-[10px] font-bold font-mono text-black/60 hover:text-black cursor-pointer transition-colors border-b border-transparent hover:border-black">
                Learn how we count contributions
              </div>
              <div className="flex items-center gap-1.5 font-bold">
                <span className="text-[10px] text-black/60">Less</span>
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4].map(i => (
                    <div key={i} className={`w-3 h-3 rounded-[2px] heatmap-${i} border border-black/20`} />
                  ))}
                </div>
                <span className="text-[10px] text-black/60">More</span>
              </div>
            </div>
          </div>
        </div>

        {/* Year Selector Sidebar */}
        <div className="w-24 space-y-1">
          {years.map(y => (
            <button
              key={y}
              onClick={() => setSelectedYear(y)}
              className={`w-full text-left px-4 py-2 rounded-none text-xs font-bold transition-all border-2 border-transparent ${
                selectedYear === y 
                ? 'bg-[var(--primary)] text-black border-black shadow-[2px_2px_0px_#111111]' 
                : 'text-black/60 hover:text-black hover:border-black'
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
