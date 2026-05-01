'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import AppShell from '@/components/layout/AppShell';
import { FileSearch, Upload, CheckCircle, AlertTriangle, XCircle, Star, Target, ArrowRight } from 'lucide-react';

const mockAnalysis = {
  score: 72,
  sections: [
    { name: 'Contact Info', score: 95, status: 'good', feedback: 'Clear contact details with LinkedIn profile' },
    { name: 'Summary', score: 80, status: 'good', feedback: 'Good overview but could be more specific to target role' },
    { name: 'Skills', score: 70, status: 'warning', feedback: 'Add more technical skills relevant to target companies' },
    { name: 'Experience', score: 65, status: 'warning', feedback: 'Quantify achievements with numbers and metrics' },
    { name: 'Education', score: 90, status: 'good', feedback: 'Well formatted with relevant coursework' },
    { name: 'Projects', score: 55, status: 'bad', feedback: 'Add more projects with tech stack and live links' },
    { name: 'ATS Compatibility', score: 60, status: 'warning', feedback: 'Some formatting may not pass ATS parsers' },
  ],
};

export default function ResumeAnalyzerPage() {
  const [uploaded, setUploaded] = useState(false);

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-bold flex items-center gap-2"><FileSearch size={24} className="text-cyan-400" /> Resume Analyzer</h1>
          <p className="text-sm text-slate-400">AI-powered resume review with actionable feedback</p>
        </motion.div>

        {!uploaded ? (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-10 text-center">
            <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 2, repeat: Infinity }}
              className="w-20 h-20 mx-auto rounded-2xl bg-cyan-500/10 flex items-center justify-center text-4xl mb-4">📄</motion.div>
            <h2 className="text-lg font-bold mb-1">Upload Your Resume</h2>
            <p className="text-sm text-slate-400 mb-6 max-w-md mx-auto">Drop your PDF resume here for instant AI analysis with section-by-section feedback</p>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={() => setUploaded(true)}
              className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl text-white font-medium flex items-center gap-2 mx-auto">
              <Upload size={16} /> Upload PDF
            </motion.button>
            <div className="mt-4 text-[10px] text-slate-500">Supports PDF, DOC, DOCX • Max 5MB</div>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {/* Score Card */}
            <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              className="glass-card p-6 text-center">
              <h3 className="text-sm text-slate-400 mb-2">Resume Score</h3>
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 150 }}
                className="relative w-28 h-28 mx-auto mb-3">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                  <motion.circle cx="50" cy="50" r="42" fill="none" stroke="#06b6d4" strokeWidth="8"
                    strokeLinecap="round" strokeDasharray={`${mockAnalysis.score * 2.64} 264`}
                    initial={{ strokeDasharray: '0 264' }}
                    animate={{ strokeDasharray: `${mockAnalysis.score * 2.64} 264` }}
                    transition={{ duration: 1.5, ease: 'easeOut' }} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-cyan-400">{mockAnalysis.score}</span>
                  <span className="text-[9px] text-slate-500">/100</span>
                </div>
              </motion.div>
              <p className="text-xs text-slate-400">Good resume! A few improvements needed.</p>
            </motion.div>

            {/* Section Breakdown */}
            <div className="space-y-2">
              {mockAnalysis.sections.map((section, i) => (
                <motion.div key={section.name} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.1 + i * 0.05 }}
                  className="glass-card p-4 flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    section.status === 'good' ? 'bg-emerald-500/15' : section.status === 'warning' ? 'bg-amber-500/15' : 'bg-rose-500/15'
                  }`}>
                    {section.status === 'good' ? <CheckCircle size={16} className="text-emerald-400" /> :
                     section.status === 'warning' ? <AlertTriangle size={16} className="text-amber-400" /> :
                     <XCircle size={16} className="text-rose-400" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium">{section.name}</span>
                      <span className={`text-xs font-bold ${
                        section.score >= 80 ? 'text-emerald-400' : section.score >= 60 ? 'text-amber-400' : 'text-rose-400'
                      }`}>{section.score}%</span>
                    </div>
                    <p className="text-[10px] text-slate-400">{section.feedback}</p>
                    <div className="mt-1.5 h-1 bg-white/5 rounded-full overflow-hidden">
                      <motion.div className="h-full rounded-full" initial={{ width: 0 }}
                        animate={{ width: `${section.score}%` }}
                        transition={{ duration: 0.8, delay: 0.2 + i * 0.05 }}
                        style={{ background: section.score >= 80 ? '#10b981' : section.score >= 60 ? '#f59e0b' : '#f43f5e' }} />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => setUploaded(false)}
              className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-slate-400 hover:bg-white/10 transition-all">
              Upload Another Resume
            </motion.button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
