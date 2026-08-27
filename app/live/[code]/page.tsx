'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { Clock, Zap, CheckCircle2, ArrowRight, XCircle, ShieldCheck, Lock, Flag, ChevronLeft, SendHorizonal, AlertTriangle } from 'lucide-react';
import confetti from 'canvas-confetti';
import { ProctoringGuard } from '@/components/proctoring/ProctoringGuard';

export default function LiveQuizArena() {
  const { code } = useParams();
  const router = useRouter();
  const { user, profile, refreshProfile } = useUser();
  const supabase = createClient();

  const [quiz, setQuiz] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Quiz State
  const [started, setStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [markedForReview, setMarkedForReview] = useState<Set<number>>(new Set());
  const [timeLeft, setTimeLeft] = useState(0);
  const [finished, setFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [attemptId, setAttemptId] = useState<string | null>(null);

  // Submit Modal State
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  // ── Exit fullscreen helper ──────────────────────────────────────────────────
  const exitFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch (e) {
      console.warn('Could not exit fullscreen:', e);
    }
  }, []);

  const handleReturnToDashboard = useCallback(async () => {
    await exitFullscreen();
    router.push('/dashboard');
  }, [exitFullscreen, router]);

  useEffect(() => {
    if (code) loadQuiz();
  }, [code]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (started && !finished && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
    } else if (started && !finished && timeLeft === 0) {
      submitQuiz();
    }
    return () => clearInterval(timer);
  }, [started, finished, timeLeft]);

  const loadQuiz = async () => {
    setLoading(true);
    let activeQuiz = null;

    if (code) {
      const { data: qData } = await supabase
        .from('quizzes')
        .select('*')
        .ilike('join_code', code as string)
        .maybeSingle();
      activeQuiz = qData;

      if (!activeQuiz) {
        const { data: idData } = await supabase
          .from('quizzes')
          .select('*')
          .eq('id', code as string)
          .maybeSingle();
        activeQuiz = idData;
      }
    }

    if (!activeQuiz) {
      if (code === 'DEMO12' || code === '330023') {
        setQuiz({
          id: 'demo-live-quiz',
          title: `Demo Live Quiz (${code})`,
          duration: 60,
          passing_score: 60,
          category: 'Verbal Ability',
          created_at: new Date().toISOString(),
        });
        setTimeLeft(60 * 60);
        setQuestions([
          { id: 'q1', text: "Select the word that best completes the sentence: The scientist's ___ findings were published in a renowned journal.", options: ['Inconclusive', 'Definitive', 'Preliminary', 'Ambiguous'], correct_answer: 1 },
          { id: 'q2', text: 'Which of the following is the closest synonym for "Ephemeral"?', options: ['Permanent', 'Transient', 'Eternal', 'Enduring'], correct_answer: 1 },
          { id: 'q3', text: 'Identify the grammatically correct sentence:', options: ['Neither of the options are correct.', 'Neither of the options is correct.', 'Neither of the option is correct.', 'Neither of option are correct.'], correct_answer: 1 },
        ]);
        setLoading(false);
        return;
      }

      setError(`No live quiz found with code "${code}". Please verify the code with your instructor and try again.`);
      setLoading(false);
      return;
    }

    const createdAtTime = new Date(activeQuiz.created_at).getTime();
    if ((Date.now() - createdAtTime) / (1000 * 60 * 60) >= 24) {
      await supabase.from('quizzes').update({ is_live: false, status: 'archived' }).eq('id', activeQuiz.id);
      setError('This live quiz has expired. Live quizzes are only active for 24 hours.');
      setLoading(false);
      return;
    }

    // ── Single Attempt Check ────────────────────────────────────────────────
    if (user?.id && activeQuiz?.id && activeQuiz.id !== 'demo-live-quiz') {
      const isStaff = (profile as any)?.role === 'teacher' || profile?.role === 'super_admin';
      if (!isStaff) {
        const queryQuizIds = [activeQuiz.id];
        if (activeQuiz.join_code) queryQuizIds.push(activeQuiz.join_code);

        const { data: existingAttempts } = await supabase
          .from('quiz_attempts')
          .select('id, score, answers')
          .eq('student_id', user.id)
          .in('quiz_id', queryQuizIds);

        if (existingAttempts && existingAttempts.length > 0) {
          const finishedAttempt = existingAttempts.find(att => Array.isArray(att.answers) && att.answers.length > 0);
          if (finishedAttempt) {
            setError('You have already attempted this live assessment. Re-attempts are locked without educator/admin approval.');
            setLoading(false);
            return;
          }
        }
      }
    }

    setQuiz(activeQuiz);
    setTimeLeft((activeQuiz.duration || 15) * 60);

    const { data: qqData } = await supabase
      .from('quiz_questions')
      .select('*, questions(*)')
      .eq('quiz_id', activeQuiz.id)
      .order('sort_order', { ascending: true });

    const fetchedQs = (qqData ?? []).map((qq: any) => qq.questions).filter(Boolean);
    const shuffled = [...fetchedQs].sort(() => Math.random() - 0.5);
    setQuestions(shuffled.length > 0 ? shuffled : [
      { id: 'q1', text: "Select the word that best completes the sentence: The scientist's ___ findings were published in a renowned journal.", options: ['Inconclusive', 'Definitive', 'Preliminary', 'Ambiguous'], correct_answer: 1 },
    ]);
    setLoading(false);
  };

  const handleSelect = (qId: string, index: number, qIdx: number) => {
    setSelectedAnswers(prev => ({ ...prev, [qId]: index }));
    setMarkedForReview(prev => { const n = new Set(prev); n.delete(qIdx); return n; });
  };

  const toggleMark = (idx: number) => {
    setMarkedForReview(prev => {
      const n = new Set(prev);
      if (n.has(idx)) n.delete(idx); else n.add(idx);
      return n;
    });
  };

  const submitQuiz = async () => {
    setShowSubmitModal(false);
    await exitFullscreen();
    setFinished(true);

    let correctCount = 0;
    const answersData = questions.map(q => {
      const selectedIndex = selectedAnswers[q.id];
      const isCorrect = selectedIndex === q.correct_answer;
      if (isCorrect) correctCount++;
      return { question_id: q.id, selected_index: selectedIndex, is_correct: isCorrect };
    });

    const finalScore = Math.round((correctCount / questions.length) * 100) || 0;
    const earnedXp = Math.round(correctCount * 15);
    setScore(finalScore);
    setXpEarned(earnedXp);

    if (finalScore >= (quiz?.passing_score || 60)) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }

    if (user?.id && quiz?.id) {
      let targetQuizId = quiz.id;
      if (targetQuizId === 'demo-live-quiz') {
        const { data: fallbackQuiz } = await supabase.from('quizzes').select('id').eq('status', 'active').limit(1).maybeSingle();
        if (fallbackQuiz?.id) targetQuizId = fallbackQuiz.id;
      }
      if (targetQuizId && targetQuizId !== 'demo-live-quiz') {
        const timeTaken = Math.max(1, ((quiz.duration || 15) * 60) - timeLeft);
        const payload = {
          student_id: user.id,
          quiz_id: targetQuizId,
          score: finalScore,
          answers: answersData,
          time_taken: timeTaken,
          xp_earned: earnedXp,
          coins_earned: Math.round(earnedXp / 3),
        };

        if (attemptId) {
          await supabase.from('quiz_attempts').update(payload).eq('id', attemptId);
        } else {
          await supabase.from('quiz_attempts').insert(payload);
        }
      }
    }

    if (profile && user?.id) {
      const { error: updateErr } = await supabase.from('profiles').update({
        xp: (profile.xp || 0) + earnedXp,
        coins: (profile.coins || 0) + Math.round(earnedXp / 3),
      }).eq('id', profile.id);
      if (!updateErr) refreshProfile();
    }
  };

  const handleStartArena = async () => {
    try {
      const elem = document.documentElement as any;
      const req = elem.requestFullscreen || elem.webkitRequestFullscreen || elem.mozRequestFullScreen || elem.msRequestFullscreen;
      if (req && !document.fullscreenElement) await req.call(elem);
    } catch (e) {
      console.warn('Could not enter fullscreen:', e);
    }

    // Immediately log an initial attempt in Supabase so refreshing or closing tab locks the attempt
    if (user?.id && quiz?.id && quiz.id !== 'demo-live-quiz') {
      try {
        const { data: inserted } = await supabase
          .from('quiz_attempts')
          .insert({
            student_id: user.id,
            quiz_id: quiz.id,
            score: 0,
            answers: [],
            time_taken: 1,
            xp_earned: 0,
            coins_earned: 0,
          })
          .select('id')
          .single();

        if (inserted?.id) {
          setAttemptId(inserted.id);
        }
      } catch (err) {
        console.warn('Attempt initialization notice:', err);
      }
    }

    setStarted(true);
  };

  if (loading) return <div className="min-h-screen bg-[#080915] flex items-center justify-center text-white font-medium">Loading Arena...</div>;

  if (error) return (
    <div className="min-h-screen bg-[#080915] flex flex-col items-center justify-center p-4 text-white">
      <XCircle size={48} className="text-rose-500 mb-4" />
      <h1 className="text-xl font-bold mb-2 !text-white" style={{ color: '#ffffff' }}>Access Denied</h1>
      <p className="text-slate-300 mb-6 text-center max-w-md">{error}</p>
      <button onClick={handleReturnToDashboard} className="px-6 py-2.5 bg-white/10 rounded-xl hover:bg-white/20 transition-colors text-white font-semibold cursor-pointer">
        Return to Command Center
      </button>
    </div>
  );

  const currentQ = questions[currentIndex];
  const formatTime = (secs: number) => `${Math.floor(secs / 60)}:${(secs % 60).toString().padStart(2, '0')}`;
  const answeredCount = Object.keys(selectedAnswers).length;

  const getQStatus = (idx: number) => {
    const q = questions[idx];
    if (!q) return 'unanswered';
    if (markedForReview.has(idx)) return 'marked';
    if (selectedAnswers[q.id] !== undefined) return 'answered';
    return 'unanswered';
  };

  return (
    <ProctoringGuard isActive={started && !finished} maxWarnings={2} onDisqualify={() => submitQuiz()}>
      <div className="min-h-screen bg-[#080915] text-white flex flex-col relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-purple-500/10 pointer-events-none" />

        {!started && !finished ? (
          // ── Waiting Room / Lobby ──────────────────────────────────────────
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex-1 flex items-center justify-center relative z-10 p-4">
            <div className="p-8 max-w-lg w-full text-center border border-cyan-500/30 bg-slate-900/90 backdrop-blur-md rounded-2xl shadow-2xl">
              <div className="w-16 h-16 bg-cyan-500/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-cyan-500/30">
                <Zap size={32} className="text-cyan-400 animate-pulse" />
              </div>

              {/* Explicit white title override */}
              <h1 className="text-2xl font-bold mb-2 !text-white tracking-wide" style={{ color: '#ffffff' }}>
                {quiz.title}
              </h1>
              <p className="text-sm text-slate-300 font-medium mb-6">{questions.length} Questions • {quiz.duration} Minutes</p>

              <div className="space-y-3 mb-6 text-left text-sm bg-white/5 p-4 rounded-xl border border-white/10">
                <div className="flex justify-between">
                  <span className="text-slate-300 font-medium">Passing Score:</span>
                  <span className="font-bold text-cyan-400">{quiz.passing_score}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-300 font-medium">Category:</span>
                  <span className="capitalize text-white font-medium">{quiz.category}</span>
                </div>
              </div>

              <div className="mb-6 p-4 text-left rounded-xl bg-emerald-950/40 border border-emerald-500/40 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                  <ShieldCheck size={16} /> Anti-Cheat & Proctoring Enabled
                </div>
                <ul className="text-xs text-slate-200 space-y-1.5 list-disc pl-4">
                  <li><strong>Forced Fullscreen Mode:</strong> Test must be taken in full screen.</li>
                  <li><strong>Tab & Focus Monitoring:</strong> Switching tabs issues warnings (Max 2).</li>
                  <li><strong>Security Lock:</strong> Copy, paste, right-click and dev tools are blocked.</li>
                </ul>
              </div>

              <button onClick={handleStartArena} className="w-full py-4 bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-500 rounded-xl font-bold text-lg text-white hover:shadow-lg hover:shadow-cyan-500/25 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer">
                <Lock size={18} /> ENTER PROCTORED ARENA
              </button>
            </div>
          </motion.div>

        ) : !finished ? (
          // ── Active Quiz ───────────────────────────────────────────────────
          <div className="flex-1 flex flex-col relative z-10 min-h-screen">

            {/* ── Fixed Top Bar ── */}
            <div className="flex items-center justify-between px-6 py-3 border-b border-white/10 bg-[#080915]/90 backdrop-blur-md sticky top-0 z-20">
              <div className="flex items-center gap-4 max-w-7xl mx-auto w-full justify-between">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">
                    Q {currentIndex + 1} <span className="text-slate-500">/ {questions.length}</span>
                  </span>
                  <div className="hidden sm:block w-36 h-1.5 bg-white/10 rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-400"
                      animate={{ width: `${(answeredCount / questions.length) * 100}%` }}
                      transition={{ type: 'spring', stiffness: 120 }}
                    />
                  </div>
                  <span className="text-xs text-slate-300 font-medium">{answeredCount} of {questions.length} answered</span>
                </div>

                <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full font-mono font-bold text-sm border transition-all ${
                  timeLeft < 60
                    ? 'bg-rose-500/20 border-rose-500/40 text-rose-400 animate-pulse'
                    : timeLeft < 300
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-400'
                    : 'bg-cyan-500/10 border-cyan-500/20 text-cyan-400'
                }`}>
                  <Clock size={14} /> {formatTime(timeLeft)}
                </div>
              </div>
            </div>

            {/* ── Main Content: Centered Layout ── */}
            <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col lg:flex-row gap-6 p-4 md:p-8">

              {/* Question Area */}
              <div className="flex-1 flex flex-col justify-between bg-slate-900/60 border border-white/10 rounded-2xl p-6 md:p-8 backdrop-blur-md">
                <div>
                  {/* Header Row */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2">
                      <span className="w-8 h-8 flex items-center justify-center rounded-full bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 text-xs font-bold">
                        {currentIndex + 1}
                      </span>
                      <span className="text-xs text-slate-300 font-medium capitalize bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
                        {questions[currentIndex]?.difficulty ?? 'Medium'}
                      </span>
                    </div>
                    <button
                      onClick={() => toggleMark(currentIndex)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-full border transition-all ${
                        markedForReview.has(currentIndex)
                          ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 shadow-sm shadow-amber-500/20'
                          : 'bg-white/5 border-white/10 text-slate-300 hover:text-amber-400 hover:border-amber-500/30'
                      }`}>
                      <Flag size={12} />
                      {markedForReview.has(currentIndex) ? 'Marked for Review' : 'Mark for Review'}
                    </button>
                  </div>

                  {/* Question Text */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentIndex}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.15 }}
                    >
                      <h2 className="text-xl md:text-2xl font-semibold leading-relaxed !text-white mb-8" style={{ color: '#ffffff' }}>
                        {currentQ?.text}
                      </h2>

                      {/* Options */}
                      <div className="space-y-3">
                        {currentQ?.options?.map((opt: string, i: number) => {
                          const isSelected = selectedAnswers[currentQ.id] === i;
                          return (
                            <button
                              key={i}
                              onClick={() => handleSelect(currentQ.id, i, currentIndex)}
                              className={`w-full text-left flex items-center gap-4 px-5 py-4 rounded-xl border transition-all duration-150 group cursor-pointer ${
                                isSelected
                                  ? 'bg-cyan-500/15 border-cyan-500/80 text-white shadow-md shadow-cyan-500/10'
                                  : 'bg-white/[0.04] border-white/[0.08] text-slate-200 hover:bg-white/[0.08] hover:border-white/20'
                              }`}
                            >
                              <span className={`w-8 h-8 flex items-center justify-center rounded-full border text-xs font-bold shrink-0 transition-all ${
                                isSelected
                                  ? 'bg-cyan-500 border-cyan-500 text-white'
                                  : 'border-white/20 text-slate-300 group-hover:border-white/40 group-hover:text-white'
                              }`}>
                                {String.fromCharCode(65 + i)}
                              </span>
                              <span className={`text-base flex-1 ${isSelected ? 'font-semibold text-white' : 'text-slate-100'}`}>
                                {opt}
                              </span>
                              {isSelected && <CheckCircle2 size={18} className="text-cyan-400 shrink-0" />}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Footer Controls */}
                <div className="flex justify-between items-center mt-10 pt-6 border-t border-white/10">
                  <button
                    onClick={() => setCurrentIndex(i => Math.max(0, i - 1))}
                    disabled={currentIndex === 0}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/10 bg-white/5 text-sm font-medium text-slate-300 hover:bg-white/10 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  >
                    <ChevronLeft size={16} /> Previous
                  </button>
                  {currentIndex === questions.length - 1 ? (
                    <button onClick={() => setShowSubmitModal(true)} className="flex items-center gap-2 px-8 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 font-bold text-sm text-white hover:shadow-xl hover:shadow-emerald-500/30 transition-all hover:-translate-y-0.5 cursor-pointer">
                      <SendHorizonal size={16} /> Submit Quiz
                    </button>
                  ) : (
                    <button onClick={() => setCurrentIndex(i => Math.min(questions.length - 1, i + 1))} className="flex items-center gap-2 px-8 py-2.5 rounded-xl bg-cyan-500 font-bold text-sm text-white hover:bg-cyan-400 transition-all hover:-translate-y-0.5 cursor-pointer">
                      Next <ArrowRight size={16} />
                    </button>
                  )}
                </div>
              </div>

              {/* Question Navigator Panel */}
              <div className="w-full lg:w-80 shrink-0 bg-slate-900/60 border border-white/10 rounded-2xl p-6 backdrop-blur-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
                    <span className="text-xs font-bold uppercase tracking-widest text-slate-300">Question Navigator</span>
                    <span className="text-xs font-semibold text-cyan-400">{answeredCount}/{questions.length}</span>
                  </div>

                  {/* Grid */}
                  <div className="grid grid-cols-5 gap-2 mb-6">
                    {questions.map((q, idx) => {
                      const status = getQStatus(idx);
                      const isCurrent = idx === currentIndex;
                      let style: React.CSSProperties = { background: 'rgba(255,255,255,0.05)', borderColor: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.6)' };
                      if (isCurrent) style = { background: '#06B6D4', borderColor: '#06B6D4', color: 'white', boxShadow: '0 0 12px rgba(6,182,212,0.4)' };
                      else if (status === 'marked') style = { background: 'rgba(245,158,11,0.25)', borderColor: '#F59E0B', color: '#FCD34D' };
                      else if (status === 'answered') style = { background: 'rgba(34,197,94,0.25)', borderColor: '#22C55E', color: '#4ADE80' };
                      return (
                        <button key={idx} onClick={() => setCurrentIndex(idx)}
                          className="aspect-square flex items-center justify-center text-xs font-bold rounded-xl border transition-all hover:scale-105 cursor-pointer"
                          style={style}>
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  {/* Color Legend */}
                  <div className="space-y-2.5 p-3.5 rounded-xl bg-white/[0.04] border border-white/10 mb-6">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Color Key Legend</p>
                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-md bg-cyan-500 border border-cyan-400 shrink-0" />
                        <span className="text-slate-200">Current</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-md bg-emerald-500/40 border border-emerald-500 shrink-0" />
                        <span className="text-slate-200">Answered</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-md bg-amber-500/40 border border-amber-500 shrink-0" />
                        <span className="text-slate-200">Marked</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-md bg-white/10 border border-white/20 shrink-0" />
                        <span className="text-slate-300">Unanswered</span>
                      </div>
                    </div>
                  </div>

                  {/* Summary Stats */}
                  <div className="space-y-2 p-3.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300 font-medium">Answered</span>
                      <span className="font-bold text-emerald-400">{answeredCount}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300 font-medium">Remaining</span>
                      <span className="font-bold text-rose-400">{questions.length - answeredCount}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300 font-medium">Marked for Review</span>
                      <span className="font-bold text-amber-400">{markedForReview.size}</span>
                    </div>
                  </div>
                </div>

                <button onClick={() => setShowSubmitModal(true)} className="w-full mt-6 py-3 flex items-center justify-center gap-2 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 text-white hover:shadow-lg hover:shadow-emerald-500/25 transition-all hover:-translate-y-0.5 cursor-pointer">
                  <SendHorizonal size={14} /> Submit All Answers
                </button>
              </div>

            </div>

            {/* ── Submit Warning Confirmation Modal ── */}
            <AnimatePresence>
              {showSubmitModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className="bg-slate-900 border border-cyan-500/30 p-6 md:p-8 rounded-2xl max-w-md w-full text-center shadow-2xl relative z-10"
                  >
                    <div className="w-14 h-14 bg-amber-500/20 border border-amber-500/40 rounded-full flex items-center justify-center mx-auto mb-4 text-amber-400">
                      <AlertTriangle size={28} />
                    </div>

                    <h3 className="text-xl font-bold mb-2 !text-white" style={{ color: '#ffffff' }}>
                      Submit Assessment?
                    </h3>
                    <p className="text-xs text-slate-300 mb-6 leading-relaxed">
                      Are you sure you want to finish and submit your test? Once submitted, your score will be calculated and you cannot modify your answers.
                    </p>

                    {/* Stats summary badge row */}
                    <div className="grid grid-cols-3 gap-2.5 mb-6 p-3 bg-white/5 border border-white/10 rounded-xl text-xs">
                      <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                        <div className="font-bold text-emerald-400 text-base">{answeredCount}</div>
                        <div className="text-[10px] text-slate-300">Answered</div>
                      </div>
                      <div className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20">
                        <div className="font-bold text-rose-400 text-base">{questions.length - answeredCount}</div>
                        <div className="text-[10px] text-slate-300">Unanswered</div>
                      </div>
                      <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20">
                        <div className="font-bold text-amber-400 text-base">{markedForReview.size}</div>
                        <div className="text-[10px] text-slate-300">For Review</div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3">
                      <button
                        onClick={() => setShowSubmitModal(false)}
                        className="flex-1 py-3 px-4 rounded-xl border border-white/20 bg-white/5 hover:bg-white/10 text-white font-semibold text-xs transition-all cursor-pointer"
                      >
                        Continue Test
                      </button>
                      <button
                        onClick={() => submitQuiz()}
                        className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 text-white font-bold text-xs shadow-lg shadow-emerald-500/25 hover:brightness-110 transition-all cursor-pointer"
                      >
                        Yes, Submit Test
                      </button>
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>

          </div>


        ) : (
          // ── Results Screen ────────────────────────────────────────────────
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 flex items-center justify-center relative z-10 p-4">
            <div className="p-10 max-w-lg w-full text-center border border-white/10 bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-xl">
              <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6 shadow-2xl ${score >= (quiz?.passing_score || 60) ? 'bg-gradient-to-br from-emerald-400 to-cyan-400 shadow-emerald-500/30' : 'bg-gradient-to-br from-rose-400 to-orange-400 shadow-rose-500/30'}`}>
                <span className="text-4xl font-bold !text-white" style={{ color: '#ffffff' }}>{score}%</span>
              </div>
              <h1 className="text-3xl font-bold mb-2 !text-white" style={{ color: '#ffffff' }}>
                {score >= (quiz?.passing_score || 60) ? 'Victory!' : 'Keep Practicing'}
              </h1>
              <p className="text-slate-300 mb-8">{score >= (quiz?.passing_score || 60) ? 'You crushed the live arena.' : 'Review your mistakes and try again.'}</p>

              <div className="grid grid-cols-3 gap-3 mb-8">
                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                  <CheckCircle2 size={18} className="text-emerald-400 mx-auto mb-2" />
                  <div className="text-xl font-bold text-white">{Math.round((score / 100) * questions.length)}</div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">Correct</div>
                </div>
                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                  <Zap size={18} className="text-amber-400 mx-auto mb-2" />
                  <div className="text-xl font-bold text-white">+{xpEarned}</div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">XP Earned</div>
                </div>
                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                  <Clock size={18} className="text-purple-400 mx-auto mb-2" />
                  <div className="text-xl font-bold text-white">{formatTime(Math.max(0, ((quiz?.duration || 15) * 60) - timeLeft))}</div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-widest mt-1">Time Taken</div>
                </div>
              </div>

              <button
                onClick={handleReturnToDashboard}
                className="w-full py-4 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all flex items-center justify-center gap-2 text-white cursor-pointer">
                Return to Command Center
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </ProctoringGuard>
  );
}
