'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { 
  Trophy, Users, Target, Clock, ArrowLeft, 
  Search, Download, TrendingUp, BarChart3, ChevronRight
} from 'lucide-react';
import Link from 'next/link';

type Attempt = {
  id: string;
  student_id: string;
  score: number;
  answers: { question_id: string; is_correct: boolean }[];
  time_taken: number;
  created_at: string;
  profiles: {
    id: string;
    full_name: string;
    email: string;
  };
};

export default function QuizAnalyticsPage() {
  const { id } = useParams();
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [quiz, setQuiz] = useState<any>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    async function fetchData() {
      if (!id) return;

      const [quizRes, attemptsRes] = await Promise.all([
        supabase.from('quizzes').select('*').eq('id', id).single(),
        supabase.from('quiz_attempts')
          .select('*, profiles(id, full_name, email)')
          .eq('quiz_id', id)
          .order('score', { ascending: false })
          .order('time_taken', { ascending: true }) // Secondary sort by fastest time
      ]);

      if (quizRes.data) setQuiz(quizRes.data);
      if (attemptsRes.data) setAttempts(attemptsRes.data as unknown as Attempt[]);
      setLoading(false);
    }

    fetchData();
  }, [id, supabase]);

  const filteredAttempts = attempts.filter(a => 
    a.profiles?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.profiles?.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    avgScore: attempts.length > 0 ? (attempts.reduce((acc, curr) => acc + curr.score, 0) / attempts.length).toFixed(1) : 0,
    totalParticipants: attempts.length,
    highestScore: attempts.length > 0 ? Math.max(...attempts.map(a => a.score)) : 0,
    avgTime: attempts.length > 0 ? (attempts.reduce((acc, curr) => acc + curr.time_taken, 0) / attempts.length / 60).toFixed(1) : 0,
    bestTime: attempts.length > 0 ? Math.min(...attempts.map(a => a.time_taken)) : 0
  };

  if (loading) {
    return (
      <AdminLayout role="admin">
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500" />
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout role="admin">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href={`/admin/quizzes/${id}`} className="p-2 bg-white/5 rounded-xl text-slate-400 hover:text-white transition-colors">
              <ArrowLeft size={20} />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-white">{quiz?.title} - Analytics & Leaderboard</h1>
              <p className="text-sm text-slate-400">Detailed student performance & global rankings</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition-all border border-white/10">
              <Download size={14} /> Export CSV
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {[
            { label: 'Average Score', value: `${stats.avgScore}%`, icon: Target, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
            { label: 'Total Students', value: stats.totalParticipants, icon: Users, color: 'text-purple-400', bg: 'bg-purple-500/10' },
            { label: 'Highest Score', value: `${stats.highestScore}%`, icon: Trophy, color: 'text-amber-400', bg: 'bg-amber-500/10' },
            { label: 'Avg Time Taken', value: `${stats.avgTime}m`, icon: Clock, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
            { label: 'Best Time', value: `${Math.floor(stats.bestTime / 60)}m ${stats.bestTime % 60}s`, icon: Clock, color: 'text-blue-400', bg: 'bg-blue-500/10' }
          ].map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="glass-card p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`p-2 rounded-xl ${stat.bg}`}>
                  <stat.icon size={20} className={stat.color} />
                </div>
                <TrendingUp size={16} className="text-emerald-500" />
              </div>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
              <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Leaderboard Table */}
          <div className="lg:col-span-2 glass-card overflow-hidden">
            <div className="p-5 border-b border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <h3 className="font-bold flex items-center gap-2">
                <Trophy size={18} className="text-amber-400" /> Quiz Leaderboard
              </h3>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={14} />
                <input 
                  type="text" 
                  placeholder="Search students..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-1.5 text-xs text-slate-300 outline-none focus:border-purple-500/50 w-full sm:w-64"
                />
              </div>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.01]">
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase">Rank</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase">Student</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase">Correct</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase">Score</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filteredAttempts.length > 0 ? (
                    filteredAttempts.map((attempt, i) => {
                      const correct = attempt.answers?.filter(a => a.is_correct).length || 0;
                      const totalQ = attempt.answers?.length || 0;
                      return (
                        <tr key={attempt.id} className="hover:bg-white/[0.02] transition-colors group">
                          <td className="px-6 py-4">
                            <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold ${
                              i === 0 ? 'bg-amber-500/20 text-amber-500' :
                              i === 1 ? 'bg-slate-300/20 text-slate-300' :
                              i === 2 ? 'bg-orange-400/20 text-orange-400' :
                              'bg-white/5 text-slate-500'
                            }`}>
                              {i + 1}
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <Link href={`/admin/users/${attempt.profiles?.id}`} className="flex items-center gap-3 group/link">
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500/20 to-blue-500/20 border border-white/5 flex items-center justify-center text-xs font-bold text-purple-400">
                                {attempt.profiles?.full_name?.charAt(0) || 'U'}
                              </div>
                              <div>
                                <div className="text-xs font-bold text-slate-200 group-hover/link:text-purple-400 transition-colors">{attempt.profiles?.full_name}</div>
                                <div className="text-[10px] text-slate-500">{attempt.profiles?.email}</div>
                              </div>
                            </Link>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-xs font-bold text-white">{correct} / {totalQ}</div>
                            <div className="text-[9px] text-slate-500 mt-0.5">{totalQ - correct} incorrect</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className="text-xs font-bold text-white">{attempt.score}%</div>
                              <div className="h-1 w-12 bg-white/5 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${attempt.score >= 80 ? 'bg-emerald-500' : attempt.score >= 50 ? 'bg-amber-500' : 'bg-rose-500'}`}
                                  style={{ width: `${attempt.score}%` }} />
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-[10px] text-slate-400 font-medium">
                            {Math.floor(attempt.time_taken / 60)}m {attempt.time_taken % 60}s
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic text-sm">No attempts yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Performance Summary */}
          <div className="space-y-4">
            <div className="glass-card p-5">
              <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                <BarChart3 size={16} className="text-cyan-400" /> Score Breakdown
              </h3>
              <div className="space-y-4">
                {[
                  { label: 'Exceeded (80%+)', count: attempts.filter(a => a.score >= 80).length, color: 'bg-emerald-500' },
                  { label: 'Passed (60-79%)', count: attempts.filter(a => a.score >= 60 && a.score < 80).length, color: 'bg-blue-500' },
                  { label: 'Failed (<60%)', count: attempts.filter(a => a.score < 60).length, color: 'bg-rose-500' }
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between text-[10px]">
                    <div className="flex items-center gap-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${item.color}`} />
                      <span className="text-slate-400">{item.label}</span>
                    </div>
                    <span className="font-bold text-white">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card p-5 bg-gradient-to-br from-purple-500/5 to-cyan-500/5 border-purple-500/20">
              <h3 className="font-bold text-sm mb-2">Student Insights</h3>
              <p className="text-[10px] text-slate-400 mb-4 leading-relaxed">
                Click on any student's name to view their complete performance history and detailed activity across all quizzes.
              </p>
              <Link href="/admin/users" className="w-full flex items-center justify-center gap-2 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-[10px] font-bold text-white transition-all border border-white/10">
                Manage All Students <ChevronRight size={12} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
