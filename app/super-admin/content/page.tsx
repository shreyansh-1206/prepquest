'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { FileText, BarChart3, Upload, TrendingUp, BookOpen, HelpCircle, Wand2, Plus, Edit, Trash2, Zap } from 'lucide-react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/cn';

export default function SuperAdminContentPage() {
  const [quizzes, setQuizzes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('quizzes')
        .select('*, quiz_questions(count)')
        .order('created_at', { ascending: false });
      if (data) setQuizzes(data);
      setLoading(false);
    }
    load();
  }, []);

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-7xl mx-auto space-y-10 pb-20">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 border-b-8 border-black pb-8">
          <div>
            <h1 className="text-5xl font-black font-display text-black flex items-center gap-4 uppercase tracking-tighter leading-none">
              <BookOpen size={48} strokeWidth={4} className="text-black" /> Content Master
            </h1>
            <p className="text-xs font-black font-mono text-black/40 mt-3 uppercase tracking-[0.2em] bg-black/5 inline-block px-4 py-2 border-4 border-black">Global Assessment & Resource Control</p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link href="/admin/upload" className="flex items-center gap-3 px-8 py-5 bg-white border-4 border-black text-black text-sm font-black shadow-[8px_8px_0px_#000] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all uppercase tracking-widest rounded-xl">
              <Upload size={20} strokeWidth={4} /> AI Import [PDF]
            </Link>
            <Link href="/admin/test-builder" className="flex items-center gap-3 px-8 py-5 bg-[#d1ff4d] border-4 border-black text-black text-sm font-black shadow-[8px_8px_0px_#000] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all uppercase tracking-widest rounded-xl">
              <Plus size={20} strokeWidth={4} /> Create New Quiz
            </Link>
          </div>
        </motion.div>

        {/* Live Content Table */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
          className="bg-white border-4 border-black shadow-[16px_16px_0px_#111111] overflow-hidden rounded-3xl">
          <div className="p-6 border-b-4 border-black bg-black text-white flex items-center justify-between">
            <h3 className="text-xl font-black uppercase tracking-widest flex items-center gap-2">
              <Zap className="text-yellow-400 fill-yellow-400" size={20} /> Active Quizzes
            </h3>
            <div className="text-[10px] font-black font-mono text-white/40 uppercase">Total: {quizzes.length} Protocols</div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b-4 border-black bg-slate-50">
                  <th className="text-left px-8 py-6 text-[11px] text-slate-500 font-black uppercase tracking-widest font-mono border-r-2 border-black/5">Quiz Protocol</th>
                  <th className="text-left px-6 py-6 text-[11px] text-slate-500 font-black uppercase tracking-widest font-mono border-r-2 border-black/5 text-center">Items</th>
                  <th className="text-left px-6 py-6 text-[11px] text-slate-500 font-black uppercase tracking-widest font-mono border-r-2 border-black/5 text-center">Duration</th>
                  <th className="text-left px-6 py-6 text-[11px] text-slate-500 font-black uppercase tracking-widest font-mono border-r-2 border-black/5 text-center">Status</th>
                  <th className="text-center px-8 py-6 text-[11px] text-slate-500 font-black uppercase tracking-widest font-mono">Operations</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black/5">
                {loading ? (
                   <tr><td colSpan={5} className="py-20 text-center font-black uppercase text-slate-300">Syncing with Mainframe...</td></tr>
                ) : quizzes.map((c, i) => (
                  <tr key={c.id} className="hover:bg-[#d7f5db]/30 transition-colors group">
                    <td className="px-8 py-5 border-r-2 border-black/5">
                      <div className="font-black text-slate-900 uppercase tracking-tight text-base mb-1">{c.title}</div>
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{c.category || 'GENERAL'} • {c.company || 'PLATFORM'}</div>
                    </td>
                    <td className="px-6 py-5 text-lg font-black font-mono text-black text-center border-r-2 border-black/5">
                      {c.quiz_questions?.[0]?.count || 0}
                    </td>
                    <td className="px-6 py-5 text-center border-r-2 border-black/5">
                       <span className="text-lg font-black font-mono">{c.duration}m</span>
                    </td>
                    <td className="px-6 py-5 text-center border-r-2 border-black/5">
                       <span className={cn(
                         "text-[9px] font-black uppercase px-3 py-1 rounded-full border-2 border-black shadow-[2px_2px_0px_#000]",
                         c.status === 'active' ? 'bg-[#d1ff4d]' : 'bg-[#ffda4d]'
                       )}>
                         {c.status}
                       </span>
                    </td>
                    <td className="px-8 py-5 text-right">
                      <div className="flex items-center justify-center gap-3">
                        <Link href={`/admin/test-builder?id=${c.id}`} className="p-3 bg-white border-2 border-black rounded-xl shadow-[4px_4px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all text-black">
                          <Edit size={18} strokeWidth={3} />
                        </Link>
                        <button className="p-3 bg-white border-2 border-black rounded-xl shadow-[4px_4px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all text-rose-500">
                          <Trash2 size={18} strokeWidth={3} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
