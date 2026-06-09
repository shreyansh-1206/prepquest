'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AppShell from '@/components/layout/AppShell';
import { Bot, Sparkles, MessageCircle, Target, Lightbulb, ArrowRight, Mic, Video, Brain, Zap } from 'lucide-react';

const features = [
  { title: 'Mock Interview', description: 'AI-powered interview simulation with real-time feedback', icon: Video, color: '#d1ff4d', status: 'beta' },
  { title: 'Answer Coach', description: 'Get instant feedback on your answers with improvement tips', icon: MessageCircle, color: '#b68cf2', status: 'coming' },
  { title: 'Weakness Analyzer', description: 'Deep analysis of your weak areas with personalized drills', icon: Target, color: '#ff6b6b', status: 'active' },
  { title: 'Smart Hints', description: 'Contextual hints that teach you the concept, not just the answer', icon: Lightbulb, color: '#ffda4d', status: 'active' },
  { title: 'Voice Practice', description: 'Practice verbal answers with speech-to-text evaluation', icon: Mic, color: '#d1ff4d', status: 'coming' },
  { title: 'Study Path AI', description: 'Dynamically adjusts your preparation roadmap based on progress', icon: Brain, color: '#b68cf2', status: 'beta' },
];

export default function AICoachPage() {
  return (
    <AppShell>
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-3xl font-display font-bold flex items-center gap-2 text-black">
            <Bot size={28} strokeWidth={3} className="text-black" /> AI Interview Coach
          </h1>
          <p className="text-sm font-bold font-mono text-black/60 mt-1">Your personal AI-powered preparation assistant</p>
        </motion.div>

        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="bg-white border-4 border-black p-8 md:p-10 mb-8 relative overflow-hidden shadow-[8px_8px_0px_#111111]">
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-[var(--primary)] border-8 border-black rotate-12 opacity-10" />
          
          <div className="relative">
            <div className="flex items-center gap-4 mb-6">
              <motion.div animate={{ scale: [1, 1.05, 1] }} transition={{ duration: 2, repeat: Infinity }}
                className="w-16 h-16 bg-black border-4 border-black shadow-[4px_4px_0px_var(--primary)] flex items-center justify-center text-3xl">
                🤖
              </motion.div>
              <div>
                <h2 className="text-2xl font-display font-bold text-black">PrepBot AI</h2>
                <p className="text-xs font-bold font-mono text-black/60">Powered by advanced AI • Trained on 50,000+ interview questions</p>
              </div>
            </div>

            <div className="bg-black/5 border-2 border-black p-6 mb-6 shadow-[4px_4px_0px_#111111]">
              <p className="text-sm font-bold text-black font-mono italic leading-relaxed">
                "Hi Shreyansh! Based on your recent performance, I recommend focusing on <span className="bg-[var(--primary)] px-1">Subject-Verb Agreement</span> and <span className="bg-[var(--primary)] px-1">Vocabulary</span> today. Your grammar scores are strong — consider attempting the Amazon Verbal challenge!"
              </p>
            </div>

            <div className="flex gap-3">
              <motion.button whileHover={{ scale: 1.02, y: -2 }} whileTap={{ scale: 0.98 }}
                className="px-6 py-3 bg-black text-[var(--primary)] border-2 border-black font-bold text-sm flex items-center gap-2 shadow-[4px_4px_0px_#ffffff] hover:shadow-[2px_2px_0px_#ffffff] transition-all">
                <Sparkles size={16} strokeWidth={3} /> Start AI Session
              </motion.button>
              <button className="px-6 py-3 bg-white text-black border-2 border-black font-bold text-sm shadow-[4px_4px_0px_#111111] hover:shadow-[2px_2px_0px_#111111] transition-all">
                Quick Question
              </button>
            </div>
          </div>
        </motion.div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <motion.div key={feat.title} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                whileHover={{ y: -4, scale: 1.02 }}
                className="bg-white border-2 border-black p-6 cursor-pointer group shadow-[4px_4px_0px_#111111] hover:shadow-[6px_6px_0px_#111111] transition-all">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-black border-2 border-black flex items-center justify-center shadow-[2px_2px_0px_#ffffff]" style={{ color: feat.color }}>
                    <Icon size={24} strokeWidth={3} />
                  </div>
                  <span className={`text-[9px] px-2 py-1 border border-black font-bold uppercase shadow-[1px_1px_0px_#111111] ${
                    feat.status === 'active' ? 'bg-[#d1ff4d] text-black' :
                    feat.status === 'beta' ? 'bg-[#b68cf2] text-black' :
                    'bg-black/5 text-black/40'
                  }`}>{feat.status}</span>
                </div>
                <h3 className="text-base font-display font-bold mb-1 text-black">{feat.title}</h3>
                <p className="text-[11px] font-bold font-mono text-black/60 leading-relaxed">{feat.description}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
