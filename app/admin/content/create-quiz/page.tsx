'use client';

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Upload, FileText, Wand2, ArrowLeft, ArrowRight, Loader2, CheckCircle2, AlertCircle, Plus, Trash2, BrainCircuit } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function AdminCreateQuizPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [quizDetails, setQuizDetails] = useState({ title: '', company: '', timeLimit: 30 });
  const [extractedQuestions, setExtractedQuestions] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const supabase = createClient();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const processFile = async () => {
    if (!file) return;
    setIsProcessing(true);
    setError(null);

    try {
      // Simulate AI processing for now (since we reset, I'll keep it simple)
      await new Promise(r => setTimeout(r, 2000));
      
      const mockQuestions = [
        { question: "What is the time complexity of searching in a balanced BST?", options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"], answer: 1, explanation: "Balanced BSTs provide logarithmic time complexity for search operations." },
        { question: "Which data structure is best for implementing a priority queue?", options: ["Stack", "Queue", "Heap", "Linked List"], answer: 2, explanation: "Heaps are specifically optimized for priority queue operations." }
      ];
      
      setExtractedQuestions(mockQuestions);
      setStep(2);
    } catch (err) {
      setError("Failed to process document. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFinalize = async () => {
    if (!quizDetails.title) { setError("Please provide a title."); return; }
    
    setIsProcessing(true);
    const joinCode = Math.floor(100000 + Math.random() * 900000).toString();
    
    const { data, error: insertError } = await supabase.from('quizzes').insert({
      title: quizDetails.title,
      company: quizDetails.company || 'General',
      duration: quizDetails.timeLimit,
      join_code: joinCode,
      questions: extractedQuestions,
      is_live: true
    }).select().single();

    if (insertError) {
      setError(insertError.message);
      setIsProcessing(false);
    } else {
      router.push('/admin/content');
    }
  };

  return (
    <AdminLayout role="admin">
      <div className="max-w-4xl mx-auto py-4">
        <Link href="/admin/content" className="inline-flex items-center gap-2 text-xs text-slate-500 hover:text-white mb-6 transition-colors">
          <ArrowLeft size={14} /> Back to Content
        </Link>

        {/* Steps Progress */}
        <div className="flex items-center gap-4 mb-8">
          {[1, 2, 3].map((s) => (
            <React.Fragment key={s}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                step >= s ? 'bg-purple-500 text-white shadow-lg shadow-purple-500/20' : 'bg-white/5 text-slate-500'
              }`}>
                {step > s ? <CheckCircle2 size={16} /> : s}
              </div>
              {s < 3 && <div className={`h-0.5 flex-1 rounded-full transition-all ${step > s ? 'bg-purple-500' : 'bg-white/5'}`} />}
            </React.Fragment>
          ))}
        </div>

        {/* Content */}
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="glass-card p-8 border-dashed border-2 border-white/5 hover:border-purple-500/20 transition-all text-center">
                <input type="file" className="hidden" ref={fileInputRef} onChange={handleFileChange} accept=".pdf,.docx,.txt" />
                <div className="w-16 h-16 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-400 mx-auto mb-4">
                  <Upload size={32} />
                </div>
                <h3 className="text-lg font-bold">Upload Knowledge Document</h3>
                <p className="text-sm text-slate-400 mt-2 max-w-sm mx-auto">
                  Upload a PDF, Docx, or TXT file. Our AI will extract key concepts and generate questions.
                </p>
                <button onClick={() => fileInputRef.current?.click()} className="mt-6 px-6 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-sm font-medium transition-all border border-white/10">
                  {file ? file.name : 'Select File'}
                </button>
              </div>

              {file && (
                <div className="flex justify-end">
                  <button onClick={processFile} disabled={isProcessing} className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-xl text-white font-bold text-sm shadow-lg shadow-cyan-500/20 disabled:opacity-50">
                    {isProcessing ? <Loader2 size={18} className="animate-spin" /> : <><BrainCircuit size={18} /> Process with AI <ArrowRight size={18} /></>}
                  </button>
                </div>
              )}
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-bold flex items-center gap-2"><Wand2 size={20} className="text-cyan-400" /> AI Extracted Questions ({extractedQuestions.length})</h3>
                <button onClick={() => setExtractedQuestions([...extractedQuestions, { question: '', options: ['', '', '', ''], answer: 0, explanation: '' }])}
                  className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-slate-300 transition-all border border-white/5"><Plus size={16} /></button>
              </div>

              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {extractedQuestions.map((q, idx) => (
                  <div key={idx} className="glass-card p-5 relative group">
                    <button onClick={() => setExtractedQuestions(extractedQuestions.filter((_, i) => i !== idx))}
                      className="absolute top-4 right-4 p-1.5 text-slate-600 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={14} /></button>
                    <input value={q.question} onChange={(e) => {
                      const newQ = [...extractedQuestions]; newQ[idx].question = e.target.value; setExtractedQuestions(newQ);
                    }} className="w-full bg-transparent border-none text-sm font-medium focus:ring-0 p-0 mb-4" placeholder="Enter question..." />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {q.options.map((opt: string, oIdx: number) => (
                        <div key={oIdx} className={`flex items-center gap-3 p-2.5 rounded-xl border transition-all ${q.answer === oIdx ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-white/5 border-white/10'}`}>
                          <input type="radio" checked={q.answer === oIdx} onChange={() => {
                            const newQ = [...extractedQuestions]; newQ[idx].answer = oIdx; setExtractedQuestions(newQ);
                          }} className="w-4 h-4 accent-emerald-500" />
                          <input value={opt} onChange={(e) => {
                            const newQ = [...extractedQuestions]; newQ[idx].options[oIdx] = e.target.value; setExtractedQuestions(newQ);
                          }} className="flex-1 bg-transparent border-none text-xs focus:ring-0 p-0" />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                <button onClick={() => setStep(1)} className="px-6 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-white transition-all">Back</button>
                <button onClick={() => setStep(3)} className="px-6 py-2.5 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-xl text-white font-bold text-sm shadow-lg shadow-cyan-500/20 flex items-center gap-2">Next: Quiz Details <ArrowRight size={18} /></button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
              <div className="glass-card p-8 max-w-md mx-auto">
                <h3 className="text-lg font-bold mb-6">Finalize Quiz</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-medium text-slate-500 mb-1.5 block">Quiz Title</label>
                    <input value={quizDetails.title} onChange={(e) => setQuizDetails({ ...quizDetails, title: e.target.value })}
                      placeholder="e.g., Advanced React Patterns" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-purple-500/40 transition-all" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500 mb-1.5 block">Target Company (Optional)</label>
                    <input value={quizDetails.company} onChange={(e) => setQuizDetails({ ...quizDetails, company: e.target.value })}
                      placeholder="e.g., Google, Meta" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-purple-500/40 transition-all" />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-slate-500 mb-1.5 block">Time Limit (Minutes)</label>
                    <input type="number" value={quizDetails.timeLimit} onChange={(e) => setQuizDetails({ ...quizDetails, timeLimit: parseInt(e.target.value) })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-purple-500/40 transition-all" />
                  </div>
                </div>

                <button onClick={handleFinalize} disabled={isProcessing} className="w-full mt-8 py-3.5 bg-gradient-to-r from-purple-500 to-cyan-500 rounded-xl text-white font-bold text-sm shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2 disabled:opacity-50">
                  {isProcessing ? <Loader2 size={18} className="animate-spin" /> : <><CheckCircle2 size={18} /> Create & Go Live</>}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-4 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
            <AlertCircle size={14} /> {error}
          </motion.div>
        )}
      </div>
    </AdminLayout>
  );
}
