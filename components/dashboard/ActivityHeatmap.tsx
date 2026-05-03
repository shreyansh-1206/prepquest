'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Info } from 'lucide-react';

export default function ActivityHeatmap() {
  const [selectedYear, setSelectedYear] = useState(2026);
  
  // Generate mock data for 52 weeks (364 days)
  const weeks = Array.from({ length: 52 }).map((_, w) => 
    Array.from({ length: 7 }).map((_, d) => ({
      count: Math.random() > 0.8 ? Math.floor(Math.random() * 5) : 0,
      day: d
    }))
  );

  const months = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr'];
  const years = [2026, 2025, 2024];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full"
    >
      <div className="flex items-center justify-between mb-4 px-2">
        <h2 className="text-sm font-medium text-slate-200">24 contributions in the last year</h2>
        <div className="flex items-center gap-1 text-[10px] text-slate-500 cursor-pointer hover:text-slate-300 transition-colors">
          Contribution settings <ChevronDown size={10} />
        </div>
      </div>

      <div className="flex gap-4">
        {/* Main Grid Card */}
        <div className="flex-1 glass-card border-white/5 bg-white/[0.02] p-6 overflow-hidden">
          <div className="relative">
            {/* Month Labels */}
            <div className="flex ml-10 mb-2 justify-between pr-4">
              {months.map(m => (
                <span key={m} className="text-[10px] text-slate-500">{m}</span>
              ))}
            </div>

            <div className="flex">
              {/* Day Labels */}
              <div className="flex flex-col gap-[7px] pr-3 pt-1">
                <span className="text-[10px] text-slate-500 h-3 flex items-center">Mon</span>
                <span className="text-[10px] text-transparent h-3 flex items-center">Tue</span>
                <span className="text-[10px] text-slate-500 h-3 flex items-center">Wed</span>
                <span className="text-[10px] text-transparent h-3 flex items-center">Thu</span>
                <span className="text-[10px] text-slate-500 h-3 flex items-center">Fri</span>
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
              <div className="text-[10px] text-slate-500 hover:text-slate-400 cursor-pointer transition-colors">
                Learn how we count contributions
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-slate-500">Less</span>
                <div className="flex gap-1">
                  {[0, 1, 2, 3, 4].map(i => (
                    <div key={i} className={`w-3 h-3 rounded-[2px] heatmap-${i}`} />
                  ))}
                </div>
                <span className="text-[10px] text-slate-500">More</span>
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
              className={`w-full text-left px-4 py-2 rounded-lg text-xs font-medium transition-all ${
                selectedYear === y 
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' 
                : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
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
