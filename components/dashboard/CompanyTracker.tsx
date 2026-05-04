'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { companyProgress } from '@/lib/mock-data/dashboard';
import { ChevronRight } from 'lucide-react';
import Link from 'next/link';

export default function CompanyTracker() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.35, duration: 0.5 }}
      className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]"
    >
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-sm font-black uppercase tracking-widest text-black">Company Tracker</h3>
          <p className="text-[10px] font-black font-mono text-black/40 uppercase tracking-widest">Target Specific Mastery</p>
        </div>
        <Link href="/practice" className="bg-black text-white px-3 py-1 text-[9px] font-black uppercase tracking-widest shadow-[3px_3px_0px_var(--primary)] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all flex items-center gap-1">
          VIEW ALL <ChevronRight size={12} strokeWidth={4} />
        </Link>
      </div>

      <div className="space-y-4">
        {companyProgress.map((company, i) => (
          <motion.div
            key={company.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + i * 0.05, duration: 0.4 }}
            className="flex items-center gap-4 group cursor-pointer p-3 border-2 border-black bg-black/5 hover:bg-black/10 transition-colors"
          >
            <div className="w-10 h-10 bg-white border-2 border-black flex items-center justify-center text-xl flex-shrink-0 shadow-[3px_3px_0px_#000] group-hover:shadow-none group-hover:translate-x-[1px] group-hover:translate-y-[1px] transition-all">
              {company.logo}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-black uppercase tracking-tight text-black truncate">{company.name}</span>
                <span className="text-[10px] font-black font-mono p-1 border border-black bg-white shadow-[2px_2px_0px_#000]">
                  {company.progress}%
                </span>
              </div>
              <div className="h-3 bg-white border-2 border-black overflow-hidden relative mb-1">
                <motion.div
                  className="h-full border-r-2 border-black"
                  style={{ backgroundColor: company.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${company.progress}%` }}
                  transition={{ duration: 0.8, delay: 0.5 + i * 0.05, ease: 'easeOut' }}
                />
              </div>
              <div className="text-[9px] font-black font-mono text-black/50 uppercase tracking-widest">
                {company.papersCompleted} / {company.totalPapers} PAPERS COMPLETED
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
