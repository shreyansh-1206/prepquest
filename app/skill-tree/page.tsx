'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Lock, ChevronUp, Star, ArrowLeft, Zap, Loader2 } from 'lucide-react';
import Link from 'next/link';
import AppShell from '@/components/layout/AppShell';
import { useGame } from '@/lib/context/GameContext';
import { useUser } from '@/lib/context/UserContext';
import { SkillNode } from '@/lib/mock-data/game';

function SkillNodeCard({ node, onClick }: { node: SkillNode; onClick: () => void }) {
  const levelPct = (node.level / node.maxLevel) * 100;
  return (
    <motion.button
      onClick={onClick}
      whileHover={node.unlocked ? { scale: 1.08, y: -4 } : {}}
      whileTap={node.unlocked ? { scale: 0.95 } : {}}
      className={`absolute w-16 h-16 rounded-none flex flex-col items-center justify-center border-2 transition-all ${
        !node.unlocked ? 'border-black/20 bg-black/5 opacity-50 cursor-not-allowed' :
        node.active ? 'border-black bg-[var(--primary)] shadow-[4px_4px_0px_#111111] cursor-pointer' :
        'border-black bg-white cursor-pointer hover:bg-black/5 shadow-[2px_2px_0px_#111111]'
      }`}
      style={{ left: `calc(${node.position.x}% - 32px)`, top: `calc(${node.position.y}% - 32px)` }}
    >
      <span className="text-xl drop-shadow-[1px_1px_0px_rgba(0,0,0,0.2)]">{node.unlocked ? node.icon : '🔒'}</span>
      <span className="text-[7px] font-bold font-mono text-black mt-0.5 truncate w-full text-center px-0.5">{node.name}</span>
      {node.unlocked && node.maxLevel > 1 && (
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
          {Array.from({ length: node.maxLevel }).map((_, j) => (
            <div key={j} className={`w-1.5 h-1.5 rounded-none border border-black ${j < node.level ? 'bg-black' : 'bg-transparent'}`} />
          ))}
        </div>
      )}
      {node.active && node.level > 0 && (
        <div className="absolute -top-1 -right-1 w-4 h-4 rounded-none border border-black bg-black text-[7px] font-bold text-[var(--primary)] flex items-center justify-center">
          {node.level}
        </div>
      )}
    </motion.button>
  );
}

