'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Clock, Star, Coins, Zap, Trophy, RotateCcw, Home, BookOpen } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useUser } from '@/lib/context/UserContext';
import { createClient } from '@/lib/supabase/client';
import { submitQuizAttempt } from '@/lib/actions/quiz';
import type { Quiz, Question, AnswerRecord } from '@/lib/supabase/types';
import Link from 'next/link';
// Fallback to mock data if DB has no questions yet
import { quizzes as mockQuizzes, getQuizQuestions as getMockQuestions } from '@/lib/mock-data/questions';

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
  
  // Adaptive state
  const [isAdaptive, setIsAdaptive] = useState(false);
  const [usedIndices, setUsedIndices] = useState<Set<number>>(new Set());
  const [consecutiveWrong, setConsecutiveWrong] = useState(0);
  const [questionsAnsweredCount, setQuestionsAnsweredCount] = useState(0);
  
  const answersRef = useRef<AnswerRecord[]>([]);
  const startTimeRef = useRef(Date.now());

  // Load quiz + questions from Supabase, fallback to mock data
  useEffect(() => {
    async function load() {
      setLoading(true);
      // Try Supabase first
      const { data: dbQuiz } = await supabase
        .from('quizzes')
        .select('*')
        .eq('id', quizId)
        .single();

      let loadedQuestions: Question[] = [];
      let loadedQuiz = dbQuiz as Quiz;

      if (dbQuiz) {
        setQuiz(dbQuiz as Quiz);
        setIsAdaptive(dbQuiz.category === 'adaptive_quiz');
        // Fetch linked questions
        const { data: qLinks } = await supabase
          .from('quiz_questions')
          .select('question_id, sort_order')
          .eq('quiz_id', quizId)
          .order('sort_order');

        if (qLinks && qLinks.length > 0) {
          const ids = qLinks.map(l => l.question_id);
          const { data: qs } = await supabase.from('questions').select('*').in('id', ids);
          if (qs) {
            // Re-sort by quiz_questions order
            loadedQuestions = ids.map(id => qs.find(q => q.id === id)!).filter(Boolean) as Question[];
          }
        }
      } else {
        // Fallback: use mock data
        const mockQ = mockQuizzes.find(q => q.id === quizId);
        if (mockQ) {
          loadedQuiz = { ...mockQ, xp_reward: mockQ.xpReward, coin_reward: mockQ.coinReward, passing_score: 60, status: 'active', class_id: null, scheduled_at: null, deadline: null, created_by: null, created_at: '', question_count: mockQ.questionCount } as unknown as Quiz;
          setQuiz(loadedQuiz);
          setIsAdaptive(false);
          const qs = getMockQuestions(quizId);
          loadedQuestions = qs.map(q => ({
            id: q.id, text: q.text, options: q.options,
            correct_answer: q.correctAnswer, explanation: q.explanation,
            difficulty: q.difficulty, category: q.category, company: q.company,
            xp_reward: q.xpReward, coin_reward: q.coinReward,
            status: 'active', tags: [], created_by: null,
            created_at: '', updated_at: '',
          })) as Question[];
        }
      }
      
      setQuestions(loadedQuestions);
      
      // If adaptive, start with a medium question (or any if no medium)
      if (loadedQuiz?.category === 'adaptive_quiz' && loadedQuestions.length > 0) {
        let startIdx = loadedQuestions.findIndex(q => q.difficulty === 'medium');
        if (startIdx === -1) startIdx = 0;
        setCurrentQ(startIdx);
        setUsedIndices(new Set([startIdx]));
      } else {
        setCurrentQ(0);
        setUsedIndices(new Set([0]));
      }
      
      setLoading(false);
    }
    load();
  }, [quizId, supabase]);

  // Timer
  useEffect(() => {
    if (done || answered || loading) return;
    if (timeLeft <= 0) { handleAnswer(-1); return; }
    const t = setTimeout(() => setTimeLeft(tl => tl - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, done, answered, loading]);

  const handleAnswer = useCallback((optionIdx: number) => {
    if (answered) return;
    setSelected(optionIdx);
    setAnswered(true);
    setQuestionsAnsweredCount(c => c + 1);
    
    const q = questions[currentQ];
    if (!q) return;
    const isCorrect = optionIdx === q.correct_answer;

    // Record answer
    answersRef.current.push({
      question_id: q.id,
      selected: optionIdx,
      correct: q.correct_answer,
      is_correct: isCorrect,
    });

    if (isCorrect) {
      const multiplier = streak >= 3 ? 2 : 1;
      const xp = q.xp_reward * multiplier;
      const coins = q.coin_reward * multiplier;
      setScore(s => s + 1);
      setXpEarned(x => x + xp);
      setCoinsEarned(c => c + coins);
      setStreak(s => s + 1);
      setConsecutiveWrong(0);
      setPopupXP(xp);
      setShowXPPopup(true);
      setTimeout(() => setShowXPPopup(false), 1200);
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

    // Find unused questions with target difficulty
    let candidates = questions.map((q, i) => ({ q, i }))
      .filter(({ i, q }) => !usedIndices.has(i) && q.difficulty === targetDifficulty);

    // Fallback if no questions of target difficulty exist
    if (candidates.length === 0) {
      candidates = questions.map((q, i) => ({ q, i })).filter(({ i }) => !usedIndices.has(i));
    }

    if (candidates.length > 0) {
      // Pick random
      const pick = candidates[Math.floor(Math.random() * candidates.length)];
      return pick.i;
    }
    return -1;
  };

  const nextQuestion = async () => {
    let nextIdx = -1;
    const isEnd = isAdaptive 
      ? (questionsAnsweredCount >= Math.min(10, questions.length)) || getNextAdaptiveQuestion() === -1
      : currentQ >= questions.length - 1;

    if (!isEnd) {
      if (isAdaptive) {
        nextIdx = getNextAdaptiveQuestion();
      } else {
        nextIdx = currentQ + 1;
      }

      if (nextIdx !== -1) {
        setCurrentQ(nextIdx);
        setUsedIndices(prev => new Set(prev).add(nextIdx));
        setSelected(null);
        setAnswered(false);
        setTimeLeft(30);
        return;
      }
    }

    // Submit to backend
    setSubmitting(true);
    const timeTaken = Math.floor((Date.now() - startTimeRef.current) / 1000);
    const result = await submitQuizAttempt({
      quizId,
      answers: answersRef.current,
      timeTaken,
    });

    // Update context optimistically
    addXP(xpEarned);
    addCoins(coinsEarned);
    await refreshProfile();

    setDone(true);
    setSubmitting(false);
  };

  const restartQuiz = () => {
    setDone(false); setScore(0);
    setXpEarned(0); setCoinsEarned(0); setStreak(0);
    setSelected(null); setAnswered(false); setTimeLeft(30);
    setConsecutiveWrong(0); setQuestionsAnsweredCount(0);
    answersRef.current = [];
    startTimeRef.current = Date.now();
    
    if (isAdaptive && questions.length > 0) {
      let startIdx = questions.findIndex(q => q.difficulty === 'medium');
      if (startIdx === -1) startIdx = 0;
      setCurrentQ(startIdx);
      setUsedIndices(new Set([startIdx]));
    } else {
      setCurrentQ(0);
      setUsedIndices(new Set([0]));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!quiz) return <div className="text-center py-20 text-slate-400">Quiz not found.</div>;

  const timerColor = timeLeft > 15 ? 'text-emerald-400' : timeLeft > 5 ? 'text-amber-400' : 'text-rose-400';

  if (done) {
    const totalQuestions = answersRef.current.length;
    const pct = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const passed = pct >= (quiz.passing_score ?? 60);
    return (
      <div className="max-w-md mx-auto pt-8">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="glass-card p-8 text-center">
          <motion.div
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="text-6xl mb-4"
          >
            {pct >= 80 ? '🏆' : pct >= 60 ? '⭐' : '💪'}
          </motion.div>
          <h2 className="text-2xl font-bold mb-1">Quiz Complete!</h2>
          <p className="text-slate-400 text-sm mb-2">{quiz.title}</p>
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium mb-6 ${passed ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
            {passed ? '✓ Passed' : '✗ Keep Practicing'}
          </div>
          <div className="text-5xl font-bold gradient-text mb-2">{pct}%</div>
          <p className="text-sm text-slate-500 mb-6">{score}/{totalQuestions} correct</p>

          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="p-4 bg-purple-500/10 rounded-xl">
              <div className="flex items-center justify-center gap-1 text-purple-400 mb-1">
                <Star size={16} /><span className="text-lg font-bold">+{xpEarned}</span>
              </div>
              <div className="text-[10px] text-slate-500">XP Earned</div>
            </div>
            <div className="p-4 bg-yellow-500/10 rounded-xl">
              <div className="flex items-center justify-center gap-1 text-yellow-400 mb-1">
                <Coins size={16} /><span className="text-lg font-bold">+{coinsEarned}</span>
              </div>
              <div className="text-[10px] text-slate-500">Coins Earned</div>
            </div>
          </div>

          {/* Answer breakdown */}
          <div className="mb-6 text-left space-y-1.5">
            <p className="text-xs text-slate-500 mb-2">Answer Breakdown</p>
            {answersRef.current.map((ans, i) => (
              <div key={i} className={`flex items-center justify-between p-2 rounded-lg text-xs ${ans.is_correct ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}`}>
                <span>Q{i + 1}</span>
                <span>{ans.is_correct ? '✓ Correct' : '✗ Wrong'}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-2">
            <Link href={`/quiz/${quizId}/leaderboard`}
              className="flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-amber-500/20 to-orange-500/20 text-amber-400 rounded-xl text-sm font-bold border border-amber-500/20 hover:from-amber-500/30 hover:to-orange-500/30 transition-all">
              <Trophy size={14} /> View Global Leaderboard
            </Link>
            <button onClick={restartQuiz}
              className="flex items-center justify-center gap-2 py-3 bg-purple-500/20 text-purple-400 rounded-xl text-sm font-medium hover:bg-purple-500/30 transition-all">
              <RotateCcw size={14} /> Play Again
            </button>
            <Link href="/quiz" className="flex items-center justify-center gap-2 py-3 bg-white/5 text-slate-400 rounded-xl text-sm hover:bg-white/10 transition-all">
              <Home size={14} /> Back to Quizzes
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const q = questions[currentQ];
  if (!q) return null;

  return (
    <div className="max-w-2xl mx-auto pt-4 relative">
      {/* XP Popup */}
      <AnimatePresence>
        {showXPPopup && (
          <motion.div
            initial={{ opacity: 0, y: 0, scale: 0.5 }}
            animate={{ opacity: 1, y: -40, scale: 1 }}
            exit={{ opacity: 0, y: -80 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1.5 bg-purple-500/90 backdrop-blur px-4 py-2 rounded-full shadow-lg shadow-purple-500/30"
          >
            <Star size={16} className="text-white" />
            <span className="text-white font-bold">+{popupXP} XP</span>
            {streak >= 3 && <span className="text-amber-300 font-bold ml-1">🔥 2x!</span>}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Bar */}
      <div className="flex items-center justify-between mb-4">
        <Link href="/quiz" className="text-sm text-slate-400 hover:text-white transition-colors flex items-center gap-1">
          <ArrowLeft size={14} /> Exit
        </Link>
        <div className={`flex items-center gap-1.5 bg-white/5 rounded-full px-3 py-1.5 ${timerColor}`}>
          <Clock size={14} />
          <span className="text-xs font-bold font-mono">{timeLeft}s</span>
        </div>
        <span className="text-xs text-slate-500">{isAdaptive ? questionsAnsweredCount + (answered ? 0 : 1) : currentQ + 1}/{isAdaptive ? Math.min(10, questions.length) : questions.length}</span>
      </div>

      {/* Progress */}
      <div className="h-1.5 bg-white/5 rounded-full mb-4 overflow-hidden">
        <motion.div className="h-full rounded-full progress-gradient"
          animate={{ width: `${((isAdaptive ? questionsAnsweredCount + (answered ? 0 : 1) : currentQ + 1) / (isAdaptive ? Math.min(10, questions.length) : questions.length)) * 100}%` }} />
      </div>

      {/* Streak */}
      {streak >= 2 && (
        <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center justify-center gap-1.5 mb-4">
          <Zap size={14} className="text-amber-400" />
          <span className="text-xs font-bold text-amber-400">{streak} Streak{streak >= 3 ? ' · 2x XP!' : ''}</span>
        </motion.div>
      )}

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div key={currentQ} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.25 }}>
          <div className="glass-card p-6 mb-4">
            <div className="flex items-center justify-between mb-4">
              <span className={`text-[10px] px-2 py-0.5 rounded-full capitalize ${
                q.difficulty === 'easy' ? 'bg-emerald-500/15 text-emerald-400' :
                q.difficulty === 'medium' ? 'bg-amber-500/15 text-amber-400' :
                'bg-rose-500/15 text-rose-400'
              }`}>{q.difficulty}</span>
              <span className="text-[10px] text-slate-500 capitalize">{q.category} · {q.company}</span>
            </div>
            <h2 className="text-base font-medium mb-5">{q.text}</h2>
            <div className="space-y-2.5">
              {q.options.map((opt, oi) => {
                const isSelected = selected === oi;
                const isCorrect = oi === q.correct_answer;
                const showResult = answered;
                return (
                  <motion.button
                    key={oi}
                    whileHover={!answered ? { scale: 1.01 } : {}}
                    whileTap={!answered ? { scale: 0.99 } : {}}
                    onClick={() => handleAnswer(oi)}
                    disabled={answered}
                    className={cn(
                      'w-full text-left p-4 rounded-xl border-2 transition-all text-sm',
                      showResult && isCorrect ? 'border-emerald-500/60 bg-emerald-500/10 text-emerald-300' :
                      showResult && isSelected && !isCorrect ? 'border-rose-500/60 bg-rose-500/10 text-rose-300' :
                      isSelected ? 'border-purple-500/60 bg-purple-500/10' :
                      'border-white/5 bg-white/[0.02] hover:bg-white/5'
                    )}
                  >
                    <span className="font-medium mr-2 opacity-60">{String.fromCharCode(65 + oi)}.</span> {opt}
                  </motion.button>
                );
              })}
            </div>
            {answered && q.explanation && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 p-3 bg-purple-500/5 rounded-xl border border-purple-500/10">
                <p className="text-xs text-slate-400">💡 {q.explanation}</p>
              </motion.div>
            )}
          </div>
          {answered && (
            <motion.button
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              onClick={nextQuestion}
              disabled={submitting}
              className="w-full py-3.5 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl text-white font-semibold hover:shadow-lg hover:shadow-purple-500/25 transition-all disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {submitting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> :
                (isAdaptive ? questionsAnsweredCount < Math.min(10, questions.length) : currentQ < questions.length - 1) ? 'Next Question →' : 'See Results 🏆'}
            </motion.button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
