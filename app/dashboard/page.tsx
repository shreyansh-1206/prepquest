'use client';

import React, { useEffect, useState } from 'react';
import WelcomeBanner from '@/components/dashboard/WelcomeBanner';
import StatsBar from '@/components/dashboard/StatsBar';
import QuickActions from '@/components/dashboard/QuickActions';
import ActivityHeatmap from '@/components/dashboard/ActivityHeatmap';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import { motion } from 'framer-motion';
import { Clock, Zap, Map, Trophy, Swords, Star, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { QuizAttempt } from '@/lib/supabase/types';

export default function DashboardPage() {
  const { user } = useUser();
  const supabase = createClient();
  const [recentAttempts, setRecentAttempts] = useState<(QuizAttempt & { quizzes: { title: string } })[]>([]);
  const [loading, setLoading] = useState(true);
  const [joinCode, setJoinCode] = useState('');
  const router = useRouter();

  useEffect(() => {
    async function load() {
      if (!user) return;
      
      const { data } = await supabase
        .from('quiz_attempts')
        .select('*, quizzes(title)')
        .eq('student_id', user.id)
        .order('completed_at', { ascending: false })
        .limit(5);

      if (data) {
        setRecentAttempts(data as unknown as (QuizAttempt & { quizzes: { title: string } })[]);
      }
      setLoading(false);
    }
    load();
  }, [user, supabase]);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Background Decor */}
      <div className="cosmic-bg" />

      {/* Top Section: Welcome & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <WelcomeBanner />
        </div>
        <div className="lg:col-span-1">
          <div className="glass-card p-6 h-full flex flex-col justify-between group">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-500/10 rounded-lg">
                  <Map size={18} className="text-amber-400" />
                </div>
                <h3 className="font-bold">Next Journey Step</h3>
              </div>
              <Link href="/journey" className="text-[10px] text-purple-400 font-bold hover:underline">VIEW MAP</Link>
            </div>
            <div>
              <p className="text-sm font-semibold mb-1">Project Build-Up</p>
              <p className="text-[10px] text-slate-500 line-clamp-2 mb-3">Complete your first React project to unlock the "Advanced Frontend" stage.</p>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div className="h-full bg-amber-400" initial={{ width: 0 }} animate={{ width: '65%' }} transition={{ duration: 1 }} />
              </div>
            </div>
            <Link href="/practice" className="mt-4 flex items-center justify-center gap-2 py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-xl text-xs font-bold transition-all">
              Continue Quest <ChevronRight size={14} />
            </Link>
          </div>
        </div>
      </div>

      <StatsBar />

      <ActivityHeatmap />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Skill Tree & Actions */}
        <div className="lg:col-span-2 space-y-6">
          <QuickActions />
          
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Trophy size={18} className="text-purple-400" />
                <h2 className="font-bold">Skill Mastery</h2>
              </div>
              <Link href="/skill-tree" className="text-xs text-purple-400 hover:underline">Open Tree</Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { name: 'JavaScript', level: 4, icon: '📜', color: 'from-yellow-400/20' },
                { name: 'React', level: 3, icon: '⚛️', color: 'from-cyan-400/20' },
                { name: 'Node.js', level: 2, icon: '🟢', color: 'from-emerald-400/20' },
                { name: 'Database', level: 1, icon: '💾', color: 'from-rose-400/20' },
              ].map((skill) => (
                <div key={skill.name} className={`p-4 bg-gradient-to-br ${skill.color} to-transparent border border-white/5 rounded-2xl`}>
                  <div className="text-xl mb-2">{skill.icon}</div>
                  <div className="text-xs font-bold mb-1">{skill.name}</div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <div key={lvl} className={`h-1 flex-1 rounded-full ${lvl <= skill.level ? 'bg-purple-500' : 'bg-white/5'}`} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Recent Activity & Battle Arena */}
        <div className="lg:col-span-1 space-y-6">
          {/* Join Live Quiz Widget */}
          <div className="glass-card p-6 bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/20 group">
            <div className="flex items-center gap-2 mb-4">
              <Zap size={18} className="text-cyan-400" />
              <h2 className="font-bold">Live Quiz</h2>
            </div>
            <p className="text-xs text-slate-400 mb-4">Enter the 6-digit code from your instructor to join the arena.</p>
            <div className="flex gap-2">
              <input 
                type="text" 
                maxLength={6}
                placeholder="Enter Code"
                value={joinCode}
                onChange={e => setJoinCode(e.target.value.toUpperCase())}
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-sm font-mono tracking-widest uppercase focus:outline-none focus:border-cyan-500"
              />
              <button 
                onClick={() => joinCode.length === 6 && router.push(`/live/${joinCode}`)}
                disabled={joinCode.length !== 6}
                className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-white font-bold rounded-xl text-sm transition-colors disabled:opacity-50"
              >
                Join
              </button>
            </div>
          </div>

          <div className="glass-card p-6 bg-gradient-to-br from-rose-500/10 to-purple-500/10 border-rose-500/20 group">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Swords size={18} className="text-rose-400" />
                <h2 className="font-bold">Battle Arena</h2>
              </div>
              <span className="px-2 py-0.5 bg-rose-500 text-[8px] font-bold text-white rounded-full">BETA</span>
            </div>
            <p className="text-xs text-slate-400 mb-4">Challenge other students to a 5-minute lightning quiz battle.</p>
            <Link href="/battles" className="btn-premium w-full bg-gradient-to-r from-rose-600 to-rose-400 shadow-rose-600/20">
              Find Opponent
            </Link>
          </div>

          <div className="glass-card p-6 flex-1">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={18} className="text-cyan-400" />
              <h2 className="font-bold">Recent Activity</h2>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <div key={i} className="h-14 bg-white/5 animate-pulse rounded-xl" />)}
              </div>
            ) : recentAttempts.length > 0 ? (
              <div className="space-y-3">
                {recentAttempts.map((attempt, i) => (
                  <motion.div key={attempt.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between p-3 bg-white/[0.02] border border-white/5 rounded-xl hover:bg-white/[0.04] transition-colors">
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold truncate">{attempt.quizzes?.title || 'Unknown Quiz'}</h3>
                      <p className="text-[10px] text-slate-500 mt-0.5">{new Date(attempt.completed_at).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right flex-shrink-0 ml-2">
                      <div className="text-sm font-bold text-white">{attempt.score}%</div>
                      <div className="flex items-center justify-end gap-0.5 text-[9px] text-amber-400">
                        <Zap size={9} /> +{attempt.xp_earned}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 bg-white/[0.02] rounded-xl border border-white/5">
                <p className="text-[10px] text-slate-500">No attempts yet. Time to level up!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
