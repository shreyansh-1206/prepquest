'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import type { Class } from '@/lib/supabase/types';
import { Users, Plus, Copy, Check, Trash2, ChevronRight, RefreshCcw, X, BookOpen } from 'lucide-react';

function generateInviteCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

type ClassWithCount = Class & { member_count: number; avg_score?: number };

export default function ClassesPage() {
  const supabase = createClient();
  const { user, profile } = useUser();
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
    // Get member counts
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
      <div className="max-w-6xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold flex items-center gap-2"><Users size={20} className="text-cyan-400" /> Class Management</h1>
            <p className="text-sm text-slate-400">Create classes, share invite codes, and track your students</p>
          </div>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl text-white text-sm font-medium">
            <Plus size={16} /> New Class
          </motion.button>
        </motion.div>

        {/* Create Class Modal */}
        <AnimatePresence>
          {showCreate && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowCreate(false)}>
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
                onClick={e => e.stopPropagation()} className="glass-card p-6 w-full max-w-sm">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold">Create New Class</h3>
                  <button onClick={() => setShowCreate(false)} className="text-slate-500 hover:text-white"><X size={18} /></button>
                </div>
                <input type="text" value={newClassName} onChange={e => setNewClassName(e.target.value)}
                  placeholder="Class name (e.g., Batch A 2025)" autoFocus
                  onKeyDown={e => e.key === 'Enter' && createClass()}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/30 mb-4" />
                <p className="text-xs text-slate-500 mb-4">An invite code will be auto-generated for students to join.</p>
                <div className="flex gap-2">
                  <button onClick={() => setShowCreate(false)} className="flex-1 py-2.5 bg-white/5 rounded-xl text-sm text-slate-400">Cancel</button>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={createClass} disabled={creating || !newClassName.trim()}
                    className="flex-1 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 rounded-xl text-white text-sm font-medium disabled:opacity-60">
                    {creating ? 'Creating...' : 'Create Class'}
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* Classes List */}
          <div className="lg:col-span-2 space-y-3">
            {loading ? (
              <div className="glass-card p-8 text-center">
                <div className="w-6 h-6 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto" />
              </div>
            ) : classes.length === 0 ? (
              <div className="glass-card p-8 text-center">
                <BookOpen size={32} className="mx-auto text-slate-600 mb-3" />
                <p className="text-sm text-slate-400 mb-4">No classes yet</p>
                <button onClick={() => setShowCreate(true)} className="text-cyan-400 text-sm hover:text-cyan-300">Create your first class →</button>
              </div>
            ) : (
              classes.map((cls, i) => (
                <motion.div key={cls.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  onClick={() => { setSelectedClass(cls); loadMembers(cls.id); }}
                  className={`glass-card p-4 cursor-pointer transition-all hover:bg-white/[0.04] ${selectedClass?.id === cls.id ? 'border-cyan-500/30 bg-white/[0.04]' : ''}`}>
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-sm">{cls.name}</h3>
                      <div className="flex items-center gap-1 text-[10px] text-slate-500 mt-0.5">
                        <Users size={10} /> {cls.member_count} students
                      </div>
                    </div>
                    <ChevronRight size={14} className={`text-slate-600 transition-colors ${selectedClass?.id === cls.id ? 'text-cyan-400' : ''}`} />
                  </div>
                  {/* Invite Code */}
                  <div className="flex items-center gap-2 p-2 bg-white/5 rounded-lg">
                    <code className="text-sm font-mono font-bold tracking-wider text-cyan-400 flex-1">{cls.invite_code}</code>
                    <button onClick={e => { e.stopPropagation(); copyCode(cls.invite_code, cls.id); }}
                      className="p-1.5 hover:bg-white/10 rounded text-slate-400 hover:text-white transition-colors">
                      {copied === cls.id ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
                    </button>
                    <button onClick={e => { e.stopPropagation(); regenerateCode(cls.id); }}
                      className="p-1.5 hover:bg-white/10 rounded text-slate-400 hover:text-white transition-colors">
                      <RefreshCcw size={13} />
                    </button>
                    <button onClick={e => { e.stopPropagation(); deleteClass(cls.id); }}
                      className="p-1.5 hover:bg-white/10 rounded text-slate-400 hover:text-rose-400 transition-colors">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Class Detail */}
          <div className="lg:col-span-3">
            {!selectedClass ? (
              <div className="glass-card p-12 text-center h-full flex flex-col items-center justify-center">
                <Users size={40} className="text-slate-700 mb-3" />
                <p className="text-slate-500 text-sm">Select a class to view its students</p>
              </div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold">{selectedClass.name}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">{members.length} enrolled students</p>
                  </div>
                  <div className="flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1.5 rounded-lg">
                    <span className="text-xs text-slate-400">Code:</span>
                    <code className="text-sm font-bold font-mono text-cyan-400">{selectedClass.invite_code}</code>
                    <button onClick={() => copyCode(selectedClass.invite_code, 'detail')}
                      className="text-slate-400 hover:text-white transition-colors">
                      {copied === 'detail' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    </button>
                  </div>
                </div>

                {loadingMembers ? (
                  <div className="py-8 text-center"><div className="w-5 h-5 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mx-auto" /></div>
                ) : members.length === 0 ? (
                  <div className="py-8 text-center text-slate-500 text-sm">
                    No students yet. Share the invite code: <code className="text-cyan-400 font-bold">{selectedClass.invite_code}</code>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="grid grid-cols-4 gap-3 text-[10px] text-slate-500 font-medium px-3 pb-1">
                      <span>STUDENT</span><span>XP</span><span>STREAK</span><span>LAST ACTIVE</span>
                    </div>
                    {members.map((m, i) => (
                      <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                        className="grid grid-cols-4 gap-3 items-center p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] transition-colors">
                        <div className="min-w-0">
                          <p className="text-xs font-medium truncate">{m.full_name ?? 'Unknown'}</p>
                          <p className="text-[10px] text-slate-500 truncate">{m.email}</p>
                        </div>
                        <span className="text-xs text-purple-400 font-medium">{m.xp.toLocaleString()}</span>
                        <span className="text-xs text-amber-400">🔥 {m.streak}</span>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-slate-500">{m.last_active ? new Date(m.last_active).toLocaleDateString() : '—'}</span>
                          <button onClick={() => removeStudent(selectedClass.id, m.id)} disabled={removingId === m.id}
                            className="p-1 hover:bg-white/10 rounded text-slate-600 hover:text-rose-400 transition-colors disabled:opacity-50">
                            <X size={12} />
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
