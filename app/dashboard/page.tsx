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
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      {/* Top Section: Welcome & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <WelcomeBanner />
        </div>
        <div className="lg:col-span-1">
          <div className="bg-white border-4 border-black p-8 h-full flex flex-col justify-between shadow-[8px_8px_0px_#111111] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-[6px_6px_0px_#111111] transition-all">
            <div className="flex items-center justify-between mb-6 border-b-4 border-black pb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-[#ffda4d] border-2 border-black shadow-[2px_2px_0px_#000]">
                  <Map size={24} strokeWidth={3} className="text-black" />
                </div>
                <h3 className="text-sm font-black uppercase tracking-widest text-black">Next Milestone</h3>
              </div>
              <Link href="/journey" className="text-[10px] font-black uppercase tracking-widest text-black/40 hover:text-black transition-colors">VIEW MAP</Link>
            </div>
            <div>
              <p className="text-lg font-black uppercase tracking-tighter mb-2 text-black leading-none">Project Build-Up</p>
              <p className="text-[10px] text-black/60 font-mono font-black uppercase tracking-tight mb-5 leading-tight">Complete your first React project to unlock the "Advanced Frontend" stage.</p>
              <div className="h-4 bg-black/5 border-2 border-black overflow-hidden relative">
                <motion.div 
                  className="h-full bg-[var(--primary)] border-r-2 border-black" 
                  initial={{ width: 0 }} 
                  animate={{ width: '65%' }} 
                  transition={{ duration: 1, delay: 0.5 }} 
                />
              </div>
            </div>
            <Link href="/practice" className="mt-8 flex items-center justify-center gap-3 py-4 bg-black text-[var(--primary)] border-4 border-black text-xs font-black uppercase tracking-widest shadow-[6px_6px_0px_var(--primary)] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all">
              CONTINUE QUEST <ChevronRight size={18} strokeWidth={4} />
            </Link>
          </div>
        </div>
      </div>

      <StatsBar />

      <ActivityHeatmap />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Skill Tree & Actions */}
        <div className="lg:col-span-2 space-y-8">
          <QuickActions />
          
          <div className="bg-white border-4 border-black p-8 shadow-[10px_10px_0px_#111111]">
            <div className="flex items-center justify-between mb-8 border-b-4 border-black pb-4">
              <div className="flex items-center gap-3 text-black">
                <Trophy size={24} strokeWidth={4} />
                <h2 className="text-sm font-black uppercase tracking-widest">Skill Mastery</h2>
              </div>
              <Link href="/skill-tree" className="bg-black text-white px-3 py-1 text-[9px] font-black uppercase tracking-widest shadow-[3px_3px_0px_var(--primary)]">OPEN TREE</Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { name: 'JavaScript', level: 4, icon: '📜', color: 'bg-[#d1ff4d]' },
                { name: 'React', level: 3, icon: '⚛️', color: 'bg-[#b68cf2]' },
                { name: 'Node.js', level: 2, icon: '🟢', color: 'bg-[#68764a] text-white' },
                { name: 'Database', level: 1, icon: '💾', color: 'bg-white' },
              ].map((skill) => (
                <div key={skill.name} className={`p-5 ${skill.color} border-4 border-black shadow-[4px_4px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all cursor-pointer`}>
                  <div className="text-3xl mb-3">{skill.icon}</div>
                  <div className="text-xs font-black mb-2 uppercase tracking-tighter text-black">{skill.name}</div>
                  <div className="flex gap-1.5 h-2">
                    {[1, 2, 3, 4, 5].map((lvl) => (
                      <div key={lvl} className={`flex-1 border-2 border-black ${lvl <= skill.level ? 'bg-black' : 'bg-white/30'}`} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Recent Activity & Battle Arena */}
        <div className="lg:col-span-1 space-y-8">
          {/* Join Live Quiz Widget */}
          <div className="bg-[#b68cf2] border-4 border-black p-8 shadow-[8px_8px_0px_#111111]">
            <div className="flex items-center gap-3 mb-5 text-black">
              <Zap size={24} strokeWidth={4} />
              <h2 className="text-sm font-black uppercase tracking-widest">Live Arena</h2>
            </div>
            <p className="text-[10px] font-black text-black/70 mb-6 font-mono uppercase tracking-tight leading-tight">Enter the 8-digit session code from your mentor to enter the live arena.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <input 
                type="text" 
                maxLength={8}
                placeholder="00000000"
                value={joinCode}
                onChange={e => setJoinCode(e.target.value.toUpperCase())}
                className="w-full sm:flex-1 bg-white border-4 border-black px-4 py-3 text-lg font-mono font-black tracking-[0.2em] uppercase focus:outline-none shadow-[4px_4px_0px_#000]"
              />
              <button 
                onClick={() => joinCode.length === 8 && router.push(`/live/${joinCode}`)}
                disabled={joinCode.length !== 8}
                className="w-full sm:w-auto px-6 py-3 bg-black text-white font-black uppercase tracking-widest border-4 border-black disabled:opacity-50 hover:bg-white hover:text-black transition-colors shadow-[4px_4px_0px_#000] sm:shadow-none active:shadow-none"
              >
                JOIN
              </button>
            </div>
          </div>

          <div className="bg-[#ff6b6b] border-4 border-black p-8 shadow-[8px_8px_0px_#111111] group">
            <div className="flex items-center justify-between mb-5 border-b-4 border-black pb-3">
              <div className="flex items-center gap-3 text-white">
                <Swords size={24} strokeWidth={4} />
                <h2 className="text-sm font-black uppercase tracking-widest">Battle Arena</h2>
              </div>
              <span className="bg-white border-2 border-black px-2 py-0.5 text-[10px] font-black text-black uppercase tracking-widest shadow-[2px_2px_0px_#000]">BETA</span>
            </div>
            <p className="text-[10px] font-black font-mono text-white mb-6 uppercase tracking-tight leading-tight">Challenge top-tier prep peers to a 5-minute high-stakes lightning duel.</p>
            <Link href="/battles" className="bg-black text-[var(--primary)] border-4 border-black w-full py-4 flex items-center justify-center font-black uppercase tracking-widest hover:bg-white hover:text-black transition-all shadow-[6px_6px_0px_#ffffff] hover:shadow-none hover:translate-x-[3px] hover:translate-y-[3px]">
              FIND OPPONENT
            </Link>
          </div>

          <div className="bg-white border-4 border-black p-8 shadow-[10px_10px_0px_#111111] flex-1">
            <div className="flex items-center gap-3 mb-6 border-b-4 border-black pb-3">
              <Clock size={24} strokeWidth={4} className="text-black" />
              <h2 className="text-sm font-black uppercase tracking-widest">History</h2>
            </div>

            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <div key={i} className="h-16 bg-black/5 border-2 border-black animate-pulse" />)}
              </div>
            ) : recentAttempts.length > 0 ? (
              <div className="space-y-4">
                {recentAttempts.map((attempt, i) => (
                  <motion.div key={attempt.id} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className="flex items-center justify-between p-4 bg-white border-2 border-black shadow-[4px_4px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none hover:bg-black/5 transition-all">
                    <div className="min-w-0 pr-4">
                      <h3 className="text-xs font-black uppercase tracking-tighter text-black truncate leading-none mb-1">{attempt.quizzes?.title || 'Unknown Quiz'}</h3>
                      <p className="text-[9px] text-black/40 font-mono font-black uppercase tracking-widest">{new Date(attempt.completed_at).toLocaleDateString()}</p>
                    </div>
                    <div className="text-right flex-shrink-0 border-l-2 border-black pl-4">
                      <div className="text-lg font-black text-black leading-none mb-1">{attempt.score}%</div>
                      <div className="flex items-center justify-end gap-1 text-[9px] font-black text-black/60 uppercase tracking-tight">
                        <Zap size={10} strokeWidth={3} className="text-black" /> {attempt.xp_earned} XP
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 border-4 border-dashed border-black bg-black/5">
                <p className="text-[10px] font-black text-black/40 uppercase tracking-widest font-mono">No data logged yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
