'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Loader2, Clock, Star, Coins, Trophy, Zap } from 'lucide-react';
import { DIFFICULTY_COLORS } from '@/lib/constants';

export default function QuizSectionPage() {
  const { company, section } = useParams();
  const decodedSection = decodeURIComponent(section as string);
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [quizzes, setQuizzes] = useState<any[]>([]);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('quizzes')
        .select('*')
        .eq('company', company as string)
        .eq('category', decodedSection)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (data) {
        setQuizzes(data);
      }
      setLoading(false);
    }
    load();
  }, [company, decodedSection, supabase]);

  const companyName = typeof company === 'string' ? company : 'Company';
  const sectionName = typeof decodedSection === 'string' ? decodedSection : 'Section';

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <button 
          onClick={() => router.push(`/quiz/${company}`)}
          className="flex items-center gap-2 text-sm font-bold font-mono text-black/60 hover:text-black mb-4 transition-colors"
        >
          <ArrowLeft size={16} strokeWidth={3} /> BACK TO {companyName.toUpperCase()} SECTIONS
        </button>
        <h1 className="text-4xl font-display font-black mb-2 capitalize text-black">{companyName} - {sectionName}</h1>
        <p className="text-sm font-bold font-mono text-black/60">Select a mock test to begin the quiz arena.</p>
      </motion.div>

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="animate-spin text-black" size={32} /></div>
      ) : quizzes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.map((quiz, i) => {
            const diffColors = DIFFICULTY_COLORS[quiz.difficulty] || DIFFICULTY_COLORS.medium;
            return (
              <motion.div 
                key={quiz.id} 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
              >
                <Link 
                  href={`/quiz/play/${quiz.id}`}
                  className="block bg-white border-4 border-black p-6 h-full shadow-[8px_8px_0px_#111111] hover:shadow-[10px_10px_0px_#111111] transition-all relative group"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className={`text-[9px] px-2 py-0.5 rounded-none border-2 border-black font-bold uppercase shadow-[2px_2px_0px_#111111] ${diffColors.bg} ${diffColors.text}`}>
                      {quiz.difficulty}
                    </div>
                  </div>
                  <h3 className="font-black text-xl font-display mb-2 text-black line-clamp-2">{quiz.title}</h3>
                  <div className="flex flex-wrap gap-2 text-[10px] font-bold font-mono text-black/60 mb-4">
                    <span className="flex items-center gap-1"><Clock size={12} /> {quiz.duration} mins</span>
                    <span>·</span>
                    <span className="flex items-center gap-1"><Zap size={12} /> {quiz.passing_score}% to pass</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-black bg-[#b68cf2] px-2 py-1 border-2 border-black shadow-[2px_2px_0px_#111111]">
                      <Star size={12} strokeWidth={3} />
                      <span className="text-[10px] font-bold">+{quiz.xp_reward} XP</span>
                    </div>
                    <div className="flex items-center gap-1 text-black bg-[#ffda4d] px-2 py-1 border-2 border-black shadow-[2px_2px_0px_#111111]">
                      <Coins size={12} strokeWidth={3} />
                      <span className="text-[10px] font-bold">+{quiz.coin_reward}</span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12 bg-white border-4 border-dashed border-black/20 rounded-none">
          <p className="font-bold text-black/60 mb-2 font-mono">No mock tests available yet.</p>
          <p className="text-xs font-bold text-black/40 font-mono">Check back later or ask your admin to create a test for this section.</p>
        </div>
      )}
    </div>
  );
}
