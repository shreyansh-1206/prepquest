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
  
  // Game setup state
  const [started, setStarted] = useState(false);
  const [timerMode, setTimerMode] = useState<'overall' | 'per_question'>('overall');
  const [timerValue, setTimerValue] = useState(30); // Default minutes for overall, or seconds for per-question

  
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
            let fetched = ids.map(id => qs.find(q => q.id === id)!).filter(Boolean) as Question[];
            
            if (dbQuiz.category === 'adaptive_quiz') {
              // Adaptive needs the full pool to pick dynamically
              loadedQuestions = fetched;
            } else {
              // Standard quiz: pick 10 random questions from the 50 available
              loadedQuestions = fetched.sort(() => 0.5 - Math.random()).slice(0, 10);
            }
          }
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
    if (!started || done || answered || loading) return;
    if (timeLeft <= 0) { 
      if (timerMode === 'overall') {
        nextQuestion(true); // Force submit if overall time is up
      } else {
        handleAnswer(-1); // Force wrong answer if per-question time is up
      }
      return; 
    }
    const t = setTimeout(() => setTimeLeft(tl => tl - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, done, answered, loading, started, timerMode]);

  const startGame = () => {
    if (timerMode === 'overall') {
      setTimeLeft(timerValue * 60);
    } else {
      setTimeLeft(timerValue);
    }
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

  const nextQuestion = async (forceEnd: boolean = false) => {
    let nextIdx = -1;
    const isEnd = forceEnd || (isAdaptive 
      ? (questionsAnsweredCount >= Math.min(10, questions.length)) || getNextAdaptiveQuestion() === -1
      : currentQ >= questions.length - 1);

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
          if (timerMode === 'per_question') setTimeLeft(timerValue);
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
        <div className="w-12 h-12 border-4 border-black border-t-[var(--primary)] rounded-none animate-spin shadow-[4px_4px_0px_#111111]" />
      </div>
    );
  }

  if (!quiz) return <div className="text-center py-20 font-bold font-mono text-black/40">Quiz not found.</div>;

  if (!started) {
    return (
      <div className="max-w-md mx-auto mt-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_#111111] text-black">
          <h1 className="text-3xl font-display font-black mb-2">{quiz.title}</h1>
          <p className="text-sm font-bold font-mono text-black/60 mb-8">{questions.length} Questions · {quiz.category.toUpperCase()}</p>
          
          <div className="space-y-6 mb-8">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-black mb-3">Timer Mode</label>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => { setTimerMode('overall'); setTimerValue(quiz.duration); }}
                  className={`py-3 border-4 font-bold text-sm ${timerMode === 'overall' ? 'border-black bg-black text-white shadow-[4px_4px_0px_#111111]' : 'border-black/20 bg-white text-black/60 hover:border-black hover:text-black transition-all'}`}
                >
                  Overall
                </button>
                <button 
                  onClick={() => { setTimerMode('per_question'); setTimerValue(60); }}
                  className={`py-3 border-4 font-bold text-sm ${timerMode === 'per_question' ? 'border-black bg-black text-white shadow-[4px_4px_0px_#111111]' : 'border-black/20 bg-white text-black/60 hover:border-black hover:text-black transition-all'}`}
                >
                  Per Question
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-black mb-3">
                {timerMode === 'overall' ? 'Total Minutes' : 'Seconds Per Question'}
              </label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" 
                  min={timerMode === 'overall' ? 5 : 15} 
                  max={timerMode === 'overall' ? 120 : 120} 
                  step={timerMode === 'overall' ? 5 : 15}
                  value={timerValue} 
                  onChange={(e) => setTimerValue(parseInt(e.target.value))}
                  className="flex-1 accent-black cursor-pointer"
                />
                <div className="w-16 text-center font-black text-2xl font-mono">{timerValue}</div>
              </div>
            </div>
          </div>

          <button onClick={startGame} className="w-full py-4 bg-[#d1ff4d] border-4 border-black font-black text-lg uppercase tracking-widest shadow-[4px_4px_0px_#111111] hover:shadow-none hover:translate-y-1 hover:translate-x-1 transition-all">
            START EXAM
          </button>
        </motion.div>
      </div>
    );
  }

  const timerColor = timeLeft > 15 ? 'text-black' : timeLeft > 5 ? 'text-[#eab308]' : 'text-[#ef4444]';

  if (done) {
    const totalQuestions = answersRef.current.length;
    const pct = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    const passed = pct >= (quiz.passing_score ?? 60);
    return (
      <div className="max-w-md mx-auto pt-8">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white border-4 border-black p-8 text-center shadow-[8px_8px_0px_#111111] text-black">
          <motion.div
            initial={{ scale: 0 }} animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            className="text-7xl mb-6 drop-shadow-[4px_4px_0px_#111111]"
          >
            {pct >= 80 ? '🏆' : pct >= 60 ? '⭐' : '💪'}
          </motion.div>
          <h2 className="text-3xl font-display font-bold mb-2">Quiz Complete!</h2>
          <p className="text-black/60 font-bold font-mono text-sm mb-4">{quiz.title}</p>
          <div className={`inline-flex items-center gap-1.5 px-3 py-1 border-2 border-black rounded-none shadow-[2px_2px_0px_#111111] text-xs font-bold uppercase tracking-wider mb-6 text-black ${passed ? 'bg-[#d1ff4d]' : 'bg-[#ff6b6b]'}`}>
            {passed ? '✓ Passed' : '✗ Keep Practicing'}
          </div>
          <div className="text-6xl font-display font-bold text-black drop-shadow-[2px_2px_0px_#111111] mb-2">{pct}%</div>
          <p className="text-sm font-bold font-mono text-black/60 mb-8">{score}/{totalQuestions} correct</p>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="p-4 bg-[#b68cf2] border-2 border-black shadow-[2px_2px_0px_#111111] rounded-none">
              <div className="flex items-center justify-center gap-1 text-black mb-1">
                <Star size={18} strokeWidth={3} /><span className="text-2xl font-display font-bold">+{xpEarned}</span>
              </div>
              <div className="text-[10px] font-bold font-mono text-black/80 uppercase">XP Earned</div>
            </div>
            <div className="p-4 bg-[#ffda4d] border-2 border-black shadow-[2px_2px_0px_#111111] rounded-none">
              <div className="flex items-center justify-center gap-1 text-black mb-1">
                <Coins size={18} strokeWidth={3} /><span className="text-2xl font-display font-bold">+{coinsEarned}</span>
              </div>
              <div className="text-[10px] font-bold font-mono text-black/80 uppercase">Coins Earned</div>
            </div>
          </div>

          {/* Answer breakdown */}
          <div className="mb-8 text-left space-y-2">
            <p className="text-xs font-bold font-mono text-black/60 mb-3 uppercase tracking-widest">Answer Breakdown</p>
            {answersRef.current.map((ans, i) => (
              <div key={i} className={`flex items-center justify-between p-3 border-2 border-black shadow-[2px_2px_0px_#111111] rounded-none text-xs font-bold text-black ${ans.is_correct ? 'bg-[#d1ff4d]' : 'bg-[#ff6b6b]'}`}>
                <span>Q{i + 1}</span>
                <span>{ans.is_correct ? '✓ Correct' : '✗ Wrong'}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <Link href={`/quiz/play/${quizId}/leaderboard`}
              className="flex items-center justify-center gap-2 py-3 bg-white text-black rounded-none text-sm font-bold border-2 border-black shadow-[2px_2px_0px_#111111] hover:shadow-[4px_4px_0px_#111111] transition-all">
              <Trophy size={16} strokeWidth={3} /> View Global Leaderboard
            </Link>
            <button onClick={restartQuiz}
              className="flex items-center justify-center gap-2 py-3 bg-[var(--primary)] text-black rounded-none text-sm font-bold border-2 border-black shadow-[2px_2px_0px_#111111] hover:shadow-[4px_4px_0px_#111111] transition-all">
              <RotateCcw size={16} strokeWidth={3} /> Play Again
            </button>
            <Link href="/quiz" className="flex items-center justify-center gap-2 py-3 bg-black text-[var(--primary)] border-2 border-black rounded-none text-sm font-bold hover:shadow-[2px_2px_0px_#ffffff] transition-all">
              <Home size={16} strokeWidth={3} /> Back to Quizzes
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
              className="fixed top-24 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-black border-2 border-black text-[var(--primary)] font-bold px-4 py-2 rounded-none shadow-[4px_4px_0px_#d1ff4d]"
            >
              <Star size={18} strokeWidth={3} className="text-[var(--primary)]" />
              <span className="text-[var(--primary)] text-lg">+{popupXP} XP</span>
              {streak >= 3 && <span className="text-white bg-black border border-white px-1 ml-2 text-xs">🔥 2x!</span>}
            </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between mb-4">
        <Link href="/quiz" className="text-sm font-bold font-mono text-black/60 hover:text-black transition-colors flex items-center gap-1 border-b-2 border-transparent hover:border-black pb-0.5">
          <ArrowLeft size={16} strokeWidth={3} /> Exit
        </Link>
        <div className={`flex items-center gap-2 bg-white border-2 border-black shadow-[2px_2px_0px_#111111] rounded-none px-4 py-2 ${timerColor}`}>
          <Clock size={16} strokeWidth={3} />
          <span className="text-sm font-bold font-mono">{timerMode === 'overall' ? `${Math.floor(timeLeft / 60)}:${(timeLeft % 60).toString().padStart(2, '0')}` : `${timeLeft}s`}</span>
        </div>
        <span className="text-xs font-bold font-mono text-black/60 bg-black/5 border border-black/10 px-2 py-1">{isAdaptive ? questionsAnsweredCount + (answered ? 0 : 1) : currentQ + 1}/{isAdaptive ? Math.min(10, questions.length) : questions.length}</span>
      </div>

      {/* Progress */}
      <div className="h-3 bg-black/10 border-2 border-black rounded-none mb-6 overflow-hidden">
        <motion.div className="h-full border-r-2 border-black bg-[var(--primary)]"
          animate={{ width: `${((isAdaptive ? questionsAnsweredCount + (answered ? 0 : 1) : currentQ + 1) / (isAdaptive ? Math.min(10, questions.length) : questions.length)) * 100}%` }} />
      </div>

      {/* Streak */}
      {streak >= 2 && (
        <motion.div initial={{ opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center justify-center gap-2 mb-6">
          <div className="flex items-center gap-1.5 bg-[#ffda4d] text-black border-2 border-black px-3 py-1 shadow-[2px_2px_0px_#111111]">
            <Zap size={16} strokeWidth={3} className="text-black" />
            <span className="text-sm font-bold text-black uppercase tracking-wider">{streak} Streak{streak >= 3 ? ' · 2x XP!' : ''}</span>
          </div>
        </motion.div>
      )}

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div key={currentQ} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.25 }}>
          <div className="bg-white border-4 border-black p-6 md:p-8 mb-6 shadow-[8px_8px_0px_#111111] text-black">
            <div className="flex items-center justify-between mb-6">
              <span className={`text-[10px] px-2 py-0.5 rounded-none border-2 border-black font-bold uppercase shadow-[2px_2px_0px_#111111] ${
                q.difficulty === 'easy' ? 'bg-[#d1ff4d]' :
                q.difficulty === 'medium' ? 'bg-[#ffda4d]' :
                'bg-[#ff6b6b]'
              } text-black`}>{q.difficulty}</span>
              <span className="text-[10px] font-bold font-mono text-black/60 bg-black/5 px-2 py-0.5 border border-black/10 uppercase">{q.category} · {q.company}</span>
            </div>
            <h2 className="text-xl md:text-2xl font-bold font-display mb-6 leading-tight">{q.text}</h2>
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
                      'w-full text-left p-4 rounded-none border-2 transition-all text-sm font-bold shadow-[2px_2px_0px_#111111]',
                      showResult && isCorrect ? 'border-black bg-[#d1ff4d] text-black' :
                      showResult && isSelected && !isCorrect ? 'border-black bg-[#ff6b6b] text-white' :
                      isSelected ? 'border-black bg-[#b68cf2] text-black' :
                      'border-black bg-white hover:bg-black/5 text-black'
                    )}
                  >
                    <span className="font-bold font-mono mr-2 opacity-60 px-1.5 py-0.5 border border-black/20 bg-black/5">{String.fromCharCode(65 + oi)}</span> {opt}
                  </motion.button>
                );
              })}
            </div>
            {answered && q.explanation && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-6 p-4 bg-[#ffda4d] rounded-none border-2 border-black shadow-[2px_2px_0px_#111111]">
                <p className="text-sm font-bold text-black font-mono leading-relaxed">💡 <span className="uppercase tracking-widest text-[10px] opacity-60">Explanation:</span><br/>{q.explanation}</p>
              </motion.div>
            )}
          </div>
          {answered && (
            <motion.button
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              onClick={() => nextQuestion()}
              disabled={submitting}
              className="w-full py-4 bg-black border-2 border-black rounded-none text-[var(--primary)] text-lg font-display font-bold hover:shadow-[4px_4px_0px_#ffffff] transition-all disabled:opacity-60 flex items-center justify-center gap-2 shadow-[4px_4px_0px_#111111]"
            >
              {submitting ? <div className="w-6 h-6 border-4 border-white/30 border-t-[var(--primary)] rounded-full animate-spin" /> :
                (isAdaptive ? questionsAnsweredCount < Math.min(10, questions.length) : currentQ < questions.length - 1) ? 'Next Question →' : 'See Results 🏆'}
            </motion.button>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
