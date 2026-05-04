'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { 
  Users, Search, Filter, Shield, UserX, UserCheck, 
  ChevronRight, MoreVertical, Mail, Calendar, Zap, Star, TrendingUp
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { skillTree as mockSkills } from '@/lib/mock-data/game';

type UserProfile = {
  id: string;
  email: string;
  full_name: string;
  role: 'student' | 'admin' | 'super_admin';
  xp: number;
  coins: number;
  level: number;
  created_at: string;
  avatar_url?: string;
  status: 'active' | 'suspended';
};

export default function SuperAdminUsersPage() {
  const supabase = createClient();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'student' | 'admin'>('all');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [skillTree, setSkillTree] = useState<any[]>([]);

  // Initialize with mock data to ensure UI is always populated
  useEffect(() => {
    // Synchronizing platform skill tree architecture
    setSkillTree(mockSkills);
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    // Note: We need to join with auth.users for email if not in profile, 
    // but usually we store email in profiles for easy access in RLS.
    // Assuming profiles has email based on our previous setup.
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false });

    if (data) setUsers(data as UserProfile[]);
    setLoading(false);
  };

  const updateUserRole = async (userId: string, newRole: string) => {
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId);
    
    if (!error) {
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole as any } : u));
      if (selectedUser?.id === userId) setSelectedUser(prev => prev ? { ...prev, role: newRole as any } : null);
    }
  };

  const filteredUsers = users.filter(u => {
    const matchesSearch = u.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         u.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-7xl mx-auto space-y-10">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b-8 border-black pb-8">
          <div>
            <h1 className="text-5xl font-black font-display text-black flex items-center gap-4 uppercase tracking-tighter leading-none">
              <Users size={48} strokeWidth={4} className="text-black" /> User Management
            </h1>
            <p className="text-xs font-black font-mono text-black/40 mt-3 uppercase tracking-[0.2em] bg-black/5 inline-block px-4 py-2 border-4 border-black">Global User Directory & Role Control</p>
          </div>
          <div className="flex gap-4">
             <div className="bg-white border-4 border-black px-6 py-4 shadow-[6px_6px_0px_#000] flex flex-col justify-center">
                <span className="text-[10px] font-black uppercase text-black/40 leading-none mb-1">Population</span>
                <span className="text-xs font-black uppercase text-black leading-none">{users.length} Active Nodes</span>
             </div>
          </div>
        </motion.div>

        {/* Filters & Search */}
        <div className="flex flex-col md:flex-row gap-6 items-center justify-between bg-black p-6 border-4 border-black shadow-[10px_10px_0px_var(--primary)]">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={20} strokeWidth={4} />
            <input 
              type="text" 
              placeholder="SEARCH BY IDENTIFIER OR UPLINK..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-black border-4 border-white pl-14 pr-4 py-4 text-xs font-black text-white uppercase tracking-widest placeholder:text-white/20 focus:bg-white focus:text-black transition-all outline-none"
            />
          </div>
          
          <div className="flex items-center gap-3 self-end md:self-center overflow-x-auto pb-2 md:pb-0 scrollbar-hide">
            {[
              { id: 'all', label: 'ALL' },
              { id: 'student', label: 'STUDENTS' },
              { id: 'admin', label: 'ADMINS' }
            ].map((f) => (
              <button 
                key={f.id}
                onClick={() => setRoleFilter(f.id as any)}
                className={cn(
                  "px-6 py-3 border-4 font-black text-[10px] transition-all uppercase tracking-widest whitespace-nowrap",
                  roleFilter === f.id 
                    ? "bg-[var(--primary)] text-black border-black shadow-[4px_4px_0px_#fff]" 
                    : "bg-black text-white border-white hover:bg-white hover:text-black"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* User List */}
          <div className="lg:col-span-2 space-y-4">
            {loading ? (
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="bg-white border-4 border-black p-8 animate-pulse h-24 shadow-[6px_6px_0px_#111111]" />
                ))}
              </div>
            ) : filteredUsers.length > 0 ? (
              filteredUsers.map((user, i) => (
                <motion.div 
                  key={user.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  onClick={() => setSelectedUser(user)}
                  className={cn(
                    "p-6 flex items-center justify-between cursor-pointer group transition-all border-4 border-black",
                    selectedUser?.id === user.id 
                      ? "bg-[var(--primary)] shadow-[10px_10px_0px_#000] translate-x-[-2px] translate-y-[-2px]" 
                      : "bg-white shadow-[6px_6px_0px_#111111] hover:shadow-[10px_10px_0px_#111111] hover:translate-x-[-2px] hover:translate-y-[-2px]"
                  )}
                >
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-black border-4 border-black flex items-center justify-center text-3xl font-black text-[var(--primary)] shadow-[4px_4px_0px_#fff] rotate-[-3deg] group-hover:rotate-0 transition-transform">
                      {user.full_name?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div>
                      <div className="text-xl font-black flex flex-col sm:flex-row sm:items-center gap-2 text-black uppercase tracking-tighter leading-none mb-2">
                        {user.full_name || 'Anonymous User'}
                        <span className={cn(
                          "text-[9px] px-3 py-1 border-2 border-black font-black uppercase tracking-[0.2em] w-fit",
                          user.role === 'super_admin' ? "bg-black text-[#b68cf2]" :
                          user.role === 'admin' ? "bg-black text-[#ffda4d]" : "bg-black text-white"
                        )}>
                          {user.role}
                        </span>
                      </div>
                      <div className="text-[10px] text-black font-black font-mono flex items-center gap-2 uppercase tracking-tight">
                        <Mail size={12} strokeWidth={4} className="text-black/40" /> {user.email}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-8">
                    <div className="hidden md:flex flex-col items-end border-r-4 border-black/10 pr-6 mr-2">
                      <div className="text-[10px] text-black/40 font-black uppercase font-mono tracking-widest leading-none mb-1">Rank_Lvl</div>
                      <div className="text-xl font-black text-black leading-none">{user.level}</div>
                    </div>
                    <ChevronRight size={28} strokeWidth={5} className={cn(
                      "text-black transition-all",
                      selectedUser?.id === user.id ? "rotate-90" : "group-hover:translate-x-2"
                    )} />
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="bg-black/5 border-4 border-dashed border-black p-24 text-center text-black/20 shadow-[12px_12px_0px_#111111]">
                <Users size={64} strokeWidth={4} className="mx-auto mb-6 opacity-10" />
                <p className="text-sm font-black uppercase tracking-[0.25em] font-mono">No users found in this category.</p>
              </div>
            )}
          </div>

          {/* User Details / Actions Sidebar */}
          <div className="lg:col-span-1">
            <AnimatePresence mode="wait">
              {selectedUser ? (
                <motion.div 
                  key={selectedUser.id}
                  initial={{ opacity: 0, scale: 0.95, x: 20 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95, x: 20 }}
                  className="bg-white border-4 border-black p-8 sticky top-24 shadow-[16px_16px_0px_#111111] overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--primary)] border-b-8 border-l-8 border-black -rotate-12 translate-x-16 -translate-y-16 opacity-10" />
                  
                  <div className="text-center mb-10 relative">
                    <div className="w-28 h-28 bg-black border-4 border-black flex items-center justify-center text-5xl font-black mx-auto mb-6 shadow-[8px_8px_0px_var(--primary)] text-[var(--primary)] rotate-[2deg]">
                      {selectedUser.full_name?.charAt(0).toUpperCase()}
                    </div>
                    <h2 className="text-3xl font-black text-black uppercase tracking-tighter leading-none mb-3">{selectedUser.full_name}</h2>
                    <p className="text-xs font-black font-mono text-black/40 bg-black/5 inline-block px-4 py-2 border-2 border-black uppercase tracking-[0.15em]">{selectedUser.email}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 mb-10">
                    <div className="p-6 bg-[var(--primary)] border-4 border-black shadow-[6px_6px_0px_#000] flex items-center justify-between">
                      <div className="text-[10px] text-black font-black uppercase tracking-[0.2em] font-mono">Total XP</div>
                      <div className="text-3xl font-black text-black leading-none">{selectedUser.xp} XP</div>
                    </div>
                    <div className="p-6 bg-[var(--secondary)] border-4 border-black shadow-[6px_6px_0px_#000] flex items-center justify-between">
                      <div className="text-[10px] text-black font-black uppercase tracking-[0.2em] font-mono">Gold Balance</div>
                      <div className="text-3xl font-black text-black leading-none">{selectedUser.coins} C</div>
                    </div>
                  </div>

                  <div className="space-y-8">
                    <div>
                      <h4 className="text-[11px] font-black text-black uppercase tracking-[0.25em] mb-6 border-b-4 border-black pb-2">Management Actions</h4>
                      <div className="space-y-6">
                        <div className="flex flex-col gap-3">
                           <label className="text-[9px] font-black text-black/40 uppercase tracking-widest font-mono ml-1">Account Role</label>
                           <div className="flex items-center justify-between p-5 bg-black text-white border-4 border-black shadow-[6px_6px_0px_#111111]">
                             <div className="flex items-center gap-4">
                               <Shield size={20} strokeWidth={4} className="text-[var(--primary)]" />
                               <span className="text-xs font-black uppercase tracking-widest">Role</span>
                             </div>
                             <select 
                               value={selectedUser.role}
                               onChange={(e) => updateUserRole(selectedUser.id, e.target.value)}
                               className="bg-white text-black text-[11px] font-black px-3 py-1 outline-none cursor-pointer uppercase border-2 border-black shadow-[3px_3px_0px_var(--primary)]"
                             >
                               <option value="student">Student</option>
                               <option value="admin">Admin</option>
                               <option value="super_admin">Super Admin</option>
                             </select>
                           </div>
                        </div>

                        <button className="w-full flex items-center justify-between p-6 bg-white border-4 border-black shadow-[6px_6px_0px_#ff6b6b] hover:bg-[#ff6b6b] hover:text-white group transition-all">
                          <div className="flex items-center gap-4">
                            <UserX size={24} strokeWidth={4} className="group-hover:text-white" />
                            <span className="text-xs font-black uppercase tracking-widest">Suspend User</span>
                          </div>
                          <ChevronRight size={20} strokeWidth={4} className="group-hover:translate-x-2 transition-all" />
                        </button>
                      </div>
                    </div>



                    <div className="pt-8 border-t-4 border-black">
                      <h4 className="text-[11px] font-black text-black uppercase tracking-[0.25em] mb-6 border-b-4 border-black pb-2 flex items-center gap-2">
                        <TrendingUp size={16} strokeWidth={4} /> Recent Performance
                      </h4>
                      <div className="space-y-3">
                        {[
                          { title: 'TCS NQT Mock', score: 85, date: '2 days ago' },
                          { title: 'Amazon Coding', score: 72, date: '5 days ago' },
                          { title: 'Aptitude Test', score: 94, date: '1 week ago' },
                        ].map((q, i) => (
                          <div key={i} className="p-4 border-4 border-black bg-black/5 hover:bg-black hover:text-white transition-all group/q">
                            <div className="flex justify-between items-start mb-1">
                              <span className="text-[10px] font-black uppercase tracking-tight">{q.title}</span>
                              <span className="text-[10px] font-black font-mono text-black/40 group-hover/q:text-white/40">{q.date}</span>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="flex-1 h-2 bg-white border-2 border-black overflow-hidden">
                                <div className="h-full bg-[var(--primary)]" style={{ width: `${q.score}%` }} />
                              </div>
                              <span className="text-xs font-black font-mono">{q.score}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t-4 border-black">
                      <div className="space-y-4">
                        <div className="flex items-center gap-4 text-[10px] font-black font-mono text-black/80 bg-black/5 p-5 border-4 border-black">
                          <Calendar size={20} strokeWidth={4} /> INITIAL_UPLINK: {new Date(selectedUser.created_at).toLocaleDateString().toUpperCase()}
                        </div>
                        <div className="flex items-center gap-4 text-[10px] font-black font-mono text-black bg-[var(--primary)] p-5 border-4 border-black shadow-[6px_6px_0px_#000]">
                          <Star size={20} strokeWidth={4} className="fill-black" /> EFFICIENCY_RATING: TOP 15% [ELITE]
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="bg-black/5 border-4 border-dashed border-black p-16 text-center flex flex-col items-center justify-center min-h-[600px] shadow-[12px_12px_0px_#111111]">
                  <div className="w-24 h-24 bg-black border-4 border-black flex items-center justify-center mb-8 rotate-45 shadow-[6px_6px_0px_var(--primary)]">
                    <MoreVertical size={40} strokeWidth={4} className="text-[var(--primary)] -rotate-45" />
                  </div>
                  <p className="text-xs font-black text-black/20 uppercase tracking-[0.3em] font-mono leading-loose max-w-[250px]">
                    SELECT A USER TO VIEW THEIR DETAILED PROFILE AND PERFORMANCE DATA.
                  </p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
