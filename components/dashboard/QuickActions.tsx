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
      <h3 className="text-sm font-bold mb-3 text-black">Quick Actions</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {actions.map((action, i) => {
          const Icon = action.icon;
          return (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.04 }}
              whileHover={{ scale: 1.03, y: -3 }}
              whileTap={{ scale: 0.98 }}
            >
              <Link
                href={action.href}
                className="block p-4 rounded-none bg-white border-2 border-black hover:bg-[var(--primary)] transition-all group shadow-[4px_4px_0px_#111111]"
              >
                <div className="w-10 h-10 rounded-none border-2 border-black flex items-center justify-center mb-3 shadow-[2px_2px_0px_#111111]" style={{ background: action.color, color: action.text }}>
                  <Icon size={18} strokeWidth={3} />
                </div>
                <div className="text-xs font-bold text-black">{action.label}</div>
                <div className="text-[9px] text-black/80 font-mono font-bold mt-0.5">{action.description}</div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