export default function SkillTreePage() {
  const { skillTree, levelUpSkill } = useGame();
  const { profile } = useUser();
  const [selected, setSelected] = useState<SkillNode | null>(null);
  const [isLeveling, setIsLeveling] = useState(false);

  // Draw connections
  const connections = skillTree
    .filter(n => n.prerequisite)
    .map(n => {
      const parent = skillTree.find(p => p.id === n.prerequisite);
      if (!parent) return null;
      return { from: parent.position, to: n.position, unlocked: n.unlocked };
    })
    .filter(Boolean);

  return (
    <AppShell>
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm font-bold font-mono text-black/60 hover:text-black transition-colors mb-4 border-b-2 border-transparent hover:border-black">
            <ArrowLeft size={16} strokeWidth={3} /> Dashboard
          </Link>
          <h1 className="text-3xl font-display font-bold flex items-center gap-2 text-black"><Zap size={28} strokeWidth={3} className="text-black" /> Skill Tree</h1>
          <p className="text-sm font-bold font-mono text-black/60 mt-1">Level up your skills to unlock advanced paths</p>
        </motion.div>

        {/* Tree Canvas */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="bg-white border-4 border-black p-4 relative overflow-hidden shadow-[8px_8px_0px_#111111]" style={{ height: '520px' }}>
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(black 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

          {/* SVG Connections */}
          <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }}>
            {connections.map((conn, i) => {
              if (!conn) return null;
              return (
                <line key={i}
                  x1={`${conn.from.x}%`} y1={`${conn.from.y}%`}
                  x2={`${conn.to.x}%`} y2={`${conn.to.y}%`}
                  stroke={conn.unlocked ? 'black' : 'rgba(0,0,0,0.2)'}
                  strokeWidth="3" strokeDasharray={conn.unlocked ? '0' : '6 4'}
                />
              );
            })}
          </svg>

          {/* Tier Labels */}
          {['Master', 'Expert', 'Advanced', 'Core', 'Foundation'].map((label, i) => (
            <div key={label} className="absolute left-2 text-[10px] text-black/60 font-bold font-mono uppercase tracking-widest"
              style={{ top: `${10 + i * 20}%`, transform: 'translateY(-50%)' }}>{label}</div>
          ))}

          {/* Nodes */}
          {skillTree.map(node => (
            <SkillNodeCard key={node.id} node={node} onClick={() => node.unlocked && setSelected(node)} />
          ))}
        </motion.div>

        {/* Detail Modal */}
        <AnimatePresence>
          {selected && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-white/80 backdrop-blur-sm"
              onClick={() => setSelected(null)}>
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                onClick={e => e.stopPropagation()} className="bg-white border-4 border-black p-6 max-w-sm w-full shadow-[8px_8px_0px_#111111]">
                <div className="flex items-center gap-4 mb-6 p-4 border-2 border-black shadow-[2px_2px_0px_#111111]">
                  <div className="text-5xl">{selected.icon}</div>
                  <div>
                    <h3 className="font-bold text-2xl font-display text-black">{selected.name}</h3>
                    <p className="text-xs font-bold font-mono text-black/60 mt-1">{selected.description}</p>
                  </div>
                </div>
                <div className="space-y-4 mb-6">
                  <div className="flex items-center justify-between text-sm text-black">
                    <span className="font-bold uppercase tracking-wider text-xs">Level</span>
                    <span className="font-bold font-mono text-lg">{selected.level}/{selected.maxLevel}</span>
                  </div>
                  <div className="h-3 border-2 border-black bg-black/10 rounded-none overflow-hidden">
                    <motion.div className="h-full border-r-2 border-black" style={{ background: selected.color }}
                      initial={{ width: 0 }} animate={{ width: `${(selected.level / selected.maxLevel) * 100}%` }}
                      transition={{ duration: 0.6 }} />
                  </div>
                  <div className="flex items-center justify-between text-sm text-black">
                    <span className="font-bold uppercase tracking-wider text-xs">Category</span>
                    <span className="capitalize font-mono font-bold bg-black/5 px-2 py-0.5 border border-black/20">{selected.category}</span>
                  </div>
                  {selected.level < selected.maxLevel && (
                    <div className="flex items-center gap-1 text-xs font-bold text-black bg-[#ffda4d] p-2 border-2 border-black shadow-[2px_2px_0px_#111111]">
                      <Star size={14} strokeWidth={3} /> Next level: {selected.xpCost} XP
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => setSelected(null)} className="py-3 bg-white text-black border-2 border-black rounded-none text-sm font-bold hover:bg-black hover:text-white transition-all shadow-[2px_2px_0px_#111111]">Close</button>
                  {selected.level < selected.maxLevel && (
                    <button 
                      onClick={async () => {
                        setIsLeveling(true);
                        const success = await levelUpSkill(selected.id);
                        if (success) {
                          // Update local selected node state to reflect new level
                          setSelected(skillTree.find(n => n.id === selected.id) || null);
                        }
                        setIsLeveling(false);
                      }}
                      disabled={isLeveling || (profile?.xp ?? 0) < selected.xpCost}
                      className="py-3 bg-black text-[var(--primary)] border-2 border-black rounded-none text-sm font-bold disabled:opacity-50 flex items-center justify-center gap-2 hover:shadow-[2px_2px_0px_#ffffff] transition-all shadow-[2px_2px_0px_#111111]">
                      {isLeveling ? <Loader2 size={16} className="animate-spin" /> : <>Level Up <Star size={14} strokeWidth={3} /></>}
                    </button>
                  )}
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppShell>
  );
}
