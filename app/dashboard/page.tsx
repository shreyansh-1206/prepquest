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
              <Link href="/journey" className="text-[10px] text-black font-bold border-b border-black hover:bg-[var(--primary)] transition-all">VIEW MAP</Link>
            </div>
            <div>
              <p className="text-sm font-bold mb-1 text-black">Project Build-Up</p>
              <p className="text-[10px] text-black/80 font-mono font-bold line-clamp-2 mb-3">Complete your first React project to unlock the "Advanced Frontend" stage.</p>
              <div className="h-1.5 bg-black/10 rounded-none border border-black overflow-hidden">
                <motion.div className="h-full bg-[var(--primary)] border-r border-black" initial={{ width: 0 }} animate={{ width: '65%' }} transition={{ duration: 1 }} />
              </div>
            </div>
            <Link href="/practice" className="mt-4 flex items-center justify-center gap-2 py-2 bg-black hover:bg-black/80 text-[var(--primary)] rounded-none border-2 border-black text-xs font-bold transition-all shadow-[2px_2px_0px_#d1ff4d]">
              Continue Quest <ChevronRight size={14} strokeWidth={3} />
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
              <div className="flex items-center gap-2 text-black">
                <Trophy size={18} strokeWidth={3} />
                <h2 className="font-bold">Skill Mastery</h2>
              </div>
              <Link href="/skill-tree" className="text-xs font-bold text-black border-b-2 border-black hover:bg-[var(--primary)]">Open Tree</Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { name: 'JavaScript', level: 4, icon: '📜', color: 'bg-[#d1ff4d]' },
                { name: 'React', level: 3, icon: '⚛️', color: 'bg-[#b68cf2]' },
                { name: 'Node.js', level: 2, icon: '🟢', color: 'bg-[#68764a] text-white' },
                { name: 'Database', level: 1, icon: '💾', color: 'bg-white' },
              ].map((skill) => (
                <div key={skill.name} className={`p-4 ${skill.color} border-2 border-black rounded-none shadow-[2px_2px_0px_#111111]`}>
                  <div className="text-xl mb-2">{skill.icon}</div>
                  <div className="text-xs font-bold mb-1 uppercase tracking-wider drop-shadow-[1px_1px_0px_rgba(0,0,0,0.5)]">{skill.name}</div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <div key={lvl} className={`h-1 flex-1 border border-black ${lvl <= skill.level ? 'bg-black' : 'bg-transparent'}`} />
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
          <div className="glass-card p-6 bg-[var(--secondary)] group">
            <div className="flex items-center gap-2 mb-4 text-black">
              <Zap size={18} strokeWidth={3} />
              <h2 className="font-bold">Live Quiz</h2>
            </div>
            <p className="text-xs font-bold text-black/70 mb-4 font-mono">Enter the 6-digit code from your instructor to join the arena.</p>
            <div className="flex gap-2">
              <input 
                type="text" 
                maxLength={6}
                placeholder="Enter Code"
                value={joinCode}
                onChange={e => setJoinCode(e.target.value.toUpperCase())}
                className="flex-1 bg-white border-2 border-black rounded-none px-4 py-2 text-sm font-mono font-bold tracking-widest uppercase focus:outline-none focus:shadow-[2px_2px_0px_#111111]"
              />
              <button 
                onClick={() => joinCode.length === 6 && router.push(`/live/${joinCode}`)}
                disabled={joinCode.length !== 6}
                className="px-4 py-2 bg-black text-[var(--primary)] font-bold rounded-none border-2 border-black text-sm transition-colors disabled:opacity-50 hover:shadow-[2px_2px_0px_#ffffff]"
              >
                Join
              </button>
            </div>
          </div>

          <div className="border-4 border-black p-6 bg-[var(--accent)] text-white shadow-[8px_8px_0px_#111111] group">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Swords size={18} strokeWidth={3} />
                <h2 className="font-bold">Battle Arena</h2>
              </div>
              <span className="px-2 py-0.5 bg-black border-2 border-black text-[10px] font-bold text-[var(--primary)] rounded-none">BETA</span>
            </div>
            <p className="text-xs font-mono text-white font-bold mb-4">Challenge other students to a 5-minute lightning quiz battle.</p>
            <Link href="/battles" className="bg-black text-[var(--primary)] border-2 border-black w-full py-3 flex items-center justify-center font-bold hover:bg-white hover:text-black transition-all shadow-[4px_4px_0px_#ffffff] hover:shadow-none">
              Find Opponent
            </Link>
          </div>

          <div className="bg-white border-4 border-black p-6 flex-1 shadow-[8px_8px_0px_#111111]">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={18} className="text-black" />
              <h2 className="font-bold">Recent Activity</h2>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map(i => <div key={i} className="h-14 bg-black/5 animate-pulse rounded-none border-2 border-black" />)}
              </div>
            ) : recentAttempts.length > 0 ? (
              <div className="space-y-3">
                {recentAttempts.map((attempt, i) => (
                  <motion.div key={attempt.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between p-3 bg-white border-2 border-black shadow-[2px_2px_0px_#111111] hover:bg-[var(--primary)] transition-colors group">
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-black truncate">{attempt.quizzes?.title || 'Unknown Quiz'}</h3>
                      <p className="text-[10px] text-black/80 font-mono font-bold mt-0.5">{new Date(attempt.completed_at).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right flex-shrink-0 ml-2 border-l-2 border-black pl-2">
                      <div className="text-sm font-bold text-black">{attempt.score}%</div>
                      <div className="flex items-center justify-end gap-0.5 text-[10px] font-bold text-black">
                        <Zap size={10} strokeWidth={3} /> +{attempt.xp_earned}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 bg-white rounded-none border-2 border-black shadow-[4px_4px_0px_#111111]">
                <p className="text-[10px] text-black font-bold font-mono">No attempts yet. Time to level up!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
