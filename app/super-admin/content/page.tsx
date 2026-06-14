'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { BookOpen, Zap, Plus, Edit, Trash2, Loader2 } from 'lucide-react';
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
      <div className="max-w-7xl mx-auto space-y-6 pb-20">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <BookOpen size={24} style={{ color: 'var(--color-primary)' }} /> Content Hub
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Manage assessments, review mock tests, and add quizzes</p>
          </div>
          <Link href="/super-admin/content/create-quiz" className="btn-primary px-5 py-2.5 text-xs gap-1.5">
            <Plus size={16} /> Create Quiz
          </Link>
        </motion.div>

        {/* Live Content Table */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)', overflow: 'hidden' }}>
          
          <div className="p-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface-secondary)' }}>
            <h3 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
              <Zap className="text-amber-500 fill-amber-500" size={15} /> Active Assessments
            </h3>
            <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Total: {quizzes.length}</span>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Quiz Protocol', 'Questions', 'Duration', 'Status', 'Operations'].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold" style={{ color: 'var(--color-text-muted)', background: 'var(--color-surface-secondary)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-12">
                      <div className="flex justify-center"><Loader2 className="animate-spin" size={24} style={{ color: 'var(--color-primary)' }} /></div>
                    </td>
                  </tr>
                ) : quizzes.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-sm" style={{ color: 'var(--color-text-muted)' }}>No quizzes found.</td>
                  </tr>
                ) : quizzes.map((c, i) => (
                  <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.03 * i }}
                    style={{ borderBottom: '1px solid var(--color-border)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td className="px-5 py-4">
                      <div className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>{c.title}</div>
                      <div className="text-xs capitalize" style={{ color: 'var(--color-text-muted)' }}>{c.category || 'General'} • {c.company || 'Platform'}</div>
                    </td>
                    <td className="px-5 py-4 text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>
                      {c.quiz_questions?.[0]?.count || 0}
                    </td>
                    <td className="px-5 py-4 text-sm" style={{ color: 'var(--color-text-primary)' }}>
                      {c.duration}m
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-xs font-semibold px-2.5 py-1 capitalize" style={{
                        background: c.status === 'active' ? 'rgba(34,197,94,0.1)' : 'var(--color-surface-secondary)',
                        color: c.status === 'active' ? 'var(--color-success)' : 'var(--color-text-muted)',
                        borderRadius: 'var(--radius-full)',
                        border: `1px solid ${c.status === 'active' ? 'rgba(34,197,94,0.15)' : 'var(--color-border)'}`
                      }}>
                        {c.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5">
                        <Link href={`/admin/test-builder?id=${c.id}`}>
                          <button className="p-2 transition-colors" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-text-muted)' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                            <Edit size={14} />
                          </button>
                        </Link>
                        <button className="p-2 transition-colors" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-danger)' }}
                          onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
                          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
