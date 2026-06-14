'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import type { Class } from '@/lib/supabase/types';
import { Users, Plus, Copy, Check, Trash2, ChevronRight, RefreshCcw, X, BookOpen, Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';

function generateInviteCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

type ClassWithCount = Class & { member_count: number; avg_score?: number };

export default function ClassesPage() {
  const supabase = createClient();
  const { user } = useUser();
  const [classes, setClasses] = useState<ClassWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [creating, setCreating] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const [selectedClass, setSelectedClass] = useState<ClassWithCount | null>(null);
  const [members, setMembers] = useState<{ id: string; full_name: string | null; email: string; xp: number; streak: number; last_active: string }[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  async function loadClasses() {
    setLoading(true);
    const { data: cls } = await supabase.from('classes').select('*').order('created_at', { ascending: false });
    if (!cls) { setLoading(false); return; }
    const clsList = cls as import('@/lib/supabase/types').Class[];
    const withCounts = await Promise.all(clsList.map(async (c) => {
      const { count } = await supabase.from('class_members').select('*', { count: 'exact', head: true }).eq('class_id', c.id);
      return { ...c, member_count: count ?? 0 } as ClassWithCount;
    }));
    setClasses(withCounts);
    setLoading(false);
  }

  useEffect(() => { loadClasses(); }, []);

  async function loadMembers(classId: string) {
    setLoadingMembers(true);
    const { data: cmsRaw } = await supabase.from('class_members').select('student_id').eq('class_id', classId);
    const cms = cmsRaw as { student_id: string }[] | null;
    if (!cms || cms.length === 0) { setMembers([]); setLoadingMembers(false); return; }
    const ids = cms.map(m => m.student_id);
    const { data: profiles } = await supabase.from('profiles').select('id, full_name, email, xp, streak, last_active').in('id', ids);
    setMembers((profiles ?? []) as typeof members);
    setLoadingMembers(false);
  }

  async function createClass() {
    if (!newClassName.trim() || !user) return;
    setCreating(true);
    const { error } = await supabase.from('classes').insert({
      name: newClassName.trim(),
      invite_code: generateInviteCode(),
      admin_id: user.id,
    });
    if (!error) {
      setNewClassName(''); setShowCreate(false);
      await loadClasses();
    }
    setCreating(false);
  }

  async function removeStudent(classId: string, studentId: string) {
    setRemovingId(studentId);
    await supabase.from('class_members').delete().eq('class_id', classId).eq('student_id', studentId);
    setMembers(prev => prev.filter(m => m.id !== studentId));
    setClasses(prev => prev.map(c => c.id === classId ? { ...c, member_count: c.member_count - 1 } : c));
    setRemovingId(null);
  }

  async function regenerateCode(classId: string) {
    const newCode = generateInviteCode();
    await supabase.from('classes').update({ invite_code: newCode }).eq('id', classId);
    setClasses(prev => prev.map(c => c.id === classId ? { ...c, invite_code: newCode } : c));
    if (selectedClass?.id === classId) setSelectedClass(prev => prev ? { ...prev, invite_code: newCode } : prev);
  }

  async function deleteClass(classId: string) {
    await supabase.from('classes').delete().eq('id', classId);
    setClasses(prev => prev.filter(c => c.id !== classId));
    if (selectedClass?.id === classId) setSelectedClass(null);
  }

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <AdminLayout role="admin">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <Users size={24} style={{ color: 'var(--color-primary)' }} /> Classroom Hub
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Create and manage student classrooms, view rosters, and issue invite codes</p>
          </div>
          <button onClick={() => setShowCreate(true)} className="btn-primary px-5 py-2.5 text-xs gap-1.5">
            <Plus size={16} /> Create Classroom
          </button>
        </motion.div>

        {/* Create Class Modal */}
        <AnimatePresence>
          {showCreate && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowCreate(false)}>
              <motion.div initial={{ scale: 0.95, y: 15 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95 }}
                onClick={e => e.stopPropagation()} className="p-6 w-full max-w-sm space-y-6"
                style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-3)' }}>
                
                <div className="flex items-center justify-between pb-3" style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>New Classroom Configuration</h3>
                  <button onClick={() => setShowCreate(false)} className="p-2 transition-colors" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-text-muted)' }}>
                    <X size={15} />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Classroom Name</label>
                    <input type="text" value={newClassName} onChange={e => setNewClassName(e.target.value)}
                      placeholder="e.g. Batch A 2026 Verbal" autoFocus
                      onKeyDown={e => e.key === 'Enter' && createClass()}
                      className="w-full px-4 py-2 text-sm clay-input" />
                  </div>
                  <p className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>A secure join code will be auto-generated for students to connect.</p>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3" style={{ borderTop: '1px solid var(--color-border)' }}>
                  <button onClick={() => setShowCreate(false)} className="px-4 py-2 text-xs font-semibold transition-colors"
                    style={{ background: 'var(--color-surface-secondary)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-md)' }}>
                    Cancel
                  </button>
                  <button onClick={createClass} disabled={creating || !newClassName.trim()} className="btn-primary px-5 py-2 text-xs">
                    {creating ? <Loader2 className="animate-spin" size={14} /> : 'Create'}
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Classes List */}
          <div className="lg:col-span-2 space-y-4">
            {loading ? (
              <div className="py-12 flex justify-center">
                <Loader2 className="animate-spin" size={24} style={{ color: 'var(--color-primary)' }} />
              </div>
            ) : classes.length === 0 ? (
              <div className="text-center py-16" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px dashed var(--color-border)' }}>
                <BookOpen size={32} className="mx-auto mb-3" style={{ color: 'var(--color-text-muted)' }} />
                <p className="text-xs mb-3 font-semibold" style={{ color: 'var(--color-text-secondary)' }}>No active classrooms found</p>
                <button onClick={() => setShowCreate(true)} className="text-xs font-bold" style={{ color: 'var(--color-primary)' }}>Create one now →</button>
              </div>
            ) : (
              classes.map((cls, i) => {
                const isSelected = selectedClass?.id === cls.id;
                return (
                  <motion.div key={cls.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                    onClick={() => { setSelectedClass(cls); loadMembers(cls.id); }}
                    className="p-5 cursor-pointer transition-all duration-200"
                    style={{
                      background: 'var(--color-surface)',
                      borderRadius: 'var(--radius-xl)',
                      border: `1px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      boxShadow: isSelected ? 'var(--shadow-3)' : 'var(--shadow-2)',
                      transform: isSelected ? 'translateY(-2px)' : 'none'
                    }}>
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>{cls.name}</h3>
                        <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{cls.member_count} active members</p>
                      </div>
                      <ChevronRight size={16} style={{ color: 'var(--color-text-muted)' }} className={cn("transition-transform duration-150", isSelected && "rotate-90")} />
                    </div>

                    <div className="flex items-center gap-1.5 p-2" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                      <code className="text-xs font-mono font-bold flex-1 uppercase tracking-wider pl-2" style={{ color: 'var(--color-text-primary)' }}>{cls.invite_code}</code>
                      <button onClick={e => { e.stopPropagation(); copyCode(cls.invite_code, cls.id); }}
                        className="p-1.5 transition-colors" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-text-muted)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--color-border)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        {copied === cls.id ? <Check size={13} style={{ color: 'var(--color-success)' }} /> : <Copy size={13} />}
                      </button>
                      <button onClick={e => { e.stopPropagation(); regenerateCode(cls.id); }}
                        className="p-1.5 transition-colors" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-text-muted)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--color-border)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <RefreshCcw size={13} />
                      </button>
                      <button onClick={e => { e.stopPropagation(); deleteClass(cls.id); }}
                        className="p-1.5 transition-colors" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-danger)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </motion.div>
                );
              })
            )}
          </div>

          {/* Class Detail */}
          <div className="lg:col-span-3">
            {!selectedClass ? (
              <div className="text-center py-16 h-full flex flex-col items-center justify-center" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px dashed var(--color-border)' }}>
                <Users size={32} className="mx-auto mb-3" style={{ color: 'var(--color-text-muted)' }} />
                <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Select a classroom to view roster, streak status, and operations</p>
              </div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-6 space-y-6"
                style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-3)' }}>
                
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <div>
                    <h3 className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>{selectedClass.name}</h3>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{members.length} Enrolled Terminals</p>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1.5" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-full)', border: '1px solid rgba(109,93,252,0.15)', color: 'var(--color-primary)', fontSize: '12px', fontWeight: 600 }}>
                    <span className="opacity-70 text-[10px] uppercase font-bold tracking-wider mr-1">Code:</span>
                    <code className="font-mono tracking-widest">{selectedClass.invite_code}</code>
                    <button onClick={() => copyCode(selectedClass.invite_code, 'detail')} className="ml-1 opacity-80 hover:opacity-100 transition-opacity">
                      {copied === 'detail' ? <Check size={13} style={{ color: 'var(--color-success)' }} /> : <Copy size={13} />}
                    </button>
                  </div>
                </div>

                {loadingMembers ? (
                  <div className="py-12 flex justify-center"><Loader2 className="animate-spin" size={24} style={{ color: 'var(--color-primary)' }} /></div>
                ) : members.length === 0 ? (
                  <div className="text-center py-10" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px dashed var(--color-border)' }}>
                    <p className="text-xs mb-3" style={{ color: 'var(--color-text-muted)' }}>No active students in this classroom.</p>
                    <code className="text-xs font-mono font-bold px-2.5 py-1 bg-white border rounded" style={{ color: 'var(--color-text-primary)', borderColor: 'var(--color-border)' }}>Join code: {selectedClass.invite_code}</code>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {members.map((m, i) => (
                      <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.02 }}
                        className="p-4 flex items-center justify-between transition-colors"
                        style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                        <div className="min-w-0 pr-4">
                          <p className="text-sm font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>{m.full_name ?? 'Anonymous'}</p>
                          <p className="text-xs truncate mt-0.5" style={{ color: 'var(--color-text-muted)' }}>{m.email}</p>
                        </div>
                        <div className="flex items-center gap-6">
                          <div className="text-right">
                            <span className="text-xs font-bold" style={{ color: 'var(--color-primary)' }}>{m.xp.toLocaleString()} XP</span>
                            <div className="text-[10px] mt-0.5" style={{ color: '#EF4444', fontWeight: 600 }}>🔥 {m.streak}d streak</div>
                          </div>
                          <button onClick={() => removeStudent(selectedClass.id, m.id)} disabled={removingId === m.id}
                            className="p-2 transition-colors" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-danger)' }}
                            onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
                            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                            <X size={14} />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
