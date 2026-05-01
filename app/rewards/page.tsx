'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { spinPrizes } from '@/lib/mock-data/game';
import { useUser } from '@/lib/context/UserContext';
import { ArrowLeft, Gift, Sparkles, Star, Coins } from 'lucide-react';
import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';

export default function SpinWheelPage() {
  const { addXP, addCoins, gainHeart } = useUser();
  const [spinAvailable, setSpinAvailable] = React.useState(true);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<typeof spinPrizes[0] | null>(null);
  const [showResult, setShowResult] = useState(false);

  const segmentAngle = 360 / spinPrizes.length;

  const spin = useCallback(() => {
    if (spinning || !spinAvailable) return;
    setSpinning(true);
    setShowResult(false);
    setResult(null);

    // Weighted random
    const rand = Math.random();
    let cumulative = 0;
    let winnerIdx = 0;
    for (let i = 0; i < spinPrizes.length; i++) {
      cumulative += spinPrizes[i].probability;
      if (rand <= cumulative) { winnerIdx = i; break; }
    }

    const prize = spinPrizes[winnerIdx];
    const targetAngle = 360 - (winnerIdx * segmentAngle + segmentAngle / 2);
    const spins = 5 + Math.random() * 3;
    const finalRotation = rotation + spins * 360 + targetAngle;

    setRotation(finalRotation);

    setTimeout(() => {
      setResult(prize);
      setSpinning(false);
      setShowResult(true);
      setSpinAvailable(false);

      // Apply reward
      if (prize.type === 'xp') addXP(prize.value);
      else if (prize.type === 'coins') addCoins(prize.value);
      else if (prize.type === 'hearts') gainHeart();
    }, 4500);
  }, [spinning, spinAvailable, rotation, segmentAngle, addXP, addCoins, gainHeart]);

  return (
    <AppShell>
      <div className="max-w-lg mx-auto text-center">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-6 text-left">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors mb-4">
            <ArrowLeft size={16} /> Dashboard
          </Link>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Gift size={24} className="text-amber-400" /> Daily Reward</h1>
          <p className="text-sm text-slate-400">Spin the wheel for free rewards every day!</p>
        </motion.div>

        {/* Wheel */}
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}
          className="relative w-72 h-72 mx-auto mb-8">

          {/* Pointer */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 z-20">
            <div className="w-0 h-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent border-t-amber-400 drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]" />
          </div>

          {/* Wheel */}
          <motion.div
            className="w-full h-full rounded-full border-4 border-purple-500/30 shadow-[0_0_30px_rgba(139,92,246,0.15)] relative overflow-hidden"
            style={{ rotate: rotation }}
            animate={{ rotate: rotation }}
            transition={{ duration: 4.5, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {spinPrizes.map((prize, i) => {
              const angle = i * segmentAngle;
              return (
                <div key={prize.id}
                  className="absolute inset-0 origin-center"
                  style={{ transform: `rotate(${angle}deg)` }}>
                  <div className="absolute top-0 left-1/2 w-px h-1/2 origin-bottom"
                    style={{ background: 'rgba(255,255,255,0.08)' }} />
                  <div className="absolute flex flex-col items-center"
                    style={{
                      top: '18%',
                      left: '50%',
                      transform: `translateX(-50%) rotate(${segmentAngle / 2}deg)`,
                    }}>
                    <span className="text-lg">{prize.icon}</span>
                    <span className="text-[7px] font-bold text-white/80 mt-0.5">{prize.label}</span>
                  </div>
                </div>
              );
            })}

            {/* Center */}
            <div className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-[#111227] border-2 border-purple-500/30 flex items-center justify-center z-10">
              <Sparkles size={20} className="text-purple-400" />
            </div>

            {/* Conic gradient background */}
            <div className="absolute inset-0 rounded-full" style={{
              background: `conic-gradient(${spinPrizes.map((p, i) => `${p.color}33 ${i * segmentAngle}deg ${(i + 1) * segmentAngle}deg`).join(', ')})`,
            }} />
          </motion.div>
        </motion.div>

        {/* Spin Button */}
        <motion.button
          onClick={spin}
          disabled={spinning || !spinAvailable}
          whileHover={!spinning && spinAvailable ? { scale: 1.05 } : {}}
          whileTap={!spinning && spinAvailable ? { scale: 0.95 } : {}}
          className={`px-10 py-4 rounded-2xl text-lg font-bold transition-all ${
            !spinAvailable
              ? 'bg-white/5 text-slate-500 cursor-not-allowed'
              : spinning
              ? 'bg-purple-500/30 text-purple-400 cursor-wait'
              : 'bg-gradient-to-r from-purple-500 to-amber-500 text-white shadow-lg shadow-purple-500/25 hover:shadow-xl hover:shadow-purple-500/30'
          }`}
        >
          {spinning ? '✨ Spinning...' : !spinAvailable ? '🔒 Come back tomorrow!' : '🎰 SPIN!'}
        </motion.button>

        {/* Result */}
        <AnimatePresence>
          {showResult && result && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-8 glass-card p-6 inline-block"
            >
              <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.5 }}
                className="text-5xl mb-3">{result.icon}</motion.div>
              <h3 className="text-xl font-bold mb-1">
                {result.type === 'nothing' ? 'Try again tomorrow!' : `You won ${result.label}!`}
              </h3>
              <p className="text-sm text-slate-400">
                {result.type === 'xp' && 'XP added to your total!'}
                {result.type === 'coins' && 'Coins added to your wallet!'}
                {result.type === 'hearts' && 'Heart restored!'}
                {result.type === 'powerup' && 'Power-up added to your inventory!'}
                {result.type === 'nothing' && 'Better luck next time!'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
