'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { Heart, Clock, ArrowRight, CheckCircle2, XCircle, Loader2, Play } from 'lucide-react';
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

  // Pre-game settings
  const [started, setStarted] = useState(false);
  const [timerMode, setTimerMode] = useState<'overall' | 'per_question'>('overall');
  const [timerValue, setTimerValue] = useState(15); // minutes for overall, seconds for per_question

  // Game state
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
        // Shuffle and pick top 15
        const shuffled = data.sort(() => 0.5 - Math.random()).slice(0, 15);
        setQuestions(shuffled);
      } else {
        setError('No questions found for this section.');
      }
      setLoading(false);
    }
    load();
  }, [company, decodedSection, supabase]);

  // Timer logic
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (started && !finished && !isChecking && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            handleTimeUp();
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [started, finished, isChecking, timeLeft]);

  const startGame = () => {
    if (timerMode === 'overall') {
      setTimeLeft(timerValue * 60);
    } else {
      setTimeLeft(timerValue);
    }
    setStarted(true);
  };

  const handleTimeUp = () => {
    if (timerMode === 'overall') {
      endGame();
    } else {
      // Per question timeout = wrong answer
      handleWrongAnswer();
    }
  };

  const checkAnswer = () => {
    if (selectedAnswer === null) return;
    setIsChecking(true);
    
    const currentQ = questions[currentIndex];
    const isCorrect = selectedAnswer === currentQ.correct_answer;

    if (isCorrect) {
      setScore(s => s + 1);
      setTimeout(() => {
        nextQuestion();
      }, 1000);
    } else {
      handleWrongAnswer();
    }
  };

  const handleWrongAnswer = () => {
    const newLives = lives - 1;
    setLives(newLives);
    
    if (newLives <= 0) {
      setTimeout(() => {
        endGame();
      }, 1500);
    } else {
      setTimeout(() => {
        nextQuestion();
      }, 1500);
    }
  };

  const nextQuestion = () => {
    setSelectedAnswer(null);
    setIsChecking(false);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(i => i + 1);
      if (timerMode === 'per_question') {
        setTimeLeft(timerValue);
      }
    } else {
      endGame();
    }
  };

  const endGame = async () => {
    setFinished(true);
    if (score > questions.length / 2) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }
    
    // Add XP/Coins based on score (mock logic for practice)
    const earnedXp = score * 10;
    if (profile && earnedXp > 0) {
      const { error: updateErr } = await supabase.from('profiles').update({
        xp: (profile.xp || 0) + earnedXp,
        coins: (profile.coins || 0) + Math.round(earnedXp / 3)
      }).eq('id', profile.id);

      if (!updateErr) {
        refreshProfile();
      }
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m > 0 ? `${m}:` : ''}${s.toString().padStart(2, '0')}`;
  };

  if (loading) return <div className="min-h-screen bg-[#f4f4f5] flex items-center justify-center"><Loader2 className="animate-spin text-black" size={32} /></div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-rose-500 font-bold">{error}</div>;

  return (
    <div className="max-w-3xl mx-auto min-h-[calc(100vh-100px)] flex flex-col">
      {!started && !finished ? (
        // Settings Screen
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="m-auto bg-white border-4 border-black p-8 shadow-[8px_8px_0px_#111111] max-w-md w-full">
          <h1 className="text-3xl font-display font-black mb-2 capitalize text-black">{company} - {decodedSection}</h1>
          <p className="text-sm font-bold font-mono text-black/60 mb-8">Practice Arena • {questions.length} Questions</p>
          
          <div className="space-y-6 mb-8">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-black mb-3">Timer Mode</label>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => { setTimerMode('overall'); setTimerValue(15); }}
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
                  max={timerMode === 'overall' ? 60 : 120} 
                  step={timerMode === 'overall' ? 5 : 15}
                  value={timerValue} 
                  onChange={(e) => setTimerValue(parseInt(e.target.value))}
                  className="flex-1 accent-black cursor-pointer"
                />
                <div className="w-16 text-center font-black text-2xl font-mono">{timerValue}</div>
              </div>
            </div>
            
            <div className="bg-rose-50 border-4 border-black p-4 flex items-center justify-between">
              <span className="font-bold font-mono text-black">Survival Mode</span>
              <div className="flex gap-1 text-rose-500">
                {[...Array(5)].map((_, i) => <Heart key={i} size={16} className="fill-rose-500" />)}
              </div>
            </div>
          </div>

          <button onClick={startGame} className="w-full py-4 bg-[#d1ff4d] border-4 border-black font-black text-lg uppercase tracking-widest shadow-[4px_4px_0px_#111111] hover:shadow-none hover:translate-y-1 hover:translate-x-1 transition-all flex items-center justify-center gap-2">
            <Play size={20} className="fill-black" /> START PRACTICE
          </button>
        </motion.div>
      ) : !finished ? (
        // Active Game
        <div className="flex-1 flex flex-col pt-8">
          {/* HUD */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex gap-1 text-rose-500">
              {[...Array(5)].map((_, i) => (
                <Heart key={i} size={24} className={i < lives ? 'fill-rose-500' : 'text-slate-300'} />
              ))}
            </div>
            <div className={`flex items-center gap-2 px-4 py-2 border-4 border-black font-mono font-black text-xl shadow-[4px_4px_0px_#111111] bg-white ${timeLeft < 10 ? 'text-rose-500 animate-pulse' : 'text-black'}`}>
              <Clock size={20} /> {formatTime(timeLeft)}
            </div>
          </div>

          <div className="w-full h-2 bg-black/10 rounded-full mb-8 overflow-hidden">
            <motion.div className="h-full bg-black" initial={{ width: 0 }} animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} />
          </div>

          {/* Question Area */}
          <AnimatePresence mode="wait">
            <motion.div key={currentIndex} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1 flex flex-col">
              <h2 className="text-2xl font-medium leading-relaxed mb-8 bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]">
                {questions[currentIndex]?.text}
              </h2>
              
              <div className="space-y-3">
                {questions[currentIndex]?.options?.map((opt: string, i: number) => {
                  const isSelected = selectedAnswer === i;
                  const isCorrect = i === questions[currentIndex].correct_answer;
                  
                  let stateClass = 'bg-white border-black/20 hover:border-black';
                  if (isSelected && !isChecking) stateClass = 'bg-black text-white border-black shadow-[4px_4px_0px_#111111]';
                  if (isChecking && isCorrect) stateClass = 'bg-emerald-400 border-black shadow-[4px_4px_0px_#111111] text-black font-bold';
                  if (isChecking && isSelected && !isCorrect) stateClass = 'bg-rose-500 border-black shadow-[4px_4px_0px_#111111] text-white font-bold';

                  return (
                    <button 
                      key={i} 
                      onClick={() => !isChecking && setSelectedAnswer(i)}
                      disabled={isChecking}
                      className={`w-full text-left p-5 border-4 transition-all flex items-center justify-between group ${stateClass}`}
                    >
                      <span className="text-lg">{opt}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="mt-8 pt-6">
            <button 
              onClick={checkAnswer} 
              disabled={selectedAnswer === null || isChecking}
              className="w-full py-4 bg-[#4de1c1] border-4 border-black font-black text-xl uppercase tracking-widest shadow-[4px_4px_0px_#111111] disabled:opacity-50 hover:shadow-none hover:translate-y-1 hover:translate-x-1 transition-all"
            >
              {isChecking ? 'CHECKING...' : 'SUBMIT ANSWER'}
            </button>
          </div>
        </div>
      ) : (
        // Results Screen
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="m-auto bg-white border-4 border-black p-10 shadow-[8px_8px_0px_#111111] max-w-md w-full text-center">
          <div className={`w-24 h-24 mx-auto rounded-none border-4 border-black flex items-center justify-center mb-6 shadow-[4px_4px_0px_#111111] ${lives > 0 ? 'bg-[#d1ff4d]' : 'bg-rose-500'}`}>
            <span className={`text-4xl font-black ${lives > 0 ? 'text-black' : 'text-white'}`}>{score}/{questions.length}</span>
          </div>
          <h1 className="text-3xl font-display font-black mb-2">{lives > 0 ? 'Practice Complete!' : 'Game Over'}</h1>
          <p className="text-sm font-bold font-mono text-black/60 mb-8">
            {lives > 0 ? `You survived with ${lives} lives remaining.` : 'You ran out of lives.'}
          </p>
          
          <button onClick={() => router.push(`/practice/${company}`)} className="w-full py-4 bg-black text-white border-4 border-black font-black uppercase tracking-widest shadow-[4px_4px_0px_#d1ff4d] hover:shadow-none hover:translate-y-1 hover:translate-x-1 transition-all">
            RETURN TO SECTIONS
          </button>
        </motion.div>
      )}
    </div>
  );
}
