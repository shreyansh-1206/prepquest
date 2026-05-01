'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Clock, CheckCircle2, XCircle, ChevronRight, Eye, Play, Star } from 'lucide-react';
import { companies } from '@/lib/mock-data/companies';
import { questionBank } from '@/lib/mock-data/questions';
import { cn } from '@/lib/cn';
import { DIFFICULTY_COLORS } from '@/lib/constants';

export default function PaperViewPage() {
  const params = useParams();
  const companyId = params.companyId as string;
  const paperId = params.paperId as string;
  const company = companies.find(c => c.id === companyId);
  const paper = company?.papers.find(p => p.id === paperId);

  const [mode, setMode] = useState<'overview' | 'study' | 'test'>('overview');
  const [currentQ, setCurrentQ] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [testAnswers, setTestAnswers] = useState<(number | null)[]>([]);
  const [testDone, setTestDone] = useState(false);
  const [timer, setTimer] = useState(0);

  const questions = questionBank.filter(q => q.company === companyId || q.category === paper?.category).slice(0, 5);

  React.useEffect(() => {
    if (mode === 'test' && !testDone) {
      const interval = setInterval(() => setTimer(t => t + 1), 1000);
      return () => clearInterval(interval);
    }
  }, [mode, testDone]);

  React.useEffect(() => {
    if (mode === 'test') setTestAnswers(new Array(questions.length).fill(null));
  }, [mode, questions.length]);

  if (!company || !paper) {
    return <div className="text-center py-20 text-slate-400">Paper not found.</div>;
  }

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  const submitTest = () => {
    setTestDone(true);
  };

  const testScore = testDone ? testAnswers.filter((a, i) => a === questions[i]?.correctAnswer).length : 0;

  return (
    <div className="max-w-3xl mx-auto">
      <Link href={`/practice/${companyId}`} className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors mb-6">
        <ArrowLeft size={16} /> Back to {company.name}
      </Link>

      {mode === 'overview' && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <div className="glass-card p-6 mb-6">
            <h1 className="text-xl font-bold mb-2">{paper.title}</h1>
            <div className="flex flex-wrap gap-3 text-xs text-slate-400 mb-4">
              <span>{paper.questionCount} questions</span>
              <span>{paper.duration} min</span>
              <span className={`capitalize ${DIFFICULTY_COLORS[paper.difficulty].text}`}>{paper.difficulty}</span>
            </div>
            <p className="text-sm text-slate-400 mb-6">Practice questions from {company.name} {paper.year} placement paper. Choose study mode to learn with explanations, or test mode for a timed experience.</p>
            <div className="grid grid-cols-2 gap-3">
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => { setMode('study'); setCurrentQ(0); setShowAnswer(false); }}
                className="flex items-center justify-center gap-2 py-4 bg-purple-500/10 border border-purple-500/20 rounded-xl text-purple-400 font-medium hover:bg-purple-500/15 transition-all">
                <Eye size={18} /> Study Mode
              </motion.button>
              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => { setMode('test'); setCurrentQ(0); setTimer(0); setTestDone(false); }}
                className="flex items-center justify-center gap-2 py-4 bg-cyan-500/10 border border-cyan-500/20 rounded-xl text-cyan-400 font-medium hover:bg-cyan-500/15 transition-all">
                <Play size={18} /> Timed Test
              </motion.button>
            </div>
          </div>
          <div className="glass-card p-6">
            <h2 className="text-sm font-semibold mb-3">Sample Questions Preview</h2>
            {questions.slice(0, 3).map((q, i) => (
              <div key={q.id} className="py-3 border-b border-white/5 last:border-0">
                <span className="text-xs text-slate-500 mr-2">Q{i + 1}.</span>
                <span className="text-sm text-slate-300">{q.text}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {(mode === 'study' || mode === 'test') && !testDone && (
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          {/* Top Bar */}
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => setMode('overview')} className="text-sm text-slate-400 hover:text-white transition-colors flex items-center gap-1">
              <ArrowLeft size={14} /> Exit
            </button>
            {mode === 'test' && (
              <div className="flex items-center gap-1.5 bg-rose-500/10 border border-rose-500/20 rounded-full px-3 py-1.5">
                <Clock size={14} className="text-rose-400" />
                <span className="text-xs font-bold text-rose-400">{formatTime(timer)}</span>
              </div>
            )}
            <span className="text-xs text-slate-500">{currentQ + 1}/{questions.length}</span>
          </div>

          {/* Progress */}
          <div className="h-1.5 bg-white/5 rounded-full mb-6 overflow-hidden">
            <motion.div className="h-full rounded-full progress-gradient" animate={{ width: `${((currentQ + 1) / questions.length) * 100}%` }} />
          </div>

          {/* Question */}
          <AnimatePresence mode="wait">
            <motion.div key={currentQ} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.2 }}>
              <div className="glass-card p-6 mb-4">
                <div className="flex items-center gap-2 mb-3">
                  <span className={`text-[9px] px-2 py-0.5 rounded-full ${DIFFICULTY_COLORS[questions[currentQ]?.difficulty || 'easy'].bg} ${DIFFICULTY_COLORS[questions[currentQ]?.difficulty || 'easy'].text}`}>
                    {questions[currentQ]?.difficulty}
                  </span>
                  {mode === 'study' && <span className="text-[9px] text-purple-400">+{questions[currentQ]?.xpReward} XP</span>}
                </div>
                <h2 className="text-base font-medium mb-4">{questions[currentQ]?.text}</h2>
                <div className="space-y-2">
                  {questions[currentQ]?.options.map((opt, oi) => {
                    const isSelected = mode === 'study' ? selected === oi : testAnswers[currentQ] === oi;
                    const isCorrect = oi === questions[currentQ]?.correctAnswer;
                    const showResult = mode === 'study' && showAnswer;
                    return (
                      <motion.button key={oi} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                        onClick={() => {
                          if (mode === 'study') { setSelected(oi); setShowAnswer(true); }
                          else { const newA = [...testAnswers]; newA[currentQ] = oi; setTestAnswers(newA); }
                        }}
                        className={cn(
                          'w-full text-left p-4 rounded-xl border-2 transition-all text-sm',
                          showResult && isCorrect ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-300' :
                          showResult && isSelected && !isCorrect ? 'border-rose-500/60 bg-rose-500/10 text-rose-300' :
                          isSelected ? 'border-purple-500/60 bg-purple-500/10' :
                          'border-white/5 bg-white/[0.02] hover:bg-white/5'
                        )}>
                        <span className="font-medium mr-2">{String.fromCharCode(65 + oi)}.</span> {opt}
                      </motion.button>
                    );
                  })}
                </div>

                {mode === 'study' && showAnswer && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 p-4 bg-purple-500/5 rounded-xl border border-purple-500/10">
                    <p className="text-xs font-medium text-purple-400 mb-1">Explanation</p>
                    <p className="text-xs text-slate-400">{questions[currentQ]?.explanation}</p>
                  </motion.div>
                )}
              </div>

              {/* Nav */}
              <div className="flex items-center justify-between">
                <button onClick={() => { setCurrentQ(Math.max(0, currentQ - 1)); setShowAnswer(false); setSelected(null); }}
                  disabled={currentQ === 0}
                  className="px-4 py-2 text-sm text-slate-400 hover:text-white bg-white/5 rounded-xl disabled:opacity-30 transition-all">
                  Previous
                </button>
                {currentQ < questions.length - 1 ? (
                  <button onClick={() => { setCurrentQ(currentQ + 1); setShowAnswer(false); setSelected(null); }}
                    className="px-4 py-2 text-sm bg-purple-500/20 text-purple-400 rounded-xl hover:bg-purple-500/30 transition-all">
                    Next <ChevronRight size={14} className="inline" />
                  </button>
                ) : mode === 'test' ? (
                  <button onClick={submitTest} className="px-6 py-2 text-sm bg-gradient-to-r from-purple-500 to-cyan-500 text-white rounded-xl font-medium">
                    Submit Test
                  </button>
                ) : (
                  <button onClick={() => setMode('overview')} className="px-4 py-2 text-sm bg-emerald-500/20 text-emerald-400 rounded-xl hover:bg-emerald-500/30 transition-all">
                    Complete
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.div>
      )}

      {testDone && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-8 text-center">
          <div className="text-5xl mb-4">{testScore >= questions.length * 0.8 ? '🎉' : testScore >= questions.length * 0.5 ? '👍' : '💪'}</div>
          <h2 className="text-2xl font-bold mb-2">Test Complete!</h2>
          <p className="text-slate-400 mb-6">Time: {formatTime(timer)}</p>
          <div className="grid grid-cols-3 gap-4 mb-6 max-w-sm mx-auto">
            <div className="text-center p-3 bg-white/5 rounded-xl">
              <div className="text-xl font-bold text-emerald-400">{testScore}</div>
              <div className="text-[10px] text-slate-500">Correct</div>
            </div>
            <div className="text-center p-3 bg-white/5 rounded-xl">
              <div className="text-xl font-bold text-rose-400">{questions.length - testScore}</div>
              <div className="text-[10px] text-slate-500">Wrong</div>
            </div>
            <div className="text-center p-3 bg-white/5 rounded-xl">
              <div className="text-xl font-bold text-purple-400">{Math.round((testScore / questions.length) * 100)}%</div>
              <div className="text-[10px] text-slate-500">Score</div>
            </div>
          </div>
          <div className="flex flex-col gap-2 max-w-xs mx-auto">
            <button onClick={() => { setMode('test'); setCurrentQ(0); setTimer(0); setTestDone(false); }}
              className="py-3 bg-purple-500/20 text-purple-400 rounded-xl text-sm font-medium hover:bg-purple-500/30 transition-all">
              Retry Test
            </button>
            <button onClick={() => setMode('overview')} className="py-3 bg-white/5 text-slate-400 rounded-xl text-sm hover:bg-white/10 transition-all">
              Back to Overview
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
