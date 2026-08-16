'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { Clock, Zap, CheckCircle2, ArrowRight, XCircle, ShieldCheck, Lock } from 'lucide-react';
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
  const [timeLeft, setTimeLeft] = useState(0);
  const [finished, setFinished] = useState(false);
  const [score, setScore] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);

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
    // 1. Find Quiz by join_code (case-insensitive) or ID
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
      // Fallback live quiz for direct local testing (e.g., code 330023)
      setQuiz({
        id: 'demo-live-quiz',
        title: `Proctored Live Arena (${code || '330023'})`,
        duration: 60,
        passing_score: 60,
        category: 'Verbal Ability',
        created_at: new Date().toISOString(),
      });
      setTimeLeft(60 * 60);
      setQuestions([
        {
          id: 'q1',
          text: "Select the word that best completes the sentence: The scientist's ___ findings were published in a renowned journal.",
          options: ['Inconclusive', 'Definitive', 'Preliminary', 'Ambiguous'],
          correct_answer: 1,
        },
        {
          id: 'q2',
          text: 'Which of the following options is the closest synonym for "Ephemeral"?',
          options: ['Permanent', 'Transient', 'Eternal', 'Enduring'],
          correct_answer: 1,
        },
        {
          id: 'q3',
          text: 'Identify the grammatically correct sentence from the choices below:',
          options: [
            'Neither of the options are correct.',
            'Neither of the options is correct.',
            'Neither of the option is correct.',
            'Neither of option are correct.',
          ],
          correct_answer: 1,
        },
      ]);
      setLoading(false);
      return;
    }

    // Check 24-hour expiration
    const createdAtTime = new Date(activeQuiz.created_at).getTime();
    const currentTime = Date.now();
    const diffHours = (currentTime - createdAtTime) / (1000 * 60 * 60);

    if (diffHours >= 24) {
      // Soft-expire the quiz
      await supabase.from('quizzes').update({ is_live: false, status: 'archived' }).eq('id', activeQuiz.id);
      setError('This live quiz has expired. Live quizzes are only active for 24 hours.');
      setLoading(false);
      return;
    }

    setQuiz(activeQuiz);
    setTimeLeft((activeQuiz.duration || 15) * 60);

    // 2. Fetch Questions
    const { data: qqData } = await supabase
      .from('quiz_questions')
      .select('*, questions(*)')
      .eq('quiz_id', activeQuiz.id)
      .order('sort_order', { ascending: true });

    if (qqData && qqData.length > 0) {
      const fetchedQs = qqData.map(qq => qq.questions).filter(Boolean);
      // Shuffle the questions array client-side on load
      const shuffled = [...fetchedQs].sort(() => Math.random() - 0.5);
      setQuestions(shuffled.length > 0 ? shuffled : [
        {
          id: 'q1',
          text: "Select the word that best completes the sentence: The scientist's ___ findings were published in a renowned journal.",
          options: ['Inconclusive', 'Definitive', 'Preliminary', 'Ambiguous'],
          correct_answer: 1,
        },
      ]);
    } else {
      setQuestions([
        {
          id: 'q1',
          text: "Select the word that best completes the sentence: The scientist's ___ findings were published in a renowned journal.",
          options: ['Inconclusive', 'Definitive', 'Preliminary', 'Ambiguous'],
          correct_answer: 1,
        },
      ]);
    }
    setLoading(false);
  };

  const handleSelect = (qId: string, index: number) => {
    setSelectedAnswers(prev => ({ ...prev, [qId]: index }));
  };

  const submitQuiz = async () => {
    setFinished(true);
    
    // Calculate Score
    let correctCount = 0;
    const answersData = questions.map(q => {
      const selectedIndex = selectedAnswers[q.id];
      const isCorrect = selectedIndex === q.correct_answer;
      if (isCorrect) correctCount++;
      return { question_id: q.id, selected_index: selectedIndex, is_correct: isCorrect };
    });

    const finalScore = Math.round((correctCount / questions.length) * 100) || 0;
    const earnedXp = Math.round(correctCount * 15); // 15 XP per correct answer

    setScore(finalScore);
    setXpEarned(earnedXp);

    if (finalScore >= (quiz?.passing_score || 60)) {
      confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    }

    // Save Attempt if user exists
    if (user?.id && quiz?.id) {
      let targetQuizId = quiz.id;
      if (targetQuizId === 'demo-live-quiz') {
        const { data: fallbackQuiz } = await supabase.from('quizzes').select('id').eq('status', 'active').limit(1).maybeSingle();
        if (fallbackQuiz?.id) targetQuizId = fallbackQuiz.id;
      }

      if (targetQuizId && targetQuizId !== 'demo-live-quiz') {
        await supabase.from('quiz_attempts').insert({
          student_id: user.id,
          quiz_id: targetQuizId,
          score: finalScore,
          answers: answersData,
          time_taken: Math.max(1, ((quiz.duration || 15) * 60) - timeLeft),
          xp_earned: earnedXp,
          coins_earned: Math.round(earnedXp / 3)
        });
      }
    }

    // Update Profile XP
    if (profile && user?.id) {
      const { error: updateErr } = await supabase.from('profiles').update({
        xp: (profile.xp || 0) + earnedXp,
        coins: (profile.coins || 0) + Math.round(earnedXp / 3)
      }).eq('id', profile.id);
      
      if (!updateErr) {
        refreshProfile();
      }
    }
  };

  const handleStartArena = async () => {
    try {
      const elem = document.documentElement as any;
      const requestMethod = elem.requestFullscreen || elem.webkitRequestFullscreen || elem.mozRequestFullScreen || elem.msRequestFullscreen;
      if (requestMethod && !document.fullscreenElement) {
        await requestMethod.call(elem);
      }
    } catch (e) {
      console.warn('Could not enter fullscreen:', e);
    }
    setStarted(true);
  };

  if (loading) return <div className="min-h-screen bg-[#080915] flex items-center justify-center">Loading Arena...</div>;
  
  if (error) return (
    <div className="min-h-screen bg-[#080915] flex flex-col items-center justify-center p-4">
      <XCircle size={48} className="text-rose-500 mb-4" />
      <h1 className="text-xl font-bold mb-2 !text-white" style={{ color: 'white' }}>Access Denied</h1>
      <p className="text-slate-400 mb-6">{error}</p>
      <button onClick={() => router.push('/dashboard')} className="px-6 py-2 bg-white/10 rounded-xl hover:bg-white/20 transition-colors">Return to Dashboard</button>
    </div>
  );

  const currentQ = questions[currentIndex];
  const formatTime = (secs: number) => `${Math.floor(secs / 60)}:${(secs % 60).toString().padStart(2, '0')}`;

  return (
    <ProctoringGuard
      isActive={started && !finished}
      maxWarnings={1}
      onDisqualify={() => submitQuiz()}
    >
      <div className="min-h-screen bg-[#080915] text-white p-4 md:p-8 flex flex-col relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-purple-500/10 pointer-events-none" />
        
        {!started && !finished ? (
          // Waiting Room
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex-1 flex items-center justify-center relative z-10">
            <div className="p-8 max-w-lg w-full text-center border border-cyan-500/30 bg-slate-900/80 backdrop-blur-md rounded-2xl shadow-2xl">
              <div className="w-16 h-16 bg-cyan-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Zap size={32} className="text-cyan-400 animate-pulse" />
              </div>
              <h1 className="text-2xl font-bold mb-2 !text-white" style={{ color: 'white' }}>{quiz.title}</h1>
              <p className="text-sm text-slate-400 mb-6">{questions.length} Questions • {quiz.duration} Minutes</p>
              
              <div className="space-y-3 mb-6 text-left text-sm bg-white/5 p-4 rounded-xl">
                <div className="flex justify-between"><span>Passing Score:</span> <span className="font-bold text-cyan-400">{quiz.passing_score}%</span></div>
                <div className="flex justify-between"><span>Category:</span> <span className="capitalize">{quiz.category}</span></div>
              </div>

              {/* Proctoring Rules Box */}
              <div className="mb-6 p-4 text-left rounded-xl bg-emerald-950/30 border border-emerald-500/30 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                  <ShieldCheck size={16} /> Anti-Cheat & Proctoring Enabled
                </div>
                <ul className="text-xs text-slate-300 space-y-1.5 list-disc pl-4">
                  <li><strong>Forced Fullscreen Mode:</strong> Test must be taken in full screen.</li>
                  <li><strong>Tab & Focus Monitoring:</strong> Switching tabs or losing window focus issues warnings (Max 1 warning allowed).</li>
                  <li><strong>Security Lock:</strong> Copy, paste, right-click, and developer tools are blocked.</li>
                </ul>
              </div>

              <button onClick={handleStartArena} className="w-full py-4 bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-500 rounded-xl font-bold text-lg text-white hover:shadow-lg hover:shadow-cyan-500/25 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2">
                <Lock size={18} /> ENTER PROCTORED ARENA
              </button>
            </div>
          </motion.div>
        ) : !finished ? (
          // Active Quiz
          <div className="max-w-3xl mx-auto w-full flex-1 flex flex-col relative z-10">
            <div className="flex items-center justify-between mb-8 px-6 py-4 rounded-2xl border border-white/10 bg-slate-900/60 backdrop-blur-md shadow-xl">
              <div>
                <div className="text-xs text-slate-400 font-bold tracking-widest uppercase mb-1">Question {currentIndex + 1} of {questions.length}</div>
                <div className="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <motion.div className="h-full bg-cyan-400" initial={{ width: 0 }} animate={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }} />
                </div>
              </div>
              <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono font-bold text-lg ${timeLeft < 60 ? 'bg-rose-500/20 text-rose-400 animate-pulse' : 'bg-white/10 text-cyan-400'}`}>
                <Clock size={18} /> {formatTime(timeLeft)}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div key={currentIndex} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="flex-1 flex flex-col">
                <h2 className="text-2xl md:text-3xl font-medium leading-relaxed mb-8 !text-white" style={{ color: 'white' }}>{currentQ?.text}</h2>
                
                <div className="space-y-3">
                  {currentQ?.options?.map((opt: string, i: number) => {
                    const isSelected = selectedAnswers[currentQ.id] === i;
                    return (
                      <button key={i} onClick={() => handleSelect(currentQ.id, i)}
                        className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-center justify-between group ${isSelected ? 'border-cyan-500 bg-cyan-500/10' : 'border-white/10 bg-white/5 hover:border-white/30'}`}>
                        <span className="text-lg">{opt}</span>
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-cyan-500' : 'border-white/20 group-hover:border-white/40'}`}>
                          {isSelected && <div className="w-3 h-3 rounded-full bg-cyan-500" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            </AnimatePresence>

            <div className="mt-8 flex justify-between items-center pt-6 border-t border-white/10">
              <button onClick={() => setCurrentIndex(i => Math.max(0, i - 1))} disabled={currentIndex === 0}
                className="px-6 py-2.5 bg-white/5 rounded-xl font-medium disabled:opacity-30 hover:bg-white/10 transition-colors">
                Previous
              </button>
              
              {currentIndex === questions.length - 1 ? (
                <button onClick={submitQuiz} className="flex items-center gap-2 px-8 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-xl font-bold text-white hover:shadow-lg hover:shadow-emerald-500/25 transition-all">
                  Submit Quiz <CheckCircle2 size={18} />
                </button>
              ) : (
                <button onClick={() => setCurrentIndex(i => Math.min(questions.length - 1, i + 1))} className="flex items-center gap-2 px-8 py-2.5 bg-cyan-500 rounded-xl font-bold hover:bg-cyan-400 transition-colors">
                  Next <ArrowRight size={18} />
                </button>
              )}
            </div>
          </div>
        ) : (
          // Results Screen
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex-1 flex items-center justify-center relative z-10">
            <div className="p-10 max-w-lg w-full text-center border border-white/10 bg-slate-900/60 backdrop-blur-md rounded-2xl shadow-xl">
              <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6 shadow-2xl ${score >= (quiz.passing_score || 60) ? 'bg-gradient-to-br from-emerald-400 to-cyan-400 shadow-emerald-500/30' : 'bg-gradient-to-br from-rose-400 to-orange-400 shadow-rose-500/30'}`}>
                <span className="text-4xl font-bold">{score}%</span>
              </div>
              <h1 className="text-3xl font-bold mb-2 !text-white" style={{ color: 'white' }}>{score >= (quiz.passing_score || 60) ? 'Victory!' : 'Keep Practicing'}</h1>
              <p className="text-slate-400 mb-8">{score >= (quiz.passing_score || 60) ? 'You crushed the live arena.' : 'Review your mistakes and try again.'}</p>
              
              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                  <Zap size={20} className="text-amber-400 mx-auto mb-2" />
                  <div className="text-xl font-bold">+{xpEarned}</div>
                  <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">XP Earned</div>
                </div>
                <div className="p-4 bg-white/5 rounded-xl border border-white/10">
                  <Clock size={20} className="text-purple-400 mx-auto mb-2" />
                  <div className="text-xl font-bold">{formatTime((quiz.duration * 60) - timeLeft)}</div>
                  <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Time Taken</div>
                </div>
              </div>

              <button onClick={() => router.push('/dashboard')} className="w-full py-4 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all">
                Return to Command Center
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </ProctoringGuard>
  );
}
