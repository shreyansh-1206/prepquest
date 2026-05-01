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
      className="glass-card p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-semibold">Company Tracker</h3>
          <p className="text-[10px] text-slate-500">Your prep progress by company</p>
        </div>
        <Link href="/practice" className="text-[10px] text-purple-400 hover:text-purple-300 flex items-center gap-0.5 transition-colors">
          View All <ChevronRight size={12} />
        </Link>
      </div>

      <div className="space-y-3">
        {companyProgress.map((company, i) => (
          <motion.div
            key={company.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + i * 0.05, duration: 0.4 }}
            className="flex items-center gap-3 group cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center text-lg flex-shrink-0"
              style={{ background: `${company.color}15` }}
            >
              {company.logo}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-medium truncate">{company.name}</span>
                <span className="text-[10px] font-medium" style={{ color: company.color }}>
                  {company.progress}%
                </span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: company.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${company.progress}%` }}
                  transition={{ duration: 0.8, delay: 0.5 + i * 0.05, ease: 'easeOut' }}
                />
              </div>
              <div className="text-[9px] text-slate-600 mt-0.5">
                {company.papersCompleted}/{company.totalPapers} papers
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
