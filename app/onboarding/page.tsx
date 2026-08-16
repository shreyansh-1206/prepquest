'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Check, Clock, Target, Sparkles, Building2, BookOpen } from 'lucide-react';
import { useUser } from '@/lib/context/UserContext';

const companies = [
  { id: 'tcs',        name: 'TCS',        logo: '🔷' },
  { id: 'amazon',     name: 'Amazon',     logo: '📦' },
  { id: 'infosys',    name: 'Infosys',    logo: '💙' },
  { id: 'google',     name: 'Google',     logo: '🌐' },
  { id: 'wipro',      name: 'Wipro',      logo: '🌿' },
  { id: 'microsoft',  name: 'Microsoft',  logo: '🟦' },
  { id: 'cognizant',  name: 'Cognizant',  logo: '🔵' },
  { id: 'accenture',  name: 'Accenture',  logo: '🟡' },
];

const prepTypes = [
  { id: 'reading comprehension', label: 'Reading Comprehension', icon: '📖', description: 'Critical reading & passage analysis',     color: '#6D5DFC' },
  { id: 'sentence correction',   label: 'Sentence Correction',   icon: '🧩', description: 'Grammar structure & syntax correction',   color: '#3B82F6' },
  { id: 'vocabulary',            label: 'Vocabulary',            icon: '✨', description: 'Synonyms, antonyms & word usage',         color: '#22C55E' },
  { id: 'grammar',               label: 'Grammar',               icon: '📝', description: 'Parts of speech & subject-verb agreement', color: '#F59E0B' },
];

const goalOptions = [
  { value: 15, label: '15 min', desc: 'Casual',  icon: '☕' },
  { value: 30, label: '30 min', desc: 'Regular', icon: '📚' },
  { value: 45, label: '45 min', desc: 'Serious', icon: '🔥' },
  { value: 60, label: '60 min', desc: 'Intense', icon: '⚡' },
];

