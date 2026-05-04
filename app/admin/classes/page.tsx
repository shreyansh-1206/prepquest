'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { useUser } from '@/lib/context/UserContext';
import type { Class } from '@/lib/supabase/types';
import { Users, Plus, Copy, Check, Trash2, ChevronRight, RefreshCcw, X, BookOpen, Zap } from 'lucide-react';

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
      <div className="max-w-6xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h1 className="text-4xl font-black uppercase tracking-tighter text-black flex items-center gap-3">
              <Users size={32} strokeWidth={4} /> Network Nodes
            </h1>
            <p className="text-xs font-black font-mono text-black/40 mt-1 uppercase tracking-widest bg-black/5 inline-block px-3 py-1 border-2 border-black">Classroom Management System [ACTIVE]</p>
          </div>
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 px-6 py-4 bg-black text-[var(--primary)] border-4 border-black text-xs font-black uppercase tracking-widest shadow-[6px_6px_0px_var(--primary)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all">
            <Plus size={18} strokeWidth={4} /> Initialize Node
          </motion.button>
        </motion.div>

        {/* Create Class Modal */}
        <AnimatePresence>
          {showCreate && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center px-4 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowCreate(false)}>
              <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
                onClick={e => e.stopPropagation()} className="bg-white border-4 border-black p-8 w-full max-w-sm shadow-[12px_12px_0px_var(--primary)]">
                <div className="flex items-center justify-between mb-8 border-b-4 border-black pb-4">
                  <h3 className="font-black uppercase tracking-widest text-sm">New Node Configuration</h3>
                  <button onClick={() => setShowCreate(false)} className="text-black hover:text-[#ff6b6b] transition-colors"><X size={24} strokeWidth={4} /></button>
                </div>
                <input type="text" value={newClassName} onChange={e => setNewClassName(e.target.value)}
                  placeholder="NODE IDENTIFIER (E.G. BATCH A 2025)" autoFocus
                  onKeyDown={e => e.key === 'Enter' && createClass()}
                  className="w-full px-4 py-4 bg-black/5 border-4 border-black text-sm font-black uppercase tracking-widest placeholder:text-black/20 focus:outline-none focus:bg-white transition-all mb-6" />
                <p className="text-[10px] font-black font-mono text-black/40 mb-8 uppercase tracking-tight leading-tight">An encrypted access protocol will be auto-generated for student uplink.</p>
                <div className="flex gap-4">
                  <button onClick={() => setShowCreate(false)} className="flex-1 py-4 bg-white border-4 border-black text-xs font-black uppercase tracking-widest hover:bg-black/5 transition-all shadow-[4px_4px_0px_#000]">Abort</button>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={createClass} disabled={creating || !newClassName.trim()}
                    className="flex-1 py-4 bg-black text-white text-xs font-black uppercase tracking-widest disabled:opacity-50 shadow-[4px_4px_0px_#ff6b6b]">
                    {creating ? 'SYNCING...' : 'CONFIRM'}
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          {/* Classes List */}
          <div className="lg:col-span-2 space-y-4">
            {loading ? (
              <div className="bg-white border-4 border-black p-12 text-center shadow-[8px_8px_0px_#000]">
                <Zap size={32} className="mx-auto animate-pulse" />
              </div>
            ) : classes.length === 0 ? (
              <div className="bg-white border-4 border-black p-12 text-center shadow-[8px_8px_0px_#000]">
                <BookOpen size={48} strokeWidth={3} className="mx-auto text-black/10 mb-6" />
                <p className="text-sm font-black uppercase tracking-widest text-black/40 mb-6 font-mono">No active nodes detected</p>
                <button onClick={() => setShowCreate(true)} className="text-black font-black uppercase tracking-widest text-xs underline decoration-4 decoration-[var(--primary)] underline-offset-4 hover:text-[var(--primary)]">Initialize first node →</button>
              </div>
            ) : (
              classes.map((cls, i) => (
                <motion.div key={cls.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  onClick={() => { setSelectedClass(cls); loadMembers(cls.id); }}
                  className={`bg-white border-4 border-black p-6 cursor-pointer transition-all hover:translate-x-[2px] hover:translate-y-[2px] ${selectedClass?.id === cls.id ? 'bg-[var(--primary)] shadow-none translate-x-[4px] translate-y-[4px]' : 'shadow-[8px_8px_0px_#000]'}`}>
                  <div className="flex items-start justify-between mb-6">
                    <div>
                      <h3 className="text-xl font-black uppercase tracking-tight text-black leading-none mb-2">{cls.name}</h3>
                      <div className="flex items-center gap-2 text-[10px] font-black font-mono text-black/40 uppercase tracking-widest">
                        <Users size={12} strokeWidth={3} /> {cls.member_count} Terminals Linked
                      </div>
                    </div>
                    <ChevronRight size={20} strokeWidth={4} className={`text-black transition-transform ${selectedClass?.id === cls.id ? 'rotate-90' : ''}`} />
                  </div>
                  {/* Invite Code */}
                  <div className="flex items-center gap-2 p-3 bg-black/5 border-2 border-black">
                    <code className="text-sm font-black font-mono tracking-[0.2em] text-black flex-1 uppercase">{cls.invite_code}</code>
                    <div className="flex gap-1">
                      <button onClick={e => { e.stopPropagation(); copyCode(cls.invite_code, cls.id); }}
                        className="w-8 h-8 border-2 border-black flex items-center justify-center hover:bg-black hover:text-white transition-all">
                        {copied === cls.id ? <Check size={14} strokeWidth={4} className="text-emerald-500" /> : <Copy size={14} strokeWidth={4} />}
                      </button>
                      <button onClick={e => { e.stopPropagation(); regenerateCode(cls.id); }}
                        className="w-8 h-8 border-2 border-black flex items-center justify-center hover:bg-black hover:text-white transition-all">
                        <RefreshCcw size={14} strokeWidth={4} />
                      </button>
                      <button onClick={e => { e.stopPropagation(); deleteClass(cls.id); }}
                        className="w-8 h-8 border-2 border-black flex items-center justify-center hover:bg-[#ff6b6b] hover:text-white transition-all">
                        <Trash2 size={14} strokeWidth={4} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Class Detail */}
          <div className="lg:col-span-3">
            {!selectedClass ? (
              <div className="bg-white border-4 border-dashed border-black p-12 text-center h-full flex flex-col items-center justify-center shadow-[10px_10px_0px_#000]">
                <Users size={64} strokeWidth={3} className="text-black/10 mb-6" />
                <p className="text-black/40 font-black uppercase tracking-widest text-xs font-mono">Select node to view uplink status</p>
              </div>
            ) : (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white border-4 border-black p-8 shadow-[12px_12px_0px_var(--secondary)]">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8 border-b-4 border-black pb-8">
                  <div>
                    <h3 className="text-3xl font-black uppercase tracking-tighter text-black leading-none mb-2">{selectedClass.name}</h3>
                    <p className="text-[10px] font-black font-mono text-black/40 uppercase tracking-widest bg-black/5 inline-block px-2 py-1">{members.length} ENROLLED TERMINALS</p>
                  </div>
                  <div className="flex items-center gap-3 bg-[var(--primary)] border-4 border-black px-5 py-3 shadow-[6px_6px_0px_#000]">
                    <span className="text-[10px] font-black uppercase tracking-widest text-black/60 font-mono">PROTOCOL:</span>
                    <code className="text-lg font-black font-mono text-black uppercase tracking-[0.2em]">{selectedClass.invite_code}</code>
                    <button onClick={() => copyCode(selectedClass.invite_code, 'detail')}
                      className="text-black hover:scale-110 transition-transform">
                      {copied === 'detail' ? <Check size={18} strokeWidth={4} className="text-emerald-600" /> : <Copy size={18} strokeWidth={4} />}
                    </button>
                  </div>
                </div>

                {loadingMembers ? (
                  <div className="py-12 text-center"><Zap size={32} className="mx-auto animate-pulse" /></div>
                ) : members.length === 0 ? (
                  <div className="py-12 text-center border-4 border-dashed border-black bg-black/5">
                    <p className="text-xs font-black uppercase tracking-widest text-black/40 font-mono mb-4">No active students in this node.</p>
                    <code className="text-sm font-black text-black bg-white px-4 py-2 border-2 border-black">INVITE: {selectedClass.invite_code}</code>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-4 gap-4 text-[11px] font-black text-black uppercase tracking-widest px-4 pb-2 border-b-2 border-black/5">
                      <span>TERMINAL</span><span>CREDITS</span><span>STREAK</span><span>SYNC</span>
                    </div>
                    <div className="space-y-3">
                      {members.map((m, i) => (
                        <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                          className="grid grid-cols-4 gap-4 items-center p-4 bg-white border-2 border-black shadow-[4px_4px_0px_#000] hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none transition-all">
                          <div className="min-w-0">
                            <p className="text-xs font-black uppercase truncate text-black leading-none mb-1">{m.full_name ?? 'UNKNOWN NODE'}</p>
                            <p className="text-[9px] text-black/40 font-black font-mono truncate uppercase">{m.email}</p>
                          </div>
                          <span className="text-xs font-black font-mono text-[var(--secondary)]">{m.xp.toLocaleString()} XP</span>
                          <span className="text-xs font-black font-mono text-[#ff6b6b]">🔥 {m.streak} DAYS</span>
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-black font-mono text-black/40 uppercase">{m.last_active ? new Date(m.last_active).toLocaleDateString().toUpperCase() : '—'}</span>
                            <button onClick={() => removeStudent(selectedClass.id, m.id)} disabled={removingId === m.id}
                              className="w-8 h-8 border-2 border-black flex items-center justify-center hover:bg-[#ff6b6b] hover:text-white transition-all disabled:opacity-50">
                              <X size={14} strokeWidth={4} />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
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
