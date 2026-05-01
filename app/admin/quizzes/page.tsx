'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Plus, Edit, Trash2, Eye, Copy, Clock, Users, Zap, ToggleLeft, ToggleRight } from 'lucide-react';

const quizzes = [
  { id: 'q1', title: 'TCS NQT 2026 — Full Mock', category: 'aptitude', questions: 50, duration: 60, attempts: 3420, avgScore: 72, status: 'active', company: 'TCS' },
  { id: 'q2', title: 'Amazon Coding Challenge', category: 'coding', questions: 20, duration: 45, attempts: 1280, avgScore: 55, status: 'active', company: 'Amazon' },
  { id: 'q3', title: 'Infosys Reasoning Sprint', category: 'reasoning', questions: 30, duration: 30, attempts: 2100, avgScore: 68, status: 'active', company: 'Infosys' },
  { id: 'q4', title: 'Verbal Ability Master Test', category: 'verbal', questions: 40, duration: 40, attempts: 1890, avgScore: 78, status: 'active', company: 'General' },
  { id: 'q5', title: 'Google System Design Prep', category: 'coding', questions: 10, duration: 90, attempts: 450, avgScore: 42, status: 'draft', company: 'Google' },
  { id: 'q6', title: 'Wipro NLTH Mock 2026', category: 'aptitude', questions: 60, duration: 75, attempts: 0, avgScore: 0, status: 'draft', company: 'Wipro' },
];

export default function QuizManagerPage() {
  return (
    <AdminLayout role="admin">
      <div className="max-w-6xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold">Quiz Manager</h1>
          <p className="text-sm text-slate-400">Create, edit, and manage quizzes</p>
        </motion.div>

        <div className="flex gap-3">
          <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl text-white text-xs font-medium">
            <Plus size={14} /> Create Quiz
          </motion.button>
          <button className="flex items-center gap-1.5 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs text-slate-400">
            <Copy size={14} /> Duplicate Template
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {quizzes.map((quiz, i) => (
            <motion.div key={quiz.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.04 }}
              className="glass-card p-4 hover:bg-white/[0.03] transition-all group">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-sm font-semibold">{quiz.title}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[9px] bg-cyan-500/15 text-cyan-400 px-1.5 py-0.5 rounded-full capitalize">{quiz.category}</span>
                    <span className="text-[9px] text-slate-500">{quiz.company}</span>
                  </div>
                </div>
                <span className={`text-[9px] px-2 py-0.5 rounded-full capitalize ${
                  quiz.status === 'active' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-amber-500/15 text-amber-400'
                }`}>{quiz.status}</span>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-3">
                <div className="text-center p-2 bg-white/[0.02] rounded-lg">
                  <div className="text-xs font-bold">{quiz.questions}</div>
                  <div className="text-[8px] text-slate-500">Questions</div>
                </div>
                <div className="text-center p-2 bg-white/[0.02] rounded-lg">
                  <div className="text-xs font-bold">{quiz.duration}m</div>
                  <div className="text-[8px] text-slate-500">Duration</div>
                </div>
                <div className="text-center p-2 bg-white/[0.02] rounded-lg">
                  <div className="text-xs font-bold text-cyan-400">{quiz.avgScore || '-'}%</div>
                  <div className="text-[8px] text-slate-500">Avg Score</div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[9px] text-slate-500 flex items-center gap-1"><Users size={9} /> {quiz.attempts.toLocaleString()} attempts</span>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 hover:text-white"><Eye size={12} /></button>
                  <button className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 hover:text-cyan-400"><Edit size={12} /></button>
                  <button className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 hover:text-rose-400"><Trash2 size={12} /></button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