const slideVariants = {
  enter: (d: number) => ({ x: d > 0 ? 40 : -40, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit:  (d: number) => ({ x: d > 0 ? -40 : 40,  opacity: 0 }),
};

const stepIcons = [Sparkles, Building2, BookOpen, Clock, Target];
const stepLabels = ['Welcome', 'Companies', 'Focus Areas', 'Daily Goal', 'Ready!'];

function OnboardingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isReconfigure = searchParams.get('reconfigure') === 'true';
  const stepParam = searchParams.get('step');
  const { completeOnboarding, onboardingComplete, profile, user, isLoading } = useUser();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [selectedPrep, setSelectedPrep] = useState<string[]>([]);
  const [dailyGoal, setDailyGoal] = useState(30);
  const [saving, setSaving] = useState(false);
  const totalSteps = 5;

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (stepParam) { const p = parseInt(stepParam, 10); if (!isNaN(p) && p >= 0 && p <= 4) setStep(p); }
  }, [stepParam]);

  useEffect(() => {
    if (isReconfigure && profile) {
      if (profile.target_companies) setSelectedCompanies(profile.target_companies);
      if (profile.prep_types) setSelectedPrep(profile.prep_types);
      if (profile.daily_goal) setDailyGoal(profile.daily_goal);
    }
  }, [isReconfigure, profile]);

  if (onboardingComplete && !isReconfigure) { router.push('/dashboard'); return null; }

  const next = () => { if (step < totalSteps - 1) { setDirection(1); setStep(s => s + 1); } };
  const back = () => { if (step > 0) { setDirection(-1); setStep(s => s - 1); } };
  const finish = async () => {
    setSaving(true);
    await completeOnboarding({ targetCompanies: selectedCompanies, prepTypes: selectedPrep, dailyGoal });
    router.push('/dashboard');
    router.refresh();
  };

  const toggleCompany = (id: string) => setSelectedCompanies(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  const togglePrep = (id: string) => setSelectedPrep(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10 relative overflow-hidden" style={{ background: 'var(--color-bg)' }}>
      {/* Soft glow bg */}
      <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse at 50% 0%, rgba(109,93,252,0.08) 0%, transparent 60%)' }} />

      {/* Logo */}
      <div className="flex items-center gap-2 mb-8">
        <div className="w-8 h-8 flex items-center justify-center text-white font-bold text-sm" style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-sm)' }}>P</div>
        <span className="font-bold" style={{ color: 'var(--color-text-primary)' }}>PrepQuest</span>
      </div>

      {/* Step Indicators */}
      <div className="w-full max-w-lg mb-6">
        <div className="flex justify-between mb-3">
          <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Step {step + 1} of {totalSteps}</span>
          <span className="text-xs font-semibold" style={{ color: 'var(--color-primary)' }}>{Math.round(((step + 1) / totalSteps) * 100)}%</span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden mb-4" style={{ background: 'var(--color-surface-secondary)' }}>
          <motion.div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))' }}
            animate={{ width: `${((step + 1) / totalSteps) * 100}%` }} transition={{ duration: 0.4, ease: 'easeOut' }} />
        </div>
        <div className="flex justify-between gap-2">
          {Array.from({ length: totalSteps }).map((_, i) => {
            const Icon = stepIcons[i];
            const isDone = i < step;
            const isCurrent = i === step;
            return (
              <div key={i} className="flex flex-col items-center gap-1.5 flex-1">
                <div className="w-9 h-9 flex items-center justify-center transition-all duration-300"
                  style={{ background: isDone ? 'var(--color-success)' : isCurrent ? 'var(--color-primary)' : 'var(--color-surface)', borderRadius: 'var(--radius-full)', border: `2px solid ${isDone ? 'transparent' : isCurrent ? 'var(--color-primary)' : 'var(--color-border)'}`, boxShadow: isCurrent ? 'var(--shadow-primary)' : 'none' }}>
                  {isDone ? <Check size={16} className="text-white" /> : <Icon size={16} style={{ color: isCurrent ? 'white' : 'var(--color-text-muted)' }} />}
                </div>
                <span className="text-xs hidden sm:block" style={{ color: isCurrent ? 'var(--color-primary)' : 'var(--color-text-muted)', fontWeight: isCurrent ? 600 : 400 }}>{stepLabels[i]}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Content card */}
      <div className="w-full max-w-lg">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div key={step} custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="p-7" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-2xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-3)' }}>

            {/* Step 0 — Welcome */}
            {step === 0 && (
              <div className="text-center">
                <motion.div animate={{ scale: [1, 1.08, 1] }} transition={{ duration: 2, repeat: Infinity }} className="text-6xl mb-6">🚀</motion.div>
                <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>Welcome to PrepQuest!</h2>
                <p className="text-sm mb-7" style={{ color: 'var(--color-text-muted)' }}>Let's set up your personalized preparation plan in just a few steps.</p>
                <div className="grid grid-cols-3 gap-3">
                  {[{ icon: '📚', label: 'Smart Practice' }, { icon: '⚡', label: 'Practice Quizzes' }, { icon: '📊', label: 'Progress Tracking' }].map(item => (
                    <div key={item.label} className="p-4" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                      <div className="text-2xl mb-1.5">{item.icon}</div>
                      <div className="text-xs font-medium" style={{ color: 'var(--color-text-secondary)' }}>{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Step 1 — Companies */}
            {step === 1 && (
              <div>
                <h2 className="text-lg font-bold mb-1" style={{ color: 'var(--color-text-primary)' }}>Target Companies</h2>
                <p className="text-sm mb-5" style={{ color: 'var(--color-text-muted)' }}>Select your dream companies (at least 1)</p>
                <div className="grid grid-cols-2 gap-3">
                  {companies.map(company => {
                    const isSelected = selectedCompanies.includes(company.id);
                    return (
                      <button key={company.id} onClick={() => toggleCompany(company.id)}
                        className="p-3 text-left flex items-center gap-3 transition-all duration-150"
                        style={{ background: isSelected ? 'var(--color-primary-subtle)' : 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: `1.5px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-border)'}` }}>
                        <span className="text-xl">{company.logo}</span>
                        <div>
                          <div className="text-sm font-medium" style={{ color: isSelected ? 'var(--color-primary)' : 'var(--color-text-primary)' }}>{company.name}</div>
                          {isSelected && <div className="text-xs" style={{ color: 'var(--color-primary)' }}>✓ Selected</div>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 2 — Focus Areas */}
            {step === 2 && (
              <div>
                <h2 className="text-lg font-bold mb-1" style={{ color: 'var(--color-text-primary)' }}>Focus Areas</h2>
                <p className="text-sm mb-5" style={{ color: 'var(--color-text-muted)' }}>What do you want to master?</p>
                <div className="space-y-3">
                  {prepTypes.map(prep => {
                    const isSelected = selectedPrep.includes(prep.id);
                    return (
                      <button key={prep.id} onClick={() => togglePrep(prep.id)}
                        className="w-full p-4 text-left flex items-center gap-4 transition-all duration-150"
                        style={{ background: isSelected ? `${prep.color}08` : 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: `1.5px solid ${isSelected ? prep.color : 'var(--color-border)'}` }}>
                        <div className="w-10 h-10 flex items-center justify-center text-xl flex-shrink-0" style={{ background: isSelected ? `${prep.color}15` : 'var(--color-surface)', borderRadius: 'var(--radius-md)' }}>
                          {prep.icon}
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium" style={{ color: isSelected ? prep.color : 'var(--color-text-primary)' }}>{prep.label}</div>
                          <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{prep.description}</div>
                        </div>
                        {isSelected && <Check size={16} style={{ color: prep.color, flexShrink: 0 }} />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 3 — Daily Goal */}
            {step === 3 && (
              <div>
                <h2 className="text-lg font-bold mb-1" style={{ color: 'var(--color-text-primary)' }}>Daily Goal</h2>
                <p className="text-sm mb-5" style={{ color: 'var(--color-text-muted)' }}>How much time can you commit each day?</p>
                <div className="grid grid-cols-2 gap-3 mb-5">
                  {goalOptions.map(option => (
                    <button key={option.value} onClick={() => setDailyGoal(option.value)}
                      className="p-5 text-center transition-all duration-150"
                      style={{ background: dailyGoal === option.value ? 'var(--color-primary-subtle)' : 'var(--color-surface-secondary)', borderRadius: 'var(--radius-xl)', border: `1.5px solid ${dailyGoal === option.value ? 'var(--color-primary)' : 'var(--color-border)'}`, boxShadow: dailyGoal === option.value ? 'var(--shadow-primary)' : 'none' }}>
                      <div className="text-2xl mb-2">{option.icon}</div>
                      <div className="text-lg font-bold" style={{ color: dailyGoal === option.value ? 'var(--color-primary)' : 'var(--color-text-primary)' }}>{option.label}</div>
                      <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{option.desc}</div>
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2 p-3 text-sm" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(109,93,252,0.15)', color: 'var(--color-primary)' }}>
                  💡 Habit beats duration. Stay consistent.
                </div>
              </div>
            )}

            {/* Step 4 — Ready */}
            {step === 4 && (
              <div className="text-center">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="w-20 h-20 flex items-center justify-center mx-auto mb-6"
                  style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-full)', boxShadow: 'var(--shadow-primary-lg)' }}>
                  <Target size={36} className="text-white" />
                </motion.div>
                <h2 className="text-xl font-bold mb-2" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.02em' }}>All Set! 🎉</h2>
                <p className="text-sm mb-6" style={{ color: 'var(--color-text-muted)' }}>Your personalized preparation plan is ready.</p>
                <div className="space-y-3 text-left">
                  {[
                    { icon: Building2, label: `${selectedCompanies.length} Companies targeted` },
                    { icon: BookOpen,  label: `${selectedPrep.length} Focus areas selected` },
                    { icon: Clock,    label: `${dailyGoal} min daily goal` },
                  ].map(({ icon: Icon, label }) => (
                    <div key={label} className="flex items-center gap-3 p-3" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                      <div className="w-8 h-8 flex items-center justify-center" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-sm)' }}>
                        <Icon size={14} style={{ color: 'var(--color-primary)' }} />
                      </div>
                      <span className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="w-full max-w-lg flex items-center justify-between mt-6">
        <button onClick={back} disabled={step === 0}
          className="btn-ghost px-6 py-2.5 gap-2 disabled:opacity-0 disabled:pointer-events-none">
          <ArrowLeft size={15} /> Back
        </button>
        {step < totalSteps - 1 ? (
          <button onClick={next} className="btn-primary px-7 py-2.5 gap-2">
            Continue <ArrowRight size={15} />
          </button>
        ) : (
          <button onClick={finish} disabled={saving} className="btn-primary px-7 py-2.5 gap-2">
            {saving ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Launch Dashboard 🚀'}
          </button>
        )}
      </div>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--color-bg)' }}><div className="w-8 h-8 border-2 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }} /></div>}>
      <OnboardingContent />
    </Suspense>
  );
}
