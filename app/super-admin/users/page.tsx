'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { 
  Users, Search, Filter, Shield, UserX, UserCheck, 
  ChevronRight, MoreVertical, Mail, Calendar, Zap, Star
} from 'lucide-react';
import { cn } from '@/lib/cn';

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
    const { skillTree: mockSkills } = require('@/lib/mock-data/game');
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
      <div className="max-w-7xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-black flex items-center gap-2 uppercase tracking-tighter text-black">
            <Users size={28} strokeWidth={3} className="text-black" /> User Management
          </h1>
          <p className="text-sm font-bold font-mono text-black/60 mt-1 uppercase">Control center for platform users and permissions</p>
        </motion.div>

        {/* Filters & Search */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-black/40" size={18} strokeWidth={3} />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white border-2 border-black rounded-none pl-12 pr-4 py-3 text-sm font-bold text-black focus:shadow-[4px_4px_0px_#111111] transition-all outline-none"
            />
          </div>
          
          <div className="flex items-center gap-2 self-end">
            <button 
              onClick={() => setRoleFilter('all')}
              className={cn(
                "px-4 py-2 rounded-none border-2 text-xs font-black transition-all uppercase tracking-widest",
                roleFilter === 'all' ? "bg-black text-[var(--primary)] border-black shadow-[2px_2px_0px_var(--primary)]" : "bg-white text-black border-transparent hover:border-black"
              )}
            >
              All
            </button>
            <button 
              onClick={() => setRoleFilter('student')}
              className={cn(
                "px-4 py-2 rounded-none border-2 text-xs font-black transition-all uppercase tracking-widest",
                roleFilter === 'student' ? "bg-[var(--primary)] text-black border-black shadow-[2px_2px_0px_#111111]" : "bg-white text-black border-transparent hover:border-black"
              )}
            >
              Students
            </button>
            <button 
              onClick={() => setRoleFilter('admin')}
              className={cn(
                "px-4 py-2 rounded-none border-2 text-xs font-black transition-all uppercase tracking-widest",
                roleFilter === 'admin' ? "bg-[var(--secondary)] text-black border-black shadow-[2px_2px_0px_#111111]" : "bg-white text-black border-transparent hover:border-black"
              )}
            >
              Admins
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* User List */}
          <div className="lg:col-span-2 space-y-3">
            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map(i => (
                  <div key={i} className="glass-card p-4 animate-pulse h-16" />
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
                    "glass-card p-4 flex items-center justify-between cursor-pointer group transition-all rounded-none border-2",
                    selectedUser?.id === user.id ? "border-black bg-[var(--primary)] shadow-[6px_6px_0px_var(--secondary)]" : "border-black/10 hover:border-black shadow-[2px_2px_0px_#111111]"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-none bg-black border-2 border-black flex items-center justify-center text-xl font-bold text-[var(--primary)] shadow-[2px_2px_0px_#ffffff]">
                      {user.full_name?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div>
                      <div className="text-sm font-black flex items-center gap-2 text-black uppercase tracking-tight">
                        {user.full_name || 'Anonymous User'}
                        <span className={cn(
                          "text-[8px] px-2 py-0.5 rounded-none border border-black font-black uppercase tracking-widest",
                          user.role === 'super_admin' ? "bg-[#ff6b6b] text-white" :
                          user.role === 'admin' ? "bg-[var(--secondary)] text-black" : "bg-white text-black"
                        )}>
                          {user.role}
                        </span>
                      </div>
                      <div className="text-[10px] text-black/60 font-bold font-mono flex items-center gap-1">
                        <Mail size={10} strokeWidth={3} /> {user.email}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <div className="hidden md:flex flex-col items-end">
                      <div className="text-[10px] text-slate-500">Level {user.level}</div>
                      <div className="flex items-center gap-1 text-[10px] text-amber-400 font-bold">
                        <Zap size={10} /> {user.xp} XP
                      </div>
                    </div>
                    <ChevronRight size={16} className={cn(
                      "text-slate-600 transition-transform",
                      selectedUser?.id === user.id ? "rotate-90 text-purple-400" : "group-hover:translate-x-1"
                    )} />
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="glass-card p-12 text-center text-slate-500">
                <Users size={40} className="mx-auto mb-4 opacity-20" />
                <p>No users found matching your criteria.</p>
              </div>
            )}
          </div>

          {/* User Details / Actions Sidebar */}
          <div className="lg:col-span-1">
            <AnimatePresence mode="wait">
              {selectedUser ? (
                <motion.div 
                  key={selectedUser.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="glass-card p-6 sticky top-24 border-4 border-black shadow-[8px_8px_0px_#111111] rounded-none bg-white"
                >
                  <div className="text-center mb-6">
                    <div className="w-24 h-24 rounded-none bg-black border-4 border-black flex items-center justify-center text-3xl font-black mx-auto mb-4 shadow-[4px_4px_0px_var(--primary)] text-[var(--primary)]">
                      {selectedUser.full_name?.charAt(0).toUpperCase()}
                    </div>
                    <h2 className="text-2xl font-black text-black uppercase tracking-tight">{selectedUser.full_name}</h2>
                    <p className="text-xs font-bold font-mono text-black/60">{selectedUser.email}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="p-4 bg-[var(--primary)] border-2 border-black shadow-[4px_4px_0px_#111111] text-center">
                      <div className="text-xl font-black text-black">{selectedUser.xp}</div>
                      <div className="text-[9px] text-black/60 font-black uppercase tracking-widest font-mono">Total XP</div>
                    </div>
                    <div className="p-4 bg-[var(--secondary)] border-2 border-black shadow-[4px_4px_0px_#111111] text-center">
                      <div className="text-xl font-black text-black">{selectedUser.coins}</div>
                      <div className="text-[9px] text-black/60 font-black uppercase tracking-widest font-mono">Coins</div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-[10px] font-black text-black uppercase tracking-widest mb-4 ml-1">Account Actions</h4>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between p-3 bg-white border-2 border-black shadow-[2px_2px_0px_#111111]">
                          <div className="flex items-center gap-2">
                            <Shield size={16} strokeWidth={3} className="text-black" />
                            <span className="text-xs font-black uppercase">Role</span>
                          </div>
                          <select 
                            value={selectedUser.role}
                            onChange={(e) => updateUserRole(selectedUser.id, e.target.value)}
                            className="bg-transparent text-xs font-black text-black outline-none cursor-pointer uppercase border-b-2 border-black"
                          >
                            <option value="student">Student</option>
                            <option value="admin">Admin</option>
                            <option value="super_admin">Super Admin</option>
                          </select>
                        </div>

                        <button className="w-full flex items-center justify-between p-3 bg-white border-2 border-black shadow-[2px_2px_0px_#111111] hover:bg-[#ff6b6b] hover:text-white group transition-all">
                          <div className="flex items-center gap-2">
                            <UserX size={16} strokeWidth={3} className="group-hover:text-white" />
                            <span className="text-xs font-black uppercase">Suspend Account</span>
                          </div>
                          <ChevronRight size={14} strokeWidth={3} />
                        </button>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-[10px] font-black text-black uppercase tracking-widest mb-4 mt-6 ml-1">Quick Insights</h4>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 text-[10px] font-black font-mono text-black/60 bg-black/5 p-3 border-2 border-dashed border-black/20">
                          <Calendar size={14} strokeWidth={3} /> JOINED: {new Date(selectedUser.created_at).toLocaleDateString().toUpperCase()}
                        </div>
                        <div className="flex items-center gap-3 text-[10px] font-black font-mono text-[var(--secondary)] bg-black p-3 border-2 border-black shadow-[2px_2px_0px_var(--primary)]">
                          <Star size={14} strokeWidth={3} className="fill-[var(--secondary)]" /> PERFORMANCE: TOP 15% THIS MONTH
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="glass-card p-12 text-center border-dashed border-white/10 flex flex-col items-center justify-center h-full min-h-[400px]">
                  <div className="p-4 bg-white/5 rounded-full mb-4">
                    <MoreVertical className="text-slate-600" />
                  </div>
                  <p className="text-xs text-slate-500">Select a user to view detailed profile and manage permissions.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
