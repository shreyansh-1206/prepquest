'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowLeft, Check, Clock, Target, Sparkles, Building2, BookOpen } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useUser } from '@/lib/context/UserContext';

const companies = [
  { id: 'tcs', name: 'TCS', logo: '🔷', color: '#3b82f6' },
  { id: 'amazon', name: 'Amazon', logo: '🔶', color: '#f59e0b' },
  { id: 'infosys', name: 'Infosys', logo: '🟢', color: '#10b981' },
  { id: 'google', name: 'Google', logo: '🟣', color: '#8b5cf6' },
  { id: 'wipro', name: 'Wipro', logo: '🔴', color: '#f43f5e' },
  { id: 'microsoft', name: 'Microsoft', logo: '🟦', color: '#3b82f6' },
  { id: 'cognizant', name: 'Cognizant', logo: '🔵', color: '#06b6d4' },
  { id: 'accenture', name: 'Accenture', logo: '🟡', color: '#a78bfa' },
];

const prepTypes = [
  { id: 'amcat', label: 'AMCAT', icon: '📝', description: 'AMCAT standardized test prep' },
  { id: 'aptitude', label: 'Aptitude', icon: '🧮', description: 'Quantitative & numerical ability' },
  { id: 'coding', label: 'Coding', icon: '💻', description: 'DSA, algorithms & programming' },
  { id: 'reasoning', label: 'Reasoning', icon: '🧩', description: 'Logical & analytical reasoning' },
  { id: 'verbal', label: 'Verbal', icon: '📖', description: 'English & communication skills' },
  { id: 'technical', label: 'Technical', icon: '⚙️', description: 'Core CS & technical concepts' },
];

const goalOptions = [
  { value: 15, label: '15 min', desc: 'Casual' },
  { value: 30, label: '30 min', desc: 'Regular' },
  { value: 45, label: '45 min', desc: 'Serious' },
  { value: 60, label: '60 min', desc: 'Intense' },
];

