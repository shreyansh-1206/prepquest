'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { Heart, Clock, ArrowLeft, Play, CheckCircle2, XCircle, Loader2, Trophy } from 'lucide-react';
import confetti from 'canvas-confetti';

export default function PracticeArena() {
  const { company, section } = useParams();
  const decodedSection = decodeURIComponent(section as string);
  const router = useRouter();
  const { user, profile, refreshProfile } = useUser();
  const supabase = createClient();

  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [started, setStarted] = useState(false);
  const [timerMode, setTimerMode] = useState<'overall' | 'per_question'>('overall');
  const [timerValue, setTimerValue] = useState(15);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [lives, setLives] = useState(5);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('questions')
        .select('*')
        .eq('company', company as string)
        .eq('category', decodedSection)
        .eq('status', 'active');

      if (data && data.length > 0) {
        setQuestions(data.sort(() => 0.5 - Math.random()).slice(0, 15));
      } else {
        setError('No questions found for this section.');
      }
      setLoading(false);
    }
    load();
  }, [company, decodedSection]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (started && !finished && !isChecking && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) { handleTimeUp(); return 0; }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [started, finished, isChecking, timeLeft]);

  const startGame = () => {
    setTimeLeft(timerMode === 'overall' ? timerValue * 60 : timerValue);
    setStarted(true);
  };

  const handleTimeUp = () => { timerMode === 'overall' ? endGame() : handleWrongAnswer(); };

  const checkAnswer = () => {
    if (selectedAnswer === null) return;
    setIsChecking(true);
    const currentQ = questions[currentIndex];
    const isCorrect = selectedAnswer === currentQ.correct_answer;
    if (isCorrect) { setScore(s => s + 1); setTimeout(() => nextQuestion(), 1000); }
    else { handleWrongAnswer(); }
  };

  const handleWrongAnswer = () => {
    const newLives = lives - 1;
    setLives(newLives);
    setTimeout(() => { newLives <= 0 ? endGame() : nextQuestion(); }, 1500);
  };

  const nextQuestion = () => {
    setSelectedAnswer(null);
    setIsChecking(false);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(i => i + 1);
      if (timerMode === 'per_question') setTimeLeft(timerValue);
    } else { endGame(); }
  };

  const endGame = async () => {
    setFinished(true);
    if (score > questions.length / 2) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }
    const earnedXp = score * 10;
    if (profile && earnedXp > 0) {
      const { error: updateErr } = await supabase.from('profiles').update({
        xp: (profile.xp || 0) + earnedXp,
        coins: (profile.coins || 0) + Math.round(earnedXp / 3)
      }).eq('id', profile.id);
      if (!updateErr) refreshProfile();
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m > 0 ? `${m}:` : ''}${s.toString().padStart(2, '0')}`;
  };

  if (loading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Loader2 className="animate-spin" size={28} style={{ color: 'var(--color-primary)' }} />
    </div>
  );

  if (error) return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center gap-4">
      <p className="text-lg font-semibold" style={{ color: 'var(--color-text-primary)' }}>{error}</p>
      <button
        onClick={() => router.push(`/practice/${company}`)}
        className="btn-secondary"
      >
        Go Back
      </button>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto min-h-[calc(100vh-120px)] flex flex-col">
      {/* Pre-game Settings */}
      {!started && !finished && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="m-auto w-full"
          style={{
            background: 'var(--color-surface)',
            borderRadius: 'var(--radius-2xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-3)',
            padding: '32px',
          }}
        >
          {/* Back */}
          <button
            onClick={() => router.push(`/practice/${company}`)}
            className="flex items-center gap-2 text-sm mb-6 transition-colors duration-150"
            style={{ color: 'var(--color-text-muted)' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--color-primary)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-muted)'}
          >
            <ArrowLeft size={15} /> Back
          </button>

          <h1 className="text-xl font-bold capitalize mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>
            {company} — {decodedSection}
          </h1>
          <p className="text-sm mb-8" style={{ color: 'var(--color-text-muted)' }}>
            {questions.length} questions · Survival mode
          </p>

          <div className="space-y-6 mb-8">
            {/* Timer Mode */}
            <div>
              <label className="block text-xs font-semibold mb-3" style={{ color: 'var(--color-text-secondary)' }}>
                Timer Mode
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { mode: 'overall' as const, label: 'Overall Timer', sub: 'One timer for all questions' },
                  { mode: 'per_question' as const, label: 'Per Question', sub: 'Timer resets each question' },
                ].map(({ mode, label, sub }) => (
                  <button
                    key={mode}
                    onClick={() => { setTimerMode(mode); setTimerValue(mode === 'overall' ? 15 : 60); }}
                    className="p-4 text-left transition-all duration-150"
                    style={{
                      background: timerMode === mode ? 'var(--color-primary-subtle)' : 'var(--color-surface-secondary)',
                      borderRadius: 'var(--radius-lg)',
                      border: `1.5px solid ${timerMode === mode ? 'var(--color-primary)' : 'var(--color-border)'}`,
                    }}
                  >
                    <p className="text-sm font-semibold mb-0.5" style={{ color: timerMode === mode ? 'var(--color-primary)' : 'var(--color-text-primary)' }}>{label}</p>
                    <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{sub}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Timer Value */}
            <div>
              <label className="block text-xs font-semibold mb-3" style={{ color: 'var(--color-text-secondary)' }}>
                {timerMode === 'overall' ? 'Total time (minutes)' : 'Seconds per question'} —{' '}
                <span style={{ color: 'var(--color-primary)' }}>{timerValue}{timerMode === 'overall' ? 'min' : 's'}</span>
              </label>
              <input
                type="range"
                min={timerMode === 'overall' ? 5 : 15}
                max={timerMode === 'overall' ? 60 : 120}
                step={timerMode === 'overall' ? 5 : 15}
                value={timerValue}
                onChange={e => setTimerValue(parseInt(e.target.value))}
                className="w-full cursor-pointer"
                style={{ accentColor: 'var(--color-primary)' }}
              />
            </div>

            {/* Lives preview */}
            <div className="flex items-center justify-between p-4" style={{ background: 'rgba(239,68,68,0.05)', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(239,68,68,0.15)' }}>
              <span className="text-sm font-medium" style={{ color: 'var(--color-text-secondary)' }}>Survival Lives</span>
              <div className="flex gap-1">
                {[...Array(5)].map((_, i) => (
                  <Heart key={i} size={16} style={{ color: 'var(--color-danger)', fill: 'var(--color-danger)' }} />
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={startGame}
            className="btn-primary w-full py-3.5 text-sm justify-center"
            style={{ fontSize: '15px' }}
          >
            <Play size={16} className="fill-white" /> Begin Practice Session
          </button>
        </motion.div>
      )}

      {/* Active Game */}
      {started && !finished && (
        <div className="flex-1 flex flex-col pt-4">
          {/* HUD */}
          <div className="flex items-center justify-between mb-5">
            <div className="flex gap-1.5">
              {[...Array(5)].map((_, i) => (
                <Heart
                  key={i}
                  size={20}
                  style={{
                    color: i < lives ? 'var(--color-danger)' : 'var(--color-border)',
                    fill: i < lives ? 'var(--color-danger)' : 'transparent',
                  }}
                />
              ))}
            </div>
            <div
              className="flex items-center gap-2 px-3 py-2"
              style={{
                background: timeLeft < 10 ? 'rgba(239,68,68,0.1)' : 'var(--color-surface)',
                borderRadius: 'var(--radius-md)',
                border: `1.5px solid ${timeLeft < 10 ? 'rgba(239,68,68,0.3)' : 'var(--color-border)'}`,
                boxShadow: 'var(--shadow-1)',
              }}
            >
              <Clock size={15} style={{ color: timeLeft < 10 ? 'var(--color-danger)' : 'var(--color-text-secondary)' }} />
              <span
                className="text-sm font-bold font-mono"
                style={{ color: timeLeft < 10 ? 'var(--color-danger)' : 'var(--color-text-primary)' }}
              >
                {formatTime(timeLeft)}
              </span>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mb-6">
            <div className="flex justify-between text-xs mb-2" style={{ color: 'var(--color-text-muted)' }}>
              <span>Question {currentIndex + 1} of {questions.length}</span>
              <span>{score} correct</span>
            </div>
            <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-surface-secondary)' }}>
              <motion.div
                className="h-full rounded-full"
                style={{ background: 'linear-gradient(90deg, var(--color-primary), var(--color-secondary))' }}
                initial={{ width: 0 }}
                animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex-1 flex flex-col"
            >
              <div
                className="p-6 mb-6"
                style={{
                  background: 'var(--color-surface)',
                  borderRadius: 'var(--radius-xl)',
                  border: '1px solid var(--color-border)',
                  boxShadow: 'var(--shadow-2)',
                }}
              >
                <p className="text-base leading-relaxed font-medium" style={{ color: 'var(--color-text-primary)' }}>
                  {questions[currentIndex]?.text}
                </p>
              </div>

              {/* Options */}
              <div className="space-y-3">
                {questions[currentIndex]?.options?.map((opt: string, i: number) => {
                  const isSelected = selectedAnswer === i;
                  const isCorrect = i === questions[currentIndex].correct_answer;

                  let bg = 'var(--color-surface)';
                  let border = 'var(--color-border)';
                  let textColor = 'var(--color-text-primary)';

                  if (isSelected && !isChecking) {
                    bg = 'var(--color-primary-subtle)';
                    border = 'var(--color-primary)';
                    textColor = 'var(--color-primary)';
                  }
                  if (isChecking && isCorrect) {
                    bg = 'rgba(34,197,94,0.08)';
                    border = 'var(--color-success)';
                    textColor = '#16A34A';
                  }
                  if (isChecking && isSelected && !isCorrect) {
                    bg = 'rgba(239,68,68,0.08)';
                    border = 'var(--color-danger)';
                    textColor = 'var(--color-danger)';
                  }

                  return (
                    <button
                      key={i}
                      onClick={() => !isChecking && setSelectedAnswer(i)}
                      disabled={isChecking}
                      className="w-full text-left p-4 flex items-center gap-3 transition-all duration-150"
                      style={{
                        background: bg,
                        borderRadius: 'var(--radius-lg)',
                        border: `1.5px solid ${border}`,
                        color: textColor,
                        boxShadow: isSelected && !isChecking ? 'var(--shadow-primary)' : 'none',
                      }}
                    >
                      <span
                        className="w-7 h-7 flex-shrink-0 flex items-center justify-center text-xs font-bold"
                        style={{
                          background: isSelected && !isChecking ? 'var(--color-primary)' :
                            isChecking && isCorrect ? 'var(--color-success)' :
                            isChecking && isSelected && !isCorrect ? 'var(--color-danger)' :
                            'var(--color-surface-secondary)',
                          color: (isSelected && !isChecking) || (isChecking && (isCorrect || (isSelected && !isCorrect))) ? 'white' : 'var(--color-text-secondary)',
                          borderRadius: 'var(--radius-full)',
                        }}
                      >
                        {['A', 'B', 'C', 'D'][i]}
                      </span>
                      <span className="flex-1 text-sm font-medium">{opt}</span>
                      {isChecking && isCorrect && <CheckCircle2 size={16} style={{ color: 'var(--color-success)', flexShrink: 0 }} />}
                      {isChecking && isSelected && !isCorrect && <XCircle size={16} style={{ color: 'var(--color-danger)', flexShrink: 0 }} />}
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Submit */}
          <div className="mt-6 pt-4">
            <button
              onClick={checkAnswer}
              disabled={selectedAnswer === null || isChecking}
              className="btn-primary w-full py-3.5 justify-center disabled:opacity-50"
              style={{ fontSize: '14px' }}
            >
              {isChecking ? 'Checking...' : 'Submit Answer'}
            </button>
          </div>
        </div>
      )}

      {/* Results Screen */}
      {finished && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="m-auto w-full text-center"
          style={{
            background: 'var(--color-surface)',
            borderRadius: 'var(--radius-2xl)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-4)',
            padding: '40px 32px',
          }}
        >
          {/* Result icon */}
          <div
            className="w-20 h-20 mx-auto flex items-center justify-center mb-6"
            style={{
              background: lives > 0
                ? 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))'
                : 'rgba(239,68,68,0.1)',
              borderRadius: 'var(--radius-full)',
              boxShadow: lives > 0 ? 'var(--shadow-primary-lg)' : 'none',
            }}
          >
            {lives > 0
              ? <Trophy size={32} className="text-white" />
              : <XCircle size={32} style={{ color: 'var(--color-danger)' }} />
            }
          </div>

          <h1 className="text-2xl font-bold mb-2" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
            {lives > 0 ? 'Practice Complete! 🎉' : 'Game Over'}
          </h1>
          <p className="text-sm mb-8" style={{ color: 'var(--color-text-muted)' }}>
            {lives > 0 ? `You answered ${score} of ${questions.length} questions correctly.` : 'You ran out of lives. Better luck next time!'}
          </p>

          {/* Score breakdown */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { label: 'Score', value: `${score}/${questions.length}` },
              { label: 'Accuracy', value: `${questions.length > 0 ? Math.round((score / questions.length) * 100) : 0}%` },
              { label: 'XP Earned', value: `+${score * 10}` },
            ].map((stat, i) => (
              <div
                key={i}
                className="p-4"
                style={{
                  background: 'var(--color-surface-secondary)',
                  borderRadius: 'var(--radius-lg)',
                  border: '1px solid var(--color-border)',
                }}
              >
                <p className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>{stat.value}</p>
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              onClick={() => router.push(`/practice/${company}`)}
              className="btn-ghost flex-1"
            >
              Back to Sections
            </button>
            <button
              onClick={() => {
                setStarted(false);
                setFinished(false);
                setCurrentIndex(0);
                setScore(0);
                setLives(5);
                setSelectedAnswer(null);
                setIsChecking(false);
              }}
              className="btn-primary flex-1"
            >
              Try Again
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
