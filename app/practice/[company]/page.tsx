'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { ArrowLeft, Loader2, Brain, Calculator, MessageSquare } from 'lucide-react';

const sectionIcons: Record<string, React.ReactNode> = {
  aptitude: <Calculator size={32} strokeWidth={2.5} className="text-black" />,
  reasoning: <Brain size={32} strokeWidth={2.5} className="text-black" />,
  verbal: <MessageSquare size={32} strokeWidth={2.5} className="text-black" />
};

const sectionColors: Record<string, string> = {
  aptitude: 'bg-[#ffda4d]',
  reasoning: 'bg-[#b68cf2]',
  verbal: 'bg-[#4de1c1]'
};

export default function PracticeCompanyPage() {
  const { company } = useParams();
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(true);
  const [sections, setSections] = useState<{name: string, count: number}[]>([]);

  useEffect(() => {
    async function load() {
      // Get all active questions for this company
      const { data } = await supabase
        .from('questions')
        .select('category')
        .eq('company', company as string)
        .eq('status', 'active');

      if (data) {
        // Group by category
        const counts: Record<string, number> = {};
        data.forEach(q => {
          counts[q.category] = (counts[q.category] || 0) + 1;
        });

        // Always show the big 3, even if 0 count, to prompt admins
        const mainSections = ['aptitude', 'reasoning', 'verbal'];
        const sectionData = mainSections.map(s => ({
          name: s,
          count: counts[s] || 0
        }));

        setSections(sectionData);
      }
      setLoading(false);
    }
    load();
  }, [company, supabase]);

  const companyName = typeof company === 'string' ? company : 'Company';

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <button 
          onClick={() => router.push('/practice')}
          className="flex items-center gap-2 text-sm font-bold font-mono text-black/60 hover:text-black mb-4 transition-colors"
        >
          <ArrowLeft size={16} strokeWidth={3} /> BACK TO PRACTICE
        </button>
        <h1 className="text-4xl font-display font-black mb-2 capitalize text-black">{companyName} Practice</h1>
        <p className="text-sm font-bold font-mono text-black/60">Select a section to start practicing in survival mode.</p>
      </motion.div>

      {loading ? (
        <div className="flex justify-center p-12"><Loader2 className="animate-spin text-black" size={32} /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {sections.map((section, i) => (
            <motion.div 
              key={section.name} 
              initial={{ opacity: 0, y: 20 }} 
              animate={{ opacity: 1, y: 0 }} 
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -4 }}
            >
              <Link 
                href={section.count > 0 ? `/practice/${company}/${section.name}` : '#'}
                className={`block bg-white border-4 border-black p-6 h-full shadow-[8px_8px_0px_#111111] hover:shadow-[10px_10px_0px_#111111] transition-all relative overflow-hidden group ${section.count === 0 ? 'opacity-60 cursor-not-allowed' : ''}`}
                onClick={(e) => section.count === 0 && e.preventDefault()}
              >
                <div className={`w-16 h-16 rounded-none flex items-center justify-center border-4 border-black shadow-[4px_4px_0px_#111111] mb-6 ${sectionColors[section.name] || 'bg-slate-200'}`}>
                  {sectionIcons[section.name]}
                </div>
                
                <h3 className="font-black text-2xl font-display mb-2 capitalize text-black">{section.name}</h3>
                
                <div className="inline-flex items-center gap-2 bg-black text-white px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest mt-2">
                  {section.count} Questions
                </div>

                {section.count === 0 && (
                  <p className="text-[10px] text-rose-500 font-bold mt-4 uppercase">Content missing</p>
                )}
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
