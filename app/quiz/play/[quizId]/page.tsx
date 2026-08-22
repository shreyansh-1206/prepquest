'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Clock, Star, Coins, Zap, Trophy, RotateCcw, Home, Play, CheckCircle2, XCircle, Flag, SendHorizonal, ChevronLeft, ChevronRight, RotateCcw as RestoreIcon } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';
import { createClient } from '@/lib/supabase/client';
import { submitQuizAttempt } from '@/lib/actions/quiz';
import type { Quiz, Question, AnswerRecord } from '@/lib/supabase/types';
import Link from 'next/link';
import { ProctoringGuard } from '@/components/proctoring/ProctoringGuard';
import { QuizNavigatorPalette } from '@/components/quiz/QuizNavigatorPalette';
import { saveDraft, loadDraft, clearDraft } from '@/lib/hooks/useQuizDraft';

export default function QuizPlayPage() {
  const params = useParams();
  const router = useRouter();
  const quizId = params.quizId as string;
  const { addXP, addCoins, refreshProfile } = useUser();
  const supabase = createClient();

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentQ, setCurrentQ] = useState(0);
  // Non-adaptive free-nav state
  const [selectedAnswers, setSelectedAnswers] = useState<(number|null)[]>([]);
  const [markedForReview, setMarkedForReview] = useState<Set<number>>(new Set());
  const [showRestorePrompt, setShowRestorePrompt] = useState(false);
  // Adaptive compat
  const [selected, setSelected] = useState<number | null>(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [streak, setStreak] = useState(0);
  const [done, setDone] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [showXPPopup, setShowXPPopup] = useState(false);
  const [popupXP, setPopupXP] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [started, setStarted] = useState(false);
  const [timerMode, setTimerMode] = useState<'overall' | 'per_question'>('overall');
  const [timerValue, setTimerValue] = useState(30);
  const [isAdaptive, setIsAdaptive] = useState(false);
  const [usedIndices, setUsedIndices] = useState<Set<number>>(new Set());
  const [consecutiveWrong, setConsecutiveWrong] = useState(0);
  const [questionsAnsweredCount, setQuestionsAnsweredCount] = useState(0);
  const answersRef = useRef<AnswerRecord[]>([]);
  const startTimeRef = useRef(Date.now());

  useEffect(() => {
    async function load() {
      setLoading(true);
      const { data: dbQuiz } = await supabase.from('quizzes').select('*').eq('id', quizId).single();
      let loadedQuestions: Question[] = [];
      if (dbQuiz) {
        setQuiz(dbQuiz as Quiz);
        setIsAdaptive(dbQuiz.category === 'adaptive_quiz');
        const { data: qLinks } = await supabase.from('quiz_questions').select('question_id, sort_order').eq('quiz_id', quizId).order('sort_order');
        if (qLinks && qLinks.length > 0) {
          const ids = qLinks.map(l => l.question_id);
          const { data: qs } = await supabase.from('questions').select('*').in('id', ids);
          if (qs) {
            let fetched = ids.map(id => qs.find(q => q.id === id)!).filter(Boolean) as Question[];
            loadedQuestions = dbQuiz.category === 'adaptive_quiz' ? fetched : fetched.sort(() => 0.5 - Math.random()).slice(0, 10);
          }
        }
      }
      setQuestions(loadedQuestions);
      const blank = new Array(loadedQuestions.length).fill(null);
      setSelectedAnswers(blank);
      if (dbQuiz?.category === 'adaptive_quiz' && loadedQuestions.length > 0) {
        let startIdx = loadedQuestions.findIndex(q => q.difficulty === 'medium');
        if (startIdx === -1) startIdx = 0;
        setCurrentQ(startIdx);
        setUsedIndices(new Set([startIdx]));
      } else {
        setCurrentQ(0);
        setUsedIndices(new Set([0]));
        if (dbQuiz?.category !== 'adaptive_quiz') {
          const d = loadDraft(quizId, loadedQuestions.length);
          if (d) setShowRestorePrompt(true);
        }
      }
      setLoading(false);
    }
    load();
  }, [quizId]);

  // Auto-save draft (non-adaptive only)
  useEffect(() => {
    if (!started || isAdaptive || done || questions.length === 0) return;
    saveDraft({ quizId, selectedAnswers, markedForReview: Array.from(markedForReview), timeLeft, ts: Date.now() });
  }, [selectedAnswers, markedForReview, timeLeft, started, isAdaptive, done]);

  const handleRestoreDraft = () => {
    const d = loadDraft(quizId, questions.length);
    if (d) { setSelectedAnswers(d.selectedAnswers); setMarkedForReview(new Set(d.markedForReview)); if (timerMode === 'overall') setTimeLeft(d.timeLeft); }
    setShowRestorePrompt(false);
  };
  const handleDismissDraft = () => { clearDraft(quizId); setShowRestorePrompt(false); };
  const handleSelectAnswer = (qi: number, oi: number) => {
    if (done || submitting) return;
    setSelectedAnswers(p => { const n = [...p]; n[qi] = oi; return n; });
    setMarkedForReview(p => { const n = new Set(p); n.delete(qi); return n; });
  };
  const toggleMark = (qi: number) => setMarkedForReview(p => { const n = new Set(p); if (n.has(qi)) n.delete(qi); else n.add(qi); return n; });
  const handleSubmitAll = async (force = false) => {
    const unanswered = selectedAnswers.filter(a => a === null).length;
    if (!force && unanswered > 0 && !window.confirm(`${unanswered} question(s) unanswered. Submit anyway?`)) return;
    setSubmitting(true);
    const fa: AnswerRecord[] = questions.map((q, i) => ({ question_id: q.id, selected: selectedAnswers[i] ?? -1, correct: q.correct_answer, is_correct: selectedAnswers[i] === q.correct_answer }));
    answersRef.current = fa;
    setScore(fa.filter(a => a.is_correct).length);
    await submitQuizAttempt({ quizId, answers: fa, timeTaken: Math.floor((Date.now() - startTimeRef.current) / 1000) });
    clearDraft(quizId);
    addXP(xpEarned); addCoins(coinsEarned); await refreshProfile();
    setDone(true); setSubmitting(false);
  };

  useEffect(() => {
    if (!started || done || loading) return;
    if (isAdaptive && answered) return;
    if (timeLeft <= 0) {
      if (isAdaptive) handleAnswer(-1); else handleSubmitAll(true);
      return;
    }
    const t = setTimeout(() => setTimeLeft(tl => tl - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, done, answered, loading, started, timerMode, isAdaptive]);

  const startGame = async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (e) {
      console.warn('Fullscreen request failed on start:', e);
    }
    setTimeLeft(timerMode === 'overall' ? timerValue * 60 : timerValue);
    setStarted(true);
    startTimeRef.current = Date.now();
  };

  const handleAnswer = useCallback((optionIdx: number) => {
    if (answered) return;
    setSelected(optionIdx);
    setAnswered(true);
    setQuestionsAnsweredCount(c => c + 1);
    const q = questions[currentQ];
    if (!q) return;
    const isCorrect = optionIdx === q.correct_answer;
    answersRef.current.push({ question_id: q.id, selected: optionIdx, correct: q.correct_answer, is_correct: isCorrect });
    if (isCorrect) {
      setScore(s => s + 1); 
      setStreak(s => s + 1); 
      setConsecutiveWrong(0);
    } else {
      setStreak(0); 
      setConsecutiveWrong(cw => cw + 1);
    }
  }, [answered, currentQ, questions, streak]);

  const getNextAdaptiveQuestion = () => {
    const currentDifficulty = questions[currentQ]?.difficulty || 'medium';
    let targetDifficulty = currentDifficulty;
    const isCorrect = answersRef.current[answersRef.current.length - 1]?.is_correct;
    if (isCorrect) {
      if (currentDifficulty === 'easy') targetDifficulty = 'medium';
      else if (currentDifficulty === 'medium') targetDifficulty = 'hard';
    } else if (consecutiveWrong > 0) {
      if (currentDifficulty === 'hard') targetDifficulty = 'medium';
      else if (currentDifficulty === 'medium') targetDifficulty = 'easy';
    }
    let candidates = questions.map((q, i) => ({ q, i })).filter(({ i, q }) => !usedIndices.has(i) && q.difficulty === targetDifficulty);
    if (candidates.length === 0) candidates = questions.map((q, i) => ({ q, i })).filter(({ i }) => !usedIndices.has(i));
    if (candidates.length > 0) return candidates[Math.floor(Math.random() * candidates.length)].i;
    return -1;
  };

  const nextQuestion = async (forceEnd = false) => {
    let nextIdx = -1;
    const isEnd = forceEnd || (isAdaptive
      ? (questionsAnsweredCount >= Math.min(10, questions.length)) || getNextAdaptiveQuestion() === -1
      : currentQ >= questions.length - 1);
    if (!isEnd) {
      nextIdx = isAdaptive ? getNextAdaptiveQuestion() : currentQ + 1;
      if (nextIdx !== -1) {
        setCurrentQ(nextIdx); setUsedIndices(prev => new Set(prev).add(nextIdx));
        setSelected(null); setAnswered(false);
        if (timerMode === 'per_question') setTimeLeft(timerValue);
        return;
      }
    }
    setSubmitting(true);
    const timeTaken = Math.floor((Date.now() - startTimeRef.current) / 1000);
    await submitQuizAttempt({ quizId, answers: answersRef.current, timeTaken });
    addXP(xpEarned); addCoins(coinsEarned);
    await refreshProfile();
    setDone(true); setSubmitting(false);
  };

  const restartQuiz = () => {
    setDone(false); setScore(0); setXpEarned(0); setCoinsEarned(0); setStreak(0);
    setSelected(null); setAnswered(false); setTimeLeft(30);
    setConsecutiveWrong(0); setQuestionsAnsweredCount(0);
    setSelectedAnswers(new Array(questions.length).fill(null));
    setMarkedForReview(new Set());
    answersRef.current = []; startTimeRef.current = Date.now();
    if (isAdaptive && questions.length > 0) {
      let startIdx = questions.findIndex(q => q.difficulty === 'medium');
      if (startIdx === -1) startIdx = 0;
      setCurrentQ(startIdx); setUsedIndices(new Set([startIdx]));
    } else { setCurrentQ(0); setUsedIndices(new Set([0])); }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return timerMode === 'overall' ? `${m}:${s.toString().padStart(2, '0')}` : `${secs}s`;
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }} />
    </div>
  );

  if (!quiz) return (
    <div className="text-center py-20">
      <p style={{ color: 'var(--color-text-muted)' }}>Quiz not found.</p>
    </div>
  );

  /* ── Pre-game settings ── */
  if (!started) return (
    <div className="max-w-md mx-auto mt-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-2xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-3)', padding: '32px' }}>
        <h1 className="text-xl font-bold mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>{quiz.title}</h1>
        <p className="text-sm mb-5 capitalize" style={{ color: 'var(--color-text-muted)' }}>{questions.length} questions · {quiz.category}</p>
        {showRestorePrompt && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} className="mb-5 p-4 rounded-xl border space-y-3"
            style={{ background: 'rgba(109,93,252,0.06)', borderColor: 'rgba(109,93,252,0.25)' }}>
            <p className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--color-primary)' }}><RestoreIcon size={14} /> Resume previous session?</p>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Unsaved answers found from your last attempt.</p>
            <div className="flex gap-2">
              <button onClick={handleRestoreDraft} className="btn-primary px-4 py-1.5 text-xs flex-1 justify-center">Restore Answers</button>
              <button onClick={handleDismissDraft} className="btn-ghost px-4 py-1.5 text-xs flex-1 justify-center">Start Fresh</button>
            </div>
          </motion.div>
        )}
        <div className="space-y-6 mb-8">
          <div>
            <label className="block text-xs font-semibold mb-3" style={{ color: 'var(--color-text-secondary)' }}>Timer Mode</label>
            <div className="grid grid-cols-2 gap-3">
              {[{ mode: 'overall' as const, label: 'Overall Timer' }, { mode: 'per_question' as const, label: 'Per Question' }].map(({ mode, label }) => (
                <button key={mode} onClick={() => { setTimerMode(mode); setTimerValue(mode === 'overall' ? quiz.duration : 60); }}
                  className="p-3 text-sm font-medium transition-all duration-150" style={{ background: timerMode === mode ? 'var(--color-primary-subtle)' : 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: `1.5px solid ${timerMode === mode ? 'var(--color-primary)' : 'var(--color-border)'}`, color: timerMode === mode ? 'var(--color-primary)' : 'var(--color-text-secondary)' }}>
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-2" style={{ color: 'var(--color-text-secondary)' }}>
              {timerMode === 'overall' ? 'Total minutes' : 'Seconds per question'} — <span style={{ color: 'var(--color-primary)' }}>{timerValue}{timerMode === 'overall' ? 'min' : 's'}</span>
            </label>
            <input type="range" min={timerMode === 'overall' ? 5 : 15} max={timerMode === 'overall' ? 120 : 120} step={timerMode === 'overall' ? 5 : 15}
              value={timerValue} onChange={e => setTimerValue(parseInt(e.target.value))} className="w-full cursor-pointer" style={{ accentColor: 'var(--color-primary)' }} />
          </div>
        </div>
        <button onClick={startGame} className="btn-primary w-full py-3.5 justify-center gap-2" style={{ fontSize: '14px' }}>
          <Play size={16} className="fill-white" /> Start Exam
        </button>
      </motion.div>
    </div>
  );

  /* ── Results screen ── */
  if (done) {
    const totalQs = answersRef.current.length;
    const pct = totalQs > 0 ? Math.round((score / totalQs) * 100) : 0;
    const passed = pct >= (quiz.passing_score ?? 60);
    return (
      <div className="max-w-md mx-auto pt-8">
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-2xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-4)', padding: '40px 32px', textAlign: 'center' }}>
          <div className="text-6xl mb-5">{pct >= 80 ? '🏆' : pct >= 60 ? '⭐' : '💪'}</div>
          <h2 className="text-2xl font-bold mb-2" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>Quiz Complete!</h2>
          <p className="text-sm mb-3 capitalize" style={{ color: 'var(--color-text-muted)' }}>{quiz.title}</p>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold mb-5"
            style={{ background: passed ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', color: passed ? 'var(--color-success)' : 'var(--color-danger)', borderRadius: 'var(--radius-full)', border: `1px solid ${passed ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}` }}>
            {passed ? '✓ Passed' : '✗ Keep Practicing'}
          </span>
          <div className="text-5xl font-bold mb-1 gradient-text">{pct}%</div>
          <p className="text-sm mb-6" style={{ color: 'var(--color-text-muted)' }}>{score}/{totalQs} correct</p>
          <div className="grid grid-cols-2 gap-4 mb-6">
            {[{ icon: Star, label: 'XP Earned', value: `+${xpEarned}`, color: 'var(--color-primary)' }, { icon: Coins, label: 'Coins', value: `+${coinsEarned}`, color: '#B45309' }].map(({ icon: Icon, label, value, color }) => (
              <div key={label} className="p-4" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                <Icon size={18} style={{ color, margin: '0 auto 6px' }} />
                <p className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>{value}</p>
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{label}</p>
              </div>
            ))}
          </div>
          <div className="mb-6 space-y-2 text-left">
            <p className="text-xs font-semibold mb-3" style={{ color: 'var(--color-text-muted)' }}>Answer breakdown</p>
            {answersRef.current.map((ans, i) => (
              <div key={i} className="flex items-center justify-between p-2.5 text-xs font-medium"
                style={{ background: ans.is_correct ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-md)', color: ans.is_correct ? 'var(--color-success)' : 'var(--color-danger)', border: `1px solid ${ans.is_correct ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}` }}>
                <span>Q{i + 1}</span>
                <span className="flex items-center gap-1">
                  {ans.is_correct ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                  {ans.is_correct ? 'Correct' : 'Wrong'}
                </span>
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-2">
            <Link href={`/quiz/play/${quizId}/leaderboard`}>
              <button className="btn-ghost w-full justify-center gap-2"><Trophy size={15} /> View Leaderboard</button>
            </Link>
            <button onClick={restartQuiz} className="btn-primary w-full justify-center gap-2"><RotateCcw size={15} /> Play Again</button>
            <Link href="/quiz"><button className="btn-ghost w-full justify-center gap-2"><Home size={15} /> Back to Quizzes</button></Link>
          </div>
        </motion.div>
      </div>
    );
  }

  /* ── Active game ── */
  const q = questions[currentQ];
  if (!q) return null;
  const totalQsCount = isAdaptive ? Math.min(10, questions.length) : questions.length;
  const currentQNum = isAdaptive ? questionsAnsweredCount + (answered ? 0 : 1) : currentQ + 1;
  const timerDanger = timeLeft < (timerMode === 'overall' ? 30 : 10);
  const answeredCount = selectedAnswers.filter(a => a !== null).length;

  /* Non-adaptive: free navigation + palette */
  if (!isAdaptive) {
    const curSel = selectedAnswers[currentQ];
    return (
      <ProctoringGuard isActive={started && !done} maxWarnings={1} onDisqualify={() => handleSubmitAll(true)}>
        <div className="max-w-5xl mx-auto pt-4 flex flex-col lg:flex-row gap-6 pb-20">
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => { if (window.confirm('Exit? Progress is auto-saved.')) router.push('/quiz'); }} className="flex items-center gap-1.5 text-sm cursor-pointer" style={{ color: 'var(--color-text-muted)' }}><ArrowLeft size={15} /> Exit</button>
              <div className="flex items-center gap-2 px-3 py-2" style={{ background: timerDanger ? 'rgba(239,68,68,0.1)' : 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: `1.5px solid ${timerDanger ? 'rgba(239,68,68,0.3)' : 'var(--color-border)'}` }}>
                <Clock size={14} style={{ color: timerDanger ? 'var(--color-danger)' : 'var(--color-text-muted)' }} />
                <span className="text-sm font-bold font-mono" style={{ color: timerDanger ? 'var(--color-danger)' : 'var(--color-text-primary)' }}>{formatTime(timeLeft)}</span>
              </div>
              <span className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>{answeredCount}/{totalQsCount} answered</span>
            </div>
            <div className="mb-5 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-secondary)' }}>
              <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))' }} animate={{ width: `${(answeredCount / totalQsCount) * 100}%` }} />
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={currentQ} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.18 }}>
                <div className="p-6 mb-4" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold px-2.5 py-1 capitalize" style={{ background: q.difficulty === 'easy' ? 'rgba(34,197,94,0.08)' : q.difficulty === 'medium' ? 'rgba(245,158,11,0.08)' : 'rgba(239,68,68,0.08)', color: q.difficulty === 'easy' ? 'var(--color-success)' : q.difficulty === 'medium' ? '#B45309' : 'var(--color-danger)', borderRadius: 'var(--radius-full)' }}>{q.difficulty}</span>
                      <span className="text-xs font-semibold" style={{ color: 'var(--color-text-muted)' }}>Q{currentQ + 1}</span>
                    </div>
                    <button onClick={() => toggleMark(currentQ)} className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer" style={{ background: markedForReview.has(currentQ) ? 'rgba(245,158,11,0.1)' : 'var(--color-surface-secondary)', borderRadius: 'var(--radius-md)', border: `1px solid ${markedForReview.has(currentQ) ? 'rgba(245,158,11,0.4)' : 'var(--color-border)'}`, color: markedForReview.has(currentQ) ? '#B45309' : 'var(--color-text-muted)' }}>
                      <Flag size={12} /> {markedForReview.has(currentQ) ? 'Marked' : 'Mark for Review'}
                    </button>
                  </div>
                  <h2 className="text-base font-semibold leading-relaxed mb-5" style={{ color: 'var(--color-text-primary)' }}>{q.text}</h2>
                  <div className="space-y-2.5">
                    {q.options.map((opt, oi) => {
                      const isSel = curSel === oi;
                      return (
                        <button key={oi} onClick={() => handleSelectAnswer(currentQ, oi)}
                          className="w-full text-left p-3.5 flex items-center gap-3 transition-all duration-150"
                          style={{ background: isSel ? 'var(--color-primary-subtle)' : 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: `1.5px solid ${isSel ? 'var(--color-primary)' : 'var(--color-border)'}`, color: isSel ? 'var(--color-primary)' : 'var(--color-text-primary)' }}>
                          <span className="w-6 h-6 flex-shrink-0 flex items-center justify-center text-xs font-bold text-white" style={{ background: isSel ? 'var(--color-primary)' : 'var(--color-border)', borderRadius: 'var(--radius-full)' }}>{String.fromCharCode(65 + oi)}</span>
                          <span className="flex-1 text-sm font-medium">{opt}</span>
                          {isSel && <CheckCircle2 size={15} style={{ color: 'var(--color-primary)', flexShrink: 0 }} />}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setCurrentQ(i => Math.max(0, i - 1))} disabled={currentQ === 0} className="btn-ghost flex-1 justify-center gap-2 disabled:opacity-40"><ChevronLeft size={15} /> Previous</button>
                  {currentQ < questions.length - 1
                    ? <button onClick={() => setCurrentQ(i => i + 1)} className="btn-primary flex-1 justify-center gap-2">Next <ChevronRight size={15} /></button>
                    : <button onClick={() => handleSubmitAll()} disabled={submitting} className="btn-primary flex-1 justify-center gap-2">{submitting ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><SendHorizonal size={15} /> Submit All</>}</button>}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
          <QuizNavigatorPalette questions={questions} selectedAnswers={selectedAnswers} markedForReview={markedForReview} currentQ={currentQ} submitting={submitting} onJump={setCurrentQ} onToggleMark={toggleMark} onSubmit={() => handleSubmitAll()} />
        </div>
      </ProctoringGuard>
    );
  }

  /* ── Adaptive: legacy sequential flow ── */
  return (
    <ProctoringGuard isActive={started && !done} maxWarnings={1} onDisqualify={() => nextQuestion(true)}>
      <div className="max-w-2xl mx-auto pt-4 relative">
        {/* XP Popup */}
        <AnimatePresence>
          {showXPPopup && (
            <motion.div initial={{ opacity: 0, y: 0, scale: 0.8 }} animate={{ opacity: 1, y: -40, scale: 1 }} exit={{ opacity: 0, y: -80 }}
              className="fixed top-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2 text-white font-bold"
              style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-full)', boxShadow: 'var(--shadow-primary)' }}>
              <Star size={16} />+{popupXP} XP{streak >= 3 && ' 🔥 2x!'}
            </motion.div>
          )}
        </AnimatePresence>

        {/* HUD */}
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => {
              if (started && !done) {
                if (window.confirm('Exiting now will submit your current test attempt. Are you sure you want to exit?')) {
                  nextQuestion(true);
                }
              } else {
                router.push('/quiz');
              }
            }}
            className="flex items-center gap-1.5 text-sm transition-colors cursor-pointer"
            style={{ color: 'var(--color-text-muted)' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--color-primary)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-muted)'}
          >
            <ArrowLeft size={15} /> Exit Test
          </button>
          <div className="flex items-center gap-2 px-3 py-2" style={{ background: timerDanger ? 'rgba(239,68,68,0.1)' : 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: `1.5px solid ${timerDanger ? 'rgba(239,68,68,0.3)' : 'var(--color-border)'}` }}>
            <Clock size={14} style={{ color: timerDanger ? 'var(--color-danger)' : 'var(--color-text-muted)' }} />
            <span className="text-sm font-bold font-mono" style={{ color: timerDanger ? 'var(--color-danger)' : 'var(--color-text-primary)' }}>{formatTime(timeLeft)}</span>
          </div>
          <span className="text-xs font-medium" style={{ color: 'var(--color-text-muted)' }}>{currentQNum}/{totalQsCount}</span>
        </div>

        {/* Progress */}
        <div className="mb-5">
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-secondary)' }}>
            <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))' }}
              animate={{ width: `${(currentQNum / totalQsCount) * 100}%` }} />
          </div>
        </div>

        {/* Streak */}
        {streak >= 2 && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex justify-center mb-4">
            <div className="flex items-center gap-1.5 px-3 py-1.5" style={{ background: 'rgba(245,158,11,0.1)', borderRadius: 'var(--radius-full)', border: '1px solid rgba(245,158,11,0.25)' }}>
              <Zap size={14} style={{ color: '#B45309' }} />
              <span className="text-sm font-semibold" style={{ color: '#B45309' }}>{streak} Streak{streak >= 3 ? ' · 2× XP!' : ''}</span>
            </div>
          </motion.div>
        )}

        {/* Question card */}
        <AnimatePresence mode="wait">
          <motion.div key={currentQ} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.2 }}>
            <div className="p-6 mb-4" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold px-2.5 py-1 capitalize" style={{
                  background: q.difficulty === 'easy' ? 'rgba(34,197,94,0.08)' : q.difficulty === 'medium' ? 'rgba(245,158,11,0.08)' : 'rgba(239,68,68,0.08)',
                  color: q.difficulty === 'easy' ? 'var(--color-success)' : q.difficulty === 'medium' ? '#B45309' : 'var(--color-danger)',
                  borderRadius: 'var(--radius-full)',
                }}>{q.difficulty}</span>
                <span className="text-xs capitalize" style={{ color: 'var(--color-text-muted)' }}>{q.category}</span>
              </div>
              <h2 className="text-base font-semibold leading-relaxed mb-5" style={{ color: 'var(--color-text-primary)' }}>{q.text}</h2>
              <div className="space-y-2.5">
                {q.options.map((opt, oi) => {
                  const isSelected = selected === oi;
                  const isCorrect = oi === q.correct_answer;
                  let bg = 'var(--color-surface-secondary)', border = 'var(--color-border)', color = 'var(--color-text-primary)', labelBg = 'var(--color-border)';
                  if (isSelected && !answered) { bg = 'var(--color-primary-subtle)'; border = 'var(--color-primary)'; color = 'var(--color-primary)'; labelBg = 'var(--color-primary)'; }
                  if (answered && isCorrect) { bg = 'rgba(34,197,94,0.08)'; border = 'var(--color-success)'; color = 'var(--color-success)'; labelBg = 'var(--color-success)'; }
                  if (answered && isSelected && !isCorrect) { bg = 'rgba(239,68,68,0.08)'; border = 'var(--color-danger)'; color = 'var(--color-danger)'; labelBg = 'var(--color-danger)'; }
                  return (
                    <button key={oi} onClick={() => handleAnswer(oi)} disabled={answered}
                      className="w-full text-left p-3.5 flex items-center gap-3 transition-all duration-150"
                      style={{ background: bg, borderRadius: 'var(--radius-lg)', border: `1.5px solid ${border}`, color }}>
                      <span className="w-6 h-6 flex-shrink-0 flex items-center justify-center text-xs font-bold text-white" style={{ background: (isSelected && !answered) || (answered && (isCorrect || (isSelected && !isCorrect))) ? labelBg : 'var(--color-border)', borderRadius: 'var(--radius-full)' }}>
                        {String.fromCharCode(65 + oi)}
                      </span>
                      <span className="flex-1 text-sm font-medium">{opt}</span>
                      {answered && isCorrect && <CheckCircle2 size={15} style={{ color: 'var(--color-success)', flexShrink: 0 }} />}
                      {answered && isSelected && !isCorrect && <XCircle size={15} style={{ color: 'var(--color-danger)', flexShrink: 0 }} />}
                    </button>
                  );
                })}
              </div>
              {answered && q.explanation && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 p-4"
                  style={{ background: 'rgba(245,158,11,0.08)', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(245,158,11,0.2)' }}>
                  <p className="text-sm leading-relaxed" style={{ color: '#B45309' }}>💡 <strong>Explanation:</strong> {q.explanation}</p>
                </motion.div>
              )}
            </div>
            {answered && (
              <motion.button initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} onClick={() => nextQuestion()} disabled={submitting}
                className="btn-primary w-full py-3.5 justify-center gap-2">
                {submitting ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> :
                  (isAdaptive ? questionsAnsweredCount < Math.min(10, questions.length) : currentQ < questions.length - 1) ? 'Next Question →' : 'See Results 🏆'}
              </motion.button>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </ProctoringGuard>
  );
}
