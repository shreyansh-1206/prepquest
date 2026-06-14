'use client';

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { spinPrizes } from '@/lib/mock-data/game';
import { useUser } from '@/lib/context/UserContext';
import { ArrowLeft, Gift, Sparkles, Star } from 'lucide-react';
import Link from 'next/link';

export default function SpinWheelPage() {
  const { addXP, addCoins, gainHeart, refreshProfile } = useUser();
  const [spinAvailable, setSpinAvailable] = useState(true);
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
      if (prize.type === 'xp') addXP(prize.value);
      else if (prize.type === 'coins') addCoins(prize.value);
      else if (prize.type === 'hearts') gainHeart();
      refreshProfile();
    }, 4500);
  }, [spinning, spinAvailable, rotation, segmentAngle, addXP, addCoins, gainHeart, refreshProfile]);

  return (
    <div className="max-w-lg mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <Link href="/dashboard">
          <button className="flex items-center gap-2 text-sm mb-4 transition-colors duration-150" style={{ color: 'var(--color-text-muted)' }}
            onMouseEnter={e => e.currentTarget.style.color = 'var(--color-text-primary)'}
            onMouseLeave={e => e.currentTarget.style.color = 'var(--color-text-muted)'}>
            <ArrowLeft size={15} /> Back to Dashboard
          </button>
        </Link>
        <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
          <Gift size={22} style={{ color: 'var(--color-primary)' }} /> Daily Reward Spin
        </h1>
        <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Spin once every 24 hours to claim free rewards</p>
      </motion.div>

      {/* Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
        className="p-8 text-center" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-2xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-3)' }}>

        {/* Wheel */}
        <div className="relative w-72 h-72 mx-auto mb-8 flex items-center justify-center">
          {/* Pointer */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-3 z-20">
            <div className="w-0 h-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent" style={{ borderTopColor: 'var(--color-primary)' }} />
          </div>

          {/* Spinning wheel */}
          <motion.div
            className="w-full h-full rounded-full relative overflow-hidden"
            style={{ boxShadow: 'var(--shadow-4)', border: '4px solid var(--color-border)' }}
            animate={{ rotate: rotation }}
            transition={{ duration: 4.5, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {spinPrizes.map((prize, i) => {
              const angle = i * segmentAngle;
              return (
                <div key={prize.id} className="absolute inset-0 origin-center" style={{ transform: `rotate(${angle}deg)` }}>
                  <div className="absolute top-0 left-1/2 w-0.5 h-1/2 origin-bottom" style={{ background: 'rgba(255,255,255,0.3)' }} />
                  <div className="absolute inset-0 origin-center" style={{ transform: `rotate(${segmentAngle / 2}deg)` }}>
                    <div className="absolute flex items-center gap-1" style={{ top: '22%', left: '50%', transform: 'translate(-50%, -50%) rotate(90deg)', width: '90px', justifyContent: 'flex-start' }}>
                      <span className="text-xl flex-shrink-0 filter drop-shadow-sm">{prize.icon}</span>
                      <span className="text-[9px] font-bold text-white uppercase tracking-wide truncate" style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.8)' }}>{prize.label}</span>
                    </div>
                  </div>
                </div>
              );
            })}
            {/* Conic bg */}
            <div className="absolute inset-0 rounded-full -z-10" style={{ background: `conic-gradient(${spinPrizes.map((p, i) => `${p.color} ${i * segmentAngle}deg ${(i + 1) * segmentAngle}deg`).join(', ')})` }} />
            {/* Center hub */}
            <div className="absolute inset-0 m-auto w-14 h-14 rounded-full flex items-center justify-center z-10" style={{ background: 'var(--color-surface)', border: '3px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
              <Sparkles size={20} style={{ color: 'var(--color-primary)' }} />
            </div>
          </motion.div>
        </div>

        {/* Spin button */}
        <button onClick={spin} disabled={spinning || !spinAvailable}
          className="px-10 py-3.5 text-sm font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          style={{
            background: spinAvailable && !spinning ? 'linear-gradient(135deg, var(--color-primary), var(--color-accent))' : 'var(--color-surface-secondary)',
            color: spinAvailable && !spinning ? 'white' : 'var(--color-text-muted)',
            borderRadius: 'var(--radius-full)',
            boxShadow: spinAvailable && !spinning ? 'var(--shadow-primary)' : 'none',
          }}>
          {spinning ? '✨ Spinning...' : !spinAvailable ? '🔒 Come back in 24h' : '🎰 Spin the Wheel'}
        </button>

        {/* Result */}
        <AnimatePresence>
          {showResult && result && (
            <motion.div initial={{ opacity: 0, y: 20, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20 }}
              className="mt-7 p-5" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-xl)', border: '1px solid rgba(109,93,252,0.2)' }}>
              <motion.div animate={{ scale: [1, 1.2, 1], rotate: [0, -5, 5, 0] }} transition={{ duration: 0.5 }} className="text-4xl mb-3">{result.icon}</motion.div>
              <h3 className="text-base font-bold mb-1" style={{ color: 'var(--color-primary)' }}>
                {result.type === 'nothing' ? 'Try again tomorrow!' : `🎉 You won: ${result.label}!`}
              </h3>
              <p className="text-xs" style={{ color: 'var(--color-primary)', opacity: 0.75 }}>
                {result.type === 'xp'      && 'XP has been added to your profile.'}
                {result.type === 'coins'   && 'Coins added to your wallet.'}
                {result.type === 'hearts'  && 'Energy heart restored!'}
                {result.type === 'powerup' && 'Token added to your inventory.'}
                {result.type === 'nothing' && 'Better luck next time!'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Prize table */}
        <div className="mt-7 pt-5" style={{ borderTop: '1px solid var(--color-border)' }}>
          <p className="text-xs font-semibold mb-3 text-left" style={{ color: 'var(--color-text-muted)' }}>Possible rewards</p>
          <div className="grid grid-cols-3 gap-2">
            {spinPrizes.filter(p => p.type !== 'nothing').slice(0, 6).map(p => (
              <div key={p.id} className="flex items-center gap-1.5 p-2" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                <span className="text-sm">{p.icon}</span>
                <span className="text-xs truncate" style={{ color: 'var(--color-text-secondary)' }}>{p.label}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
