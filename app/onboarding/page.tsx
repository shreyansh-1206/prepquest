'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Check, Clock, Target, Sparkles, Building2, BookOpen } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useUser } from '@/lib/context/UserContext';

const companies = [
  { id: 'tcs', name: 'TCS', logo: '🔷' },
  { id: 'amazon', name: 'Amazon', logo: '🔶' },
  { id: 'infosys', name: 'Infosys', logo: '🟢' },
  { id: 'google', name: 'Google', logo: '🟣' },
  { id: 'wipro', name: 'Wipro', logo: '🔴' },
  { id: 'microsoft', name: 'Microsoft', logo: '🟦' },
  { id: 'cognizant', name: 'Cognizant', logo: '🔵' },
  { id: 'accenture', name: 'Accenture', logo: '🟡' },
];

const prepTypes = [
  { id: 'reading comprehension', label: 'Reading Comprehension', icon: '📖', description: 'Critical reading & passage analysis' },
  { id: 'sentence correction', label: 'Sentence Correction', icon: '🧩', description: 'Grammar structure & syntax correction' },
  { id: 'vocabulary', label: 'Vocabulary', icon: '✨', description: 'Synonyms, antonyms & word usage' },
  { id: 'grammar', label: 'Grammar', icon: '📝', description: 'Parts of speech & subject-verb agreement' },
];

const goalOptions = [
  { value: 15, label: '15 min', desc: 'Casual' },
  { value: 30, label: '30 min', desc: 'Regular' },
  { value: 45, label: '45 min', desc: 'Serious' },
  { value: 60, label: '60 min', desc: 'Intense' },
];

const slideVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 50 : -50, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? -50 : 50, opacity: 0 }),
};

function OnboardingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isReconfigure = searchParams.get('reconfigure') === 'true';
  const stepParam = searchParams.get('step');
  const { completeOnboarding, onboardingComplete, profile } = useUser();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [selectedPrep, setSelectedPrep] = useState<string[]>([]);
  const [dailyGoal, setDailyGoal] = useState(30);
  const [saving, setSaving] = useState(false);

  const totalSteps = 5;

  useEffect(() => {
    if (stepParam) {
      const parsed = parseInt(stepParam, 10);
      if (!isNaN(parsed) && parsed >= 0 && parsed <= 4) {
        setStep(parsed);
      }
    }
  }, [stepParam]);

  useEffect(() => {
    if (isReconfigure && profile) {
      if (profile.target_companies) setSelectedCompanies(profile.target_companies);
      if (profile.prep_types) setSelectedPrep(profile.prep_types);
      if (profile.daily_goal) setDailyGoal(profile.daily_goal);
    }
  }, [isReconfigure, profile]);

  if (onboardingComplete && !isReconfigure) {
    router.push('/dashboard');
    return null;
  }

  const next = () => {
    if (step < totalSteps - 1) { setDirection(1); setStep(s => s + 1); }
  };
  const back = () => {
    if (step > 0) { setDirection(-1); setStep(s => s - 1); }
  };

  const finish = async () => {
    setSaving(true);
    await completeOnboarding({
      targetCompanies: selectedCompanies,
      prepTypes: selectedPrep,
      dailyGoal,
    });
    router.push('/dashboard');
    router.refresh();
  };

  const toggleCompany = (id: string) => {
    setSelectedCompanies(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  };
  const togglePrep = (id: string) => {
    setSelectedPrep(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const stepIcons = [Sparkles, Building2, BookOpen, Clock, Target];

  return (
    <div className="min-h-screen bg-[var(--bg-deep)] flex flex-col items-center justify-center px-4 relative overflow-hidden font-bold">
      {/* Decorative Background Elements */}
      <div className="absolute top-10 left-10 w-32 h-32 bg-[var(--primary)] border-4 border-black -rotate-12 opacity-20" />
      <div className="absolute bottom-10 right-10 w-48 h-48 bg-[var(--secondary)] border-8 border-black rotate-12 opacity-20" />

      {/* Progress Section */}
      <div className="w-full max-w-lg mb-8 relative z-10">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-black uppercase tracking-widest font-mono text-black/40">Step {step + 1} of {totalSteps}</span>
          <span className="text-sm font-black text-black bg-white border-2 border-black px-2 py-0.5 shadow-[2px_2px_0px_#111111]">
            {Math.round(((step + 1) / totalSteps) * 100)}%
          </span>
        </div>
        
        <div className="h-4 bg-black/10 border-2 border-black rounded-none mb-6 overflow-hidden">
          <motion.div
            className="h-full bg-[var(--primary)] border-r-2 border-black"
            animate={{ width: `${((step + 1) / totalSteps) * 100}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>

        <div className="flex justify-between">
          {Array.from({ length: totalSteps }).map((_, i) => {
            const Icon = stepIcons[i];
            const isDone = i < step;
            const isCurrent = i === step;
            return (
              <div key={i} className={cn(
                'w-10 h-10 border-2 border-black flex items-center justify-center transition-all duration-300 shadow-[2px_2px_0px_#111111]',
                isDone ? 'bg-[#d1ff4d] text-black' :
                isCurrent ? 'bg-black text-[var(--primary)] shadow-[4px_4px_0px_var(--primary)]' :
                'bg-white text-black/20'
              )}>
                {isDone ? <Check size={18} strokeWidth={3} /> : <Icon size={18} strokeWidth={3} />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Content Area */}
      <div className="w-full max-w-lg relative z-10">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.25, ease: 'easeInOut' }}
          >
            {step === 0 && (
              <div className="bg-white border-4 border-black p-8 text-center shadow-[8px_8px_0px_#111111]">
                <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }} className="text-7xl mb-8 drop-shadow-[4px_4px_0px_#111111]">🚀</motion.div>
                <h2 className="text-3xl font-display font-bold mb-4 uppercase text-black tracking-tighter">Welcome to Verbal Hub!</h2>
                <p className="text-black font-mono font-bold text-sm mb-8 leading-relaxed">Let&apos;s build your elite interview preparation plan.</p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { icon: '📚', label: 'SMART PRACTICE' },
                    { icon: '🎮', label: 'GAMIFIED' },
                    { icon: '📊', label: 'TRACKING' }
                  ].map(item => (
                    <div key={item.label} className="p-4 border-2 border-black bg-black/5 shadow-[2px_2px_0px_#111111]">
                      <div className="text-2xl mb-1">{item.icon}</div>
                      <div className="text-[9px] font-black tracking-widest text-black/60 uppercase font-mono">{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_#111111]">
                <h2 className="text-2xl font-display font-bold mb-2 uppercase text-black">Target Companies</h2>
                <p className="font-bold font-mono text-black/60 text-xs mb-6 uppercase tracking-widest">Select your dream companies (pick at least 1)</p>
                <div className="grid grid-cols-2 gap-3">
                  {companies.map(company => {
                    const isSelected = selectedCompanies.includes(company.id);
                    return (
                      <motion.button key={company.id} onClick={() => toggleCompany(company.id)}
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                        className={cn('p-4 border-2 transition-all duration-300 text-left flex items-center gap-3 shadow-[2px_2px_0px_#111111]',
                          isSelected ? 'border-black bg-[var(--primary)] shadow-[4px_4px_0px_#111111]' : 'border-black bg-white hover:bg-black/5')}>
                        <span className="text-2xl">{company.logo}</span>
                        <div>
                          <div className="font-bold text-xs text-black uppercase">{company.name}</div>
                          {isSelected && <div className="text-[8px] font-black text-black/60 mt-0.5 uppercase tracking-tighter font-mono">✓ Selected</div>}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_#111111]">
                <h2 className="text-2xl font-display font-bold mb-2 uppercase text-black">Focus Areas</h2>
                <p className="font-bold font-mono text-black/60 text-xs mb-6 uppercase tracking-widest">What do you want to master?</p>
                <div className="space-y-3">
                  {prepTypes.map(prep => {
                    const isSelected = selectedPrep.includes(prep.id);
                    return (
                      <motion.button key={prep.id} onClick={() => togglePrep(prep.id)}
                        whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                        className={cn('w-full p-4 border-2 transition-all duration-300 text-left flex items-center gap-4 shadow-[2px_2px_0px_#111111]',
                          isSelected ? 'border-black bg-[var(--secondary)] shadow-[4px_4px_0px_#111111]' : 'border-black bg-white hover:bg-black/5')}>
                        <div className="w-10 h-10 bg-black border-2 border-black flex items-center justify-center text-xl flex-shrink-0 shadow-[2px_2px_0px_#ffffff]">{prep.icon}</div>
                        <div className="flex-1">
                          <div className="font-bold text-sm text-black uppercase">{prep.label}</div>
                          <div className="text-[10px] font-bold font-mono text-black/60 uppercase">{prep.description}</div>
                        </div>
                        {isSelected && <div className="w-6 h-6 bg-black border-2 border-black flex items-center justify-center shadow-[1px_1px_0px_#ffffff]"><Check size={14} strokeWidth={3} className="text-[var(--primary)]" /></div>}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="bg-white border-4 border-black p-8 shadow-[8px_8px_0px_#111111]">
                <h2 className="text-2xl font-display font-bold mb-2 uppercase text-black">Daily Goal</h2>
                <p className="font-bold font-mono text-black/60 text-xs mb-6 uppercase tracking-widest">How much time can you commit?</p>
                <div className="grid grid-cols-2 gap-4">
                  {goalOptions.map(option => (
                    <motion.button key={option.value} onClick={() => setDailyGoal(option.value)}
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      className={cn('p-6 border-2 transition-all duration-300 text-center shadow-[4px_4px_0px_#111111]',
                        dailyGoal === option.value ? 'border-black bg-[var(--primary)]' : 'border-black bg-white hover:bg-black/5')}>
                      <Clock size={24} strokeWidth={3} className={cn('mx-auto mb-3', dailyGoal === option.value ? 'text-black' : 'text-black/20')} />
                      <div className="text-2xl font-display font-black text-black">{option.label}</div>
                      <div className="text-[10px] font-black text-black/60 font-mono uppercase tracking-widest">{option.desc}</div>
                    </motion.button>
                  ))}
                </div>
                <div className="mt-8 p-4 bg-black border-2 border-black shadow-[4px_4px_0px_var(--primary)]">
                  <p className="text-[10px] font-bold font-mono text-[var(--primary)] text-center uppercase tracking-widest">💡 HABIT {'>'} DURATION. STAY CONSISTENT.</p>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="bg-white border-4 border-black p-8 text-center shadow-[8px_8px_0px_#111111]">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="w-24 h-24 bg-black border-4 border-black flex items-center justify-center mx-auto mb-8 shadow-[4px_4px_0px_var(--primary)]">
                  <Target size={48} strokeWidth={3} className="text-[var(--primary)]" />
                </motion.div>
                <h2 className="text-3xl font-display font-bold mb-4 uppercase text-black">Elite Ready! 🎉</h2>
                <p className="text-black font-mono font-bold text-sm mb-8 leading-relaxed">Your personalized preparation plan is synchronized.</p>
                <div className="space-y-3 text-left">
                  <div className="flex items-center gap-4 p-4 bg-black/5 border-2 border-black">
                    <Building2 size={20} strokeWidth={3} className="text-black" />
                    <span className="text-xs font-black uppercase font-mono">{selectedCompanies.length || 0} Targets Locked</span>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-black/5 border-2 border-black">
                    <BookOpen size={20} strokeWidth={3} className="text-black" />
                    <span className="text-xs font-black uppercase font-mono">{selectedPrep.length || 0} Focus Modules</span>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-black/5 border-2 border-black">
                    <Clock size={20} strokeWidth={3} className="text-black" />
                    <span className="text-xs font-black uppercase font-mono">{dailyGoal} Min Daily Drill</span>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation Controls */}
      <div className="w-full max-w-lg flex items-center justify-between mt-8 relative z-10">
        <motion.button onClick={back} disabled={step === 0}
          className={cn('flex items-center gap-2 px-6 py-3 bg-white border-2 border-black text-xs font-black uppercase transition-all shadow-[2px_2px_0px_#111111]',
            step === 0 ? 'opacity-0 pointer-events-none' : 'hover:bg-black hover:text-white')}>
          <ArrowLeft size={16} strokeWidth={3} /> Back
        </motion.button>

        {step < totalSteps - 1 ? (
          <motion.button onClick={next}
            className="flex items-center gap-2 px-8 py-4 bg-black border-2 border-black text-[var(--primary)] text-sm font-black uppercase hover:shadow-[4px_4px_0px_#ffffff] transition-all shadow-[4px_4px_0px_#111111]">
            Next Phase <ArrowRight size={18} strokeWidth={3} />
          </motion.button>
        ) : (
          <motion.button onClick={finish} disabled={saving}
            className="flex items-center gap-2 px-8 py-4 bg-[#d1ff4d] border-2 border-black text-black text-sm font-black uppercase hover:shadow-[4px_4px_0px_#111111] transition-all shadow-[4px_4px_0px_#111111]">
            {saving ? <div className="w-5 h-5 border-4 border-black border-t-white rounded-none animate-spin" /> : 'Launch Arena 🚀'}
          </motion.button>
        )}
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--bg-deep)] flex items-center justify-center font-bold text-black">Loading Preferences...</div>}>
      <OnboardingContent />
    </Suspense>
  );
}
