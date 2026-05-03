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
      className={`absolute w-16 h-16 rounded-2xl flex flex-col items-center justify-center border-2 transition-all ${
        !node.unlocked ? 'border-white/5 bg-white/[0.02] opacity-30 cursor-not-allowed' :
        node.active ? 'border-purple-500/40 bg-purple-500/10 shadow-lg shadow-purple-500/10 cursor-pointer' :
        'border-white/10 bg-white/5 cursor-pointer hover:border-purple-500/30'
      }`}
      style={{ left: `calc(${node.position.x}% - 32px)`, top: `calc(${node.position.y}% - 32px)` }}
    >
      <span className="text-xl">{node.unlocked ? node.icon : '🔒'}</span>
      <span className="text-[7px] font-medium text-slate-300 mt-0.5 truncate w-full text-center px-0.5">{node.name}</span>
      {node.unlocked && node.maxLevel > 1 && (
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
          {Array.from({ length: node.maxLevel }).map((_, j) => (
            <div key={j} className={`w-1.5 h-1.5 rounded-full ${j < node.level ? 'bg-purple-400' : 'bg-white/10'}`} />
          ))}
        </div>
      )}
      {node.active && node.level > 0 && (
        <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-purple-500 text-[7px] font-bold text-white flex items-center justify-center">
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
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors mb-4">
            <ArrowLeft size={16} /> Dashboard
          </Link>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Zap size={24} className="text-purple-400" /> Skill Tree</h1>
          <p className="text-sm text-slate-400">Level up your skills to unlock advanced paths</p>
        </motion.div>

        {/* Tree Canvas */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.1 }}
          className="glass-card p-4 relative overflow-hidden" style={{ height: '520px' }}>
          {/* Background grid */}
          <div className="absolute inset-0 bg-dots-pattern opacity-30" />

          {/* SVG Connections */}
          <svg className="absolute inset-0 w-full h-full" style={{ zIndex: 0 }}>
            {connections.map((conn, i) => {
              if (!conn) return null;
              return (
                <line key={i}
                  x1={`${conn.from.x}%`} y1={`${conn.from.y}%`}
                  x2={`${conn.to.x}%`} y2={`${conn.to.y}%`}
                  stroke={conn.unlocked ? 'rgba(139,92,246,0.3)' : 'rgba(255,255,255,0.05)'}
                  strokeWidth="2" strokeDasharray={conn.unlocked ? '0' : '6 4'}
                />
              );
            })}
          </svg>

          {/* Tier Labels */}
          {['Master', 'Expert', 'Advanced', 'Core', 'Foundation'].map((label, i) => (
            <div key={label} className="absolute left-1 text-[8px] text-slate-600 font-medium"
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
              className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm"
              onClick={() => setSelected(null)}>
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                onClick={e => e.stopPropagation()} className="glass-card p-6 max-w-sm w-full">
                <div className="flex items-center gap-3 mb-4">
                  <div className="text-4xl">{selected.icon}</div>
                  <div>
                    <h3 className="font-bold text-lg">{selected.name}</h3>
                    <p className="text-xs text-slate-400">{selected.description}</p>
                  </div>
                </div>
                <div className="space-y-3 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">Level</span>
                    <span className="font-bold">{selected.level}/{selected.maxLevel}</span>
                  </div>
                  <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                    <motion.div className="h-full rounded-full" style={{ background: selected.color }}
                      initial={{ width: 0 }} animate={{ width: `${(selected.level / selected.maxLevel) * 100}%` }}
                      transition={{ duration: 0.6 }} />
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-slate-400">Category</span>
                    <span className="capitalize text-slate-300">{selected.category}</span>
                  </div>
                  {selected.level < selected.maxLevel && (
                    <div className="flex items-center gap-1 text-xs text-purple-400">
                      <Star size={12} /> Next level: {selected.xpCost} XP
                    </div>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => setSelected(null)} className="py-2.5 bg-white/5 text-slate-400 rounded-xl text-sm">Close</button>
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
                      className="py-2.5 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-xl text-sm font-medium disabled:opacity-50 flex items-center justify-center gap-2">
                      {isLeveling ? <Loader2 size={14} className="animate-spin" /> : <>Level Up <Star size={12} /></>}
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
