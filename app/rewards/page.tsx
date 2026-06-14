'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { spinPrizes } from '@/lib/mock-data/game';
import { useUser } from '@/lib/context/UserContext';
import { ArrowLeft, Gift, Sparkles } from 'lucide-react';
import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import { cn } from '@/lib/cn';

export default function SpinWheelPage() {
  const { addXP, addCoins, gainHeart, refreshProfile } = useUser();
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

      refreshProfile();
    }, 4500);
  }, [spinning, spinAvailable, rotation, segmentAngle, addXP, addCoins, gainHeart, refreshProfile]);

  return (
    <AppShell>
      <div className="max-w-xl mx-auto bg-white border-4 border-black p-8 md:p-12 shadow-[12px_12px_0px_#000] text-black relative z-10 text-center my-6">
        <div className="mb-8 text-left border-b-4 border-black pb-4">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-black/40 hover:text-black transition-colors mb-4 font-mono">
            <ArrowLeft size={14} strokeWidth={4} /> Back to Dashboard
          </Link>
          <h1 className="text-3xl font-black uppercase tracking-tighter text-black flex items-center gap-3">
            <Gift size={28} strokeWidth={4} className="text-[var(--primary)]" /> Daily Reward Protocol
          </h1>
          <p className="text-xs font-black font-mono text-black/40 mt-1 uppercase tracking-widest">
            Spin the wheel for complimentary resources every 24 hours
          </p>
        </div>

        {/* Wheel Container */}
        <div className="relative w-80 h-80 mx-auto mb-10 flex items-center justify-center">
          {/* Pointer */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-4 z-20">
            <div className="w-0 h-0 border-l-[16px] border-r-[16px] border-t-[28px] border-l-transparent border-r-transparent border-t-black drop-shadow-[3px_3px_0px_rgba(0,0,0,0.2)]" />
            <div className="w-0 h-0 border-l-[12px] border-r-[12px] border-t-[22px] border-l-transparent border-r-transparent border-t-[var(--primary)] absolute top-0.5 left-1/2 -translate-x-1/2" />
          </div>

          {/* Wheel */}
          <motion.div
            className="w-full h-full rounded-full border-4 border-black relative overflow-hidden bg-transparent shadow-[6px_6px_0px_#000]"
            animate={{ rotate: rotation }}
            transition={{ duration: 4.5, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {spinPrizes.map((prize, i) => {
              const angle = i * segmentAngle;
              return (
                <div key={prize.id}
                  className="absolute inset-0 origin-center"
                  style={{ transform: `rotate(${angle}deg)` }}>
                  {/* Sector divider line */}
                  <div className="absolute top-0 left-1/2 w-1 h-1/2 origin-bottom bg-black" />
                  
                  {/* Container rotated to the center of the sector */}
                  <div className="absolute inset-0 origin-center"
                    style={{ transform: `rotate(${segmentAngle / 2}deg)` }}>
                    
                    {/* Aligned radially: icon at the outer rim, text running inwards */}
                    <div className="absolute flex items-center gap-1.5"
                      style={{
                        top: '24%',
                        left: '50%',
                        transform: 'translate(-50%, -50%) rotate(90deg)',
                        transformOrigin: 'center center',
                        width: '105px',
                        justifyContent: 'flex-start',
                      }}>
                      <span className="text-2xl filter drop-shadow-[1.5px_1.5px_0px_rgba(0,0,0,0.8)] flex-shrink-0">{prize.icon}</span>
                      <span className="text-[9px] font-black text-white uppercase tracking-wider filter drop-shadow-[1px_1px_0px_rgba(0,0,0,0.9)] font-mono truncate">{prize.label}</span>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Center Hub */}
            <div className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-white border-4 border-black flex items-center justify-center z-10 shadow-[3px_3px_0px_#000]">
              <Sparkles size={24} className="text-black" />
            </div>

            {/* Conic gradient background */}
            <div className="absolute inset-0 rounded-full -z-10" style={{
              background: `conic-gradient(${spinPrizes.map((p, i) => `${p.color} ${i * segmentAngle}deg ${(i + 1) * segmentAngle}deg`).join(', ')})`,
            }} />
          </motion.div>
        </div>

        {/* Spin Button */}
        <button
          onClick={spin}
          disabled={spinning || !spinAvailable}
          className={cn(
            "px-10 py-5 border-4 border-black text-sm font-black uppercase tracking-widest transition-all shadow-[6px_6px_0px_#000] font-mono",
            !spinAvailable
              ? "bg-black/5 text-black/30 cursor-not-allowed shadow-none translate-x-[2px] translate-y-[2px]"
              : spinning
              ? "bg-[var(--primary)] text-black cursor-wait shadow-none translate-x-[2px] translate-y-[2px]"
              : "bg-[var(--primary)] text-black hover:bg-black hover:text-[var(--primary)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]"
          )}
        >
          {spinning ? '✨ Spinning...' : !spinAvailable ? '🔒 Protocol Locked (24h)' : '🎰 Spin Wheel'}
        </button>

        {/* Result Area */}
        <AnimatePresence>
          {showResult && result && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-10 bg-white border-4 border-black p-6 inline-block shadow-[6px_6px_0px_#000] text-black w-full"
            >
              <motion.div animate={{ scale: [1, 1.25, 1], rotate: [0, -5, 5, 0] }} transition={{ duration: 0.5 }}
                className="text-5xl mb-3">{result.icon}</motion.div>
              <h3 className="text-xl font-black uppercase tracking-tight mb-1">
                {result.type === 'nothing' ? 'Try again tomorrow!' : `Received: ${result.label}!`}
              </h3>
              <p className="text-xs font-black font-mono text-black/40 uppercase tracking-widest">
                {result.type === 'xp' && 'Experience points injected into your profile.'}
                {result.type === 'coins' && 'Coins added to your secure wallet.'}
                {result.type === 'hearts' && 'Energy heart restored to maximum capacity.'}
                {result.type === 'powerup' && 'Token added to your inventory.'}
                {result.type === 'nothing' && 'No loot extracted. Better luck next spin.'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
