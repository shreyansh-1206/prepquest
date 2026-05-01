'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { BookOpen, Zap, Swords, Map, TreePine, Gift, ArrowRight } from 'lucide-react';

const actions = [
  { label: 'Continue Practice', description: 'Amazon Aptitude 2025', href: '/practice', icon: BookOpen, color: '#8b5cf6', bg: 'from-purple-500/20 to-purple-500/5' },
  { label: 'Start Quiz', description: '5 new quizzes available', href: '/quiz', icon: Zap, color: '#06b6d4', bg: 'from-cyan-500/20 to-cyan-500/5' },
  { label: 'Boss Battle', description: 'Amazon Titan awaits!', href: '/battles', icon: Swords, color: '#f43f5e', bg: 'from-rose-500/20 to-rose-500/5' },
  { label: 'Journey Map', description: 'Track your progress', href: '/journey', icon: Map, color: '#f59e0b', bg: 'from-amber-500/20 to-amber-500/5' },
  { label: 'Skill Tree', description: 'Level up your skills', href: '/skill-tree', icon: TreePine, color: '#10b981', bg: 'from-emerald-500/20 to-emerald-500/5' },
  { label: 'Daily Spin', description: 'Free reward today!', href: '/rewards', icon: Gift, color: '#f59e0b', bg: 'from-yellow-500/20 to-yellow-500/5' },
];

export default function QuickActions() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.5 }}
      className="col-span-full"
    >
      <h3 className="text-sm font-semibold mb-3">Quick Actions</h3>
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
                className={`block p-4 rounded-2xl bg-gradient-to-br ${action.bg} border border-white/5 hover:border-white/10 transition-all group`}
              >
                <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-2" style={{ background: `${action.color}20` }}>
                  <Icon size={18} style={{ color: action.color }} />
                </div>
                <div className="text-xs font-semibold">{action.label}</div>
                <div className="text-[9px] text-slate-500 mt-0.5">{action.description}</div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
