'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { aiRecommendations } from '@/lib/mock-data/game';
import { Sparkles, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function AIRecommendations() {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.5 }} className="glass-card p-5">
      <div className="flex items-center gap-2 mb-1">
        <Sparkles size={14} className="text-purple-400" />
        <h3 className="text-sm font-semibold">AI Coach</h3>
      </div>
      <p className="text-[10px] text-slate-500 mb-3">Personalized recommendations for you</p>

      <div className="space-y-2.5">
        {aiRecommendations.map((rec, i) => (
          <motion.div key={rec.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.05 }}>
            <Link href={rec.href} className="flex items-start gap-3 p-3 rounded-xl border border-white/5 hover:bg-white/[0.03] transition-all group">
              <div className="text-lg flex-shrink-0 mt-0.5">{rec.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium">{rec.title}</span>
                  <span className={`text-[7px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                    rec.priority === 'high' ? 'bg-rose-500/15 text-rose-400' :
                    rec.priority === 'medium' ? 'bg-amber-500/15 text-amber-400' :
                    'bg-cyan-500/15 text-cyan-400'
                  }`}>{rec.priority}</span>
                </div>
                <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{rec.description}</p>
              </div>
              <ArrowRight size={14} className="text-slate-600 group-hover:text-purple-400 group-hover:translate-x-1 transition-all mt-1 flex-shrink-0" />
            </Link>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
