'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AppShell from '@/components/layout/AppShell';
import { Bot, Sparkles, MessageCircle, Target, Lightbulb, ArrowRight, Mic, Video, Brain, Zap } from 'lucide-react';

const features = [
  { title: 'Mock Interview', description: 'AI-powered interview simulation with real-time feedback', icon: Video, color: '#8b5cf6', status: 'beta' },
  { title: 'Answer Coach', description: 'Get instant feedback on your answers with improvement tips', icon: MessageCircle, color: '#06b6d4', status: 'coming' },
  { title: 'Weakness Analyzer', description: 'Deep analysis of your weak areas with personalized drills', icon: Target, color: '#f43f5e', status: 'active' },
  { title: 'Smart Hints', description: 'Contextual hints that teach you the concept, not just the answer', icon: Lightbulb, color: '#f59e0b', status: 'active' },
  { title: 'Voice Practice', description: 'Practice verbal answers with speech-to-text evaluation', icon: Mic, color: '#10b981', status: 'coming' },
  { title: 'Study Path AI', description: 'Dynamically adjusts your preparation roadmap based on progress', icon: Brain, color: '#3b82f6', status: 'beta' },
];

export default function AICoachPage() {
  return (
    <AppShell>
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2"><Bot size={24} className="text-purple-400" /> AI Interview Coach</h1>
          <p className="text-sm text-slate-400">Your personal AI-powered preparation assistant</p>
        </motion.div>

        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="glass-card p-6 mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-3 mb-4">
              <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}
                className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-2xl">
                🤖
              </motion.div>
              <div>
                <h2 className="text-lg font-bold">PrepBot AI</h2>
                <p className="text-xs text-slate-400">Powered by advanced AI • Trained on 50,000+ interview questions</p>
              </div>
            </div>

            <div className="bg-white/[0.03] rounded-xl p-4 mb-4 border border-white/5">
              <p className="text-sm text-slate-300 italic">"Hi Shreyansh! Based on your recent quiz performance, I recommend focusing on Probability and Data Interpretation today. Your coding scores are strong — consider attempting the Amazon Boss Battle this week!"</p>
            </div>

            <div className="flex gap-2">
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                className="px-5 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl text-white text-sm font-medium flex items-center gap-2">
                <Sparkles size={14} /> Start AI Session
              </motion.button>
              <button className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-slate-400">Quick Question</button>
            </div>
          </div>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {features.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <motion.div key={feat.title} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                whileHover={{ y: -3, scale: 1.02 }}
                className="glass-card p-4 cursor-pointer group">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${feat.color}15` }}>
                    <Icon size={20} style={{ color: feat.color }} />
                  </div>
                  <span className={`text-[8px] px-2 py-0.5 rounded-full font-bold uppercase ${
                    feat.status === 'active' ? 'bg-emerald-500/15 text-emerald-400' :
                    feat.status === 'beta' ? 'bg-purple-500/15 text-purple-400' :
                    'bg-slate-500/15 text-slate-400'
                  }`}>{feat.status}</span>
                </div>
                <h3 className="text-sm font-semibold mb-1">{feat.title}</h3>
                <p className="text-[10px] text-slate-400 leading-relaxed">{feat.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
