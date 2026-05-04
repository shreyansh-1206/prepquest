'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { BookOpen, Zap, Swords, Map, TreePine, Gift, ArrowRight } from 'lucide-react';

const actions = [
  { label: 'Continue Practice', description: 'Amazon Aptitude 2025', href: '/practice', icon: BookOpen, color: '#b68cf2', text: 'black' },
  { label: 'Start Quiz', description: '5 new quizzes available', href: '/quiz', icon: Zap, color: '#d1ff4d', text: 'black' },
  { label: 'Boss Battle', description: 'Amazon Titan awaits!', href: '/battles', icon: Swords, color: '#ff6b6b', text: 'black' },
  { label: 'Journey Map', description: 'Track your progress', href: '/journey', icon: Map, color: '#ffda4d', text: 'black' },
  { label: 'Skill Tree', description: 'Level up your skills', href: '/skill-tree', icon: TreePine, color: '#68764a', text: 'white' },
  { label: 'Daily Spin', description: 'Free reward today!', href: '/rewards', icon: Gift, color: '#ffffff', text: 'black' },
];

export default function QuickActions() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.5 }}
      className="col-span-full"
    >
      <div className="flex items-center gap-4 mb-4 border-b-4 border-black pb-2">
        <h3 className="text-sm font-black uppercase tracking-widest text-black">Quick Actions</h3>
        <span className="text-[10px] font-black font-mono text-black/40 uppercase tracking-widest">Rapid Navigation</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {actions.map((action, i) => {
          const Icon = action.icon;
          return (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.04 }}
            >
              <Link
                href={action.href}
                className="block p-5 border-4 border-black bg-white hover:bg-black group shadow-[8px_8px_0px_#111111] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all relative overflow-hidden"
              >
                <div className="w-12 h-12 border-2 border-black flex items-center justify-center mb-4 shadow-[3px_3px_0px_#000] transition-all group-hover:shadow-none group-hover:translate-x-[2px] group-hover:translate-y-[2px] group-hover:bg-white" style={{ background: action.color, color: action.text }}>
                  <Icon size={22} strokeWidth={4} />
                </div>
                <div className="text-xs font-black uppercase tracking-tighter text-black group-hover:text-white transition-colors">{action.label}</div>
                <div className="text-[9px] font-black font-mono text-black/60 uppercase tracking-widest mt-1 group-hover:text-white/60 transition-colors">{action.description}</div>
                
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ArrowRight size={14} strokeWidth={4} className="text-white" />
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