const slideVariants = {
  enter: (direction: number) => ({ x: direction > 0 ? 300 : -300, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({ x: direction > 0 ? -300 : 300, opacity: 0 }),
};

export default function OnboardingPage() {
  const router = useRouter();
  const { completeOnboarding, onboardingComplete } = useUser();
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [selectedCompanies, setSelectedCompanies] = useState<string[]>([]);
  const [selectedPrep, setSelectedPrep] = useState<string[]>([]);
  const [dailyGoal, setDailyGoal] = useState(30);
  const [showConfetti, setShowConfetti] = useState(false);
  const [saving, setSaving] = useState(false);

  const totalSteps = 5;

  // If already onboarded, redirect
  if (onboardingComplete) {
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
    setShowConfetti(true);
    setTimeout(() => { router.push('/dashboard'); router.refresh(); }, 2000);
  };

  const toggleCompany = (id: string) => {
    setSelectedCompanies(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  };
  const togglePrep = (id: string) => {
    setSelectedPrep(prev => prev.includes(id) ? prev.filter(p => p !== id) : [...prev, id]);
  };

  const stepIcons = [Sparkles, Building2, BookOpen, Clock, Target];

  return (
    <div className="min-h-screen bg-[#0a0b14] flex flex-col items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute top-0 left-1/3 w-[500px] h-[500px] bg-purple-500/8 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 right-1/3 w-[400px] h-[400px] bg-cyan-500/6 rounded-full blur-[120px]" />

      {/* Confetti */}
      {showConfetti && (
        <div className="fixed inset-0 z-50 pointer-events-none">
          {Array.from({ length: 50 }).map((_, i) => (
            <div
              key={i}
              className="absolute animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-${Math.random() * 20}%`,
                animationDelay: `${Math.random() * 2}s`,
                width: '8px', height: '8px',
                borderRadius: Math.random() > 0.5 ? '50%' : '0',
                background: ['#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e'][Math.floor(Math.random() * 5)],
              }}
            />
          ))}
        </div>
      )}

      {/* Progress Bar */}
      <div className="w-full max-w-lg mb-8 relative z-10">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs text-slate-500">Step {step + 1} of {totalSteps}</span>
          <span className="text-xs text-purple-400 font-medium">{Math.round(((step + 1) / totalSteps) * 100)}%</span>
        </div>
        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full progress-gradient"
            animate={{ width: `${((step + 1) / totalSteps) * 100}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>
        <div className="flex justify-between mt-3">
          {Array.from({ length: totalSteps }).map((_, i) => {
            const Icon = stepIcons[i];
            return (
              <div key={i} className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all duration-300',
                i < step ? 'bg-purple-500 text-white' :
                i === step ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40' :
                'bg-white/5 text-slate-600'
              )}>
                {i < step ? <Check size={14} /> : <Icon size={14} />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div className="w-full max-w-lg relative z-10">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.3, ease: 'easeInOut' }}
          >
            {step === 0 && (
              <div className="glass-card p-8 text-center">
                <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }} className="text-6xl mb-6">🚀</motion.div>
                <h2 className="text-2xl font-bold mb-3">Welcome to PrepQuest!</h2>
                <p className="text-slate-400 mb-6 leading-relaxed">Let&apos;s set up your personalized interview preparation plan in just a few steps.</p>
                <div className="grid grid-cols-3 gap-3 text-center">
                  {[{ icon: '📚', label: 'Smart Practice' }, { icon: '🎮', label: 'Gamified Learning' }, { icon: '📊', label: 'Track Progress' }].map(item => (
                    <div key={item.label} className="p-3 bg-white/5 rounded-xl">
                      <div className="text-2xl mb-1">{item.icon}</div>
                      <div className="text-[10px] text-slate-500">{item.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="glass-card p-8">
                <h2 className="text-xl font-bold mb-2">Choose Your Target Companies</h2>
                <p className="text-slate-400 text-sm mb-6">Select the companies you&apos;re preparing for (pick at least 1)</p>
                <div className="grid grid-cols-2 gap-3">
                  {companies.map(company => {
                    const isSelected = selectedCompanies.includes(company.id);
                    return (
                      <motion.button key={company.id} onClick={() => toggleCompany(company.id)}
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                        className={cn('p-4 rounded-xl border-2 transition-all duration-300 text-left flex items-center gap-3',
                          isSelected ? 'border-purple-500/60 bg-purple-500/10' : 'border-white/5 bg-white/[0.02] hover:bg-white/5')}>
                        <span className="text-2xl">{company.logo}</span>
                        <div>
                          <div className="font-semibold text-sm">{company.name}</div>
                          {isSelected && <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="text-[10px] text-purple-400 mt-0.5">✓ Selected</motion.div>}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="glass-card p-8">
                <h2 className="text-xl font-bold mb-2">Choose Preparation Types</h2>
                <p className="text-slate-400 text-sm mb-6">What areas do you want to focus on?</p>
                <div className="space-y-3">
                  {prepTypes.map(prep => {
                    const isSelected = selectedPrep.includes(prep.id);
                    return (
                      <motion.button key={prep.id} onClick={() => togglePrep(prep.id)}
                        whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                        className={cn('w-full p-4 rounded-xl border-2 transition-all duration-300 text-left flex items-center gap-4',
                          isSelected ? 'border-purple-500/60 bg-purple-500/10' : 'border-white/5 bg-white/[0.02] hover:bg-white/5')}>
                        <span className="text-2xl">{prep.icon}</span>
                        <div className="flex-1">
                          <div className="font-semibold text-sm">{prep.label}</div>
                          <div className="text-[11px] text-slate-500">{prep.description}</div>
                        </div>
                        {isSelected && <div className="w-6 h-6 rounded-full bg-purple-500 flex items-center justify-center"><Check size={14} className="text-white" /></div>}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="glass-card p-8">
                <h2 className="text-xl font-bold mb-2">Set Your Daily Goal</h2>
                <p className="text-slate-400 text-sm mb-6">How much time can you commit each day?</p>
                <div className="grid grid-cols-2 gap-3">
                  {goalOptions.map(option => (
                    <motion.button key={option.value} onClick={() => setDailyGoal(option.value)}
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      className={cn('p-6 rounded-xl border-2 transition-all duration-300 text-center',
                        dailyGoal === option.value ? 'border-purple-500/60 bg-purple-500/10' : 'border-white/5 bg-white/[0.02] hover:bg-white/5')}>
                      <Clock size={24} className={cn('mx-auto mb-2', dailyGoal === option.value ? 'text-purple-400' : 'text-slate-500')} />
                      <div className="text-2xl font-bold mb-1">{option.label}</div>
                      <div className="text-xs text-slate-500">{option.desc}</div>
                    </motion.button>
                  ))}
                </div>
                <div className="mt-6 p-4 bg-purple-500/5 rounded-xl border border-purple-500/10">
                  <p className="text-xs text-slate-400 text-center">💡 Consistency matters more than duration. Even 15 minutes daily will build strong habits!</p>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="glass-card p-8 text-center">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center mx-auto mb-6">
                  <Target size={36} className="text-white" />
                </motion.div>
                <h2 className="text-2xl font-bold mb-3">You&apos;re All Set! 🎉</h2>
                <p className="text-slate-400 mb-6 leading-relaxed">Your personalized study plan is ready. Let&apos;s start preparing to ace those interviews!</p>
                <div className="space-y-3 text-left mb-6">
                  <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                    <Building2 size={16} className="text-purple-400" />
                    <span className="text-sm text-slate-300">{selectedCompanies.length || 0} companies selected</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                    <BookOpen size={16} className="text-cyan-400" />
                    <span className="text-sm text-slate-300">{selectedPrep.length || 0} prep areas chosen</span>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl">
                    <Clock size={16} className="text-emerald-400" />
                    <span className="text-sm text-slate-300">{dailyGoal} minutes daily goal</span>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Navigation */}
      <div className="w-full max-w-lg flex items-center justify-between mt-6 relative z-10">
        <motion.button onClick={back} disabled={step === 0} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          className={cn('flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all',
            step === 0 ? 'opacity-0 pointer-events-none' : 'text-slate-400 hover:text-white bg-white/5 hover:bg-white/10')}>
          <ArrowLeft size={16} /> Back
        </motion.button>

        {step < totalSteps - 1 ? (
          <motion.button onClick={next} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-500 rounded-xl text-white text-sm font-semibold hover:shadow-lg hover:shadow-purple-500/25 transition-all">
            Continue <ArrowRight size={16} />
          </motion.button>
        ) : (
          <motion.button onClick={finish} disabled={saving} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-xl text-white text-sm font-semibold hover:shadow-lg hover:shadow-purple-500/25 transition-all disabled:opacity-60">
            {saving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Launch Dashboard 🚀'}
          </motion.button>
        )}
      </div>
    </div>
  );
}
