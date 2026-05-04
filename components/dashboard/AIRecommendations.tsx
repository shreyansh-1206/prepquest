'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { aiRecommendations } from '@/lib/mock-data/game';
import { Sparkles, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function AIRecommendations() {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.5 }} 
      className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]">
      <div className="flex items-center gap-2 mb-1">
        <Sparkles size={18} strokeWidth={3} className="text-black" />
        <h3 className="text-sm font-black uppercase tracking-widest text-black">AI Coach</h3>
      </div>
      <p className="text-[10px] font-black font-mono text-black/40 mb-5 uppercase tracking-widest">Personalized Strategy</p>

      <div className="space-y-4">
        {aiRecommendations.map((rec, i) => (
          <motion.div key={rec.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.05 }}>
            <Link href={rec.href} className="flex items-start gap-4 p-4 border-2 border-black bg-white hover:bg-black/5 transition-all group shadow-[4px_4px_0px_#111111] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]">
              <div className="text-2xl border-2 border-black p-2 bg-white shadow-[2px_2px_0px_#111111] group-hover:shadow-none group-hover:translate-x-[1px] group-hover:translate-y-[1px] transition-all flex-shrink-0">
                {rec.icon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-sm font-black uppercase tracking-tight text-black">{rec.title}</span>
                  <span className={`text-[8px] px-2 py-0.5 border-2 border-black font-black uppercase font-mono ${
                    rec.priority === 'high' ? 'bg-[#ff6b6b] text-white' :
                    rec.priority === 'medium' ? 'bg-[#ffda4d] text-black' :
                    'bg-[#d1ff4d] text-black'
                  }`}>{rec.priority}</span>
                </div>
                <p className="text-[10px] font-bold text-black/60 font-mono leading-tight uppercase">{rec.description}</p>
              </div>
              <div className="mt-1 flex-shrink-0 self-center">
                <ArrowRight size={18} strokeWidth={3} className="text-black group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
