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
                    "p-4 flex items-center justify-between cursor-pointer group transition-all rounded-none border-2 border-black",
                    selectedUser?.id === user.id 
                      ? "bg-[var(--primary)] shadow-[6px_6px_0px_#111111]" 
                      : "bg-white shadow-[3px_3px_0px_#111111] hover:shadow-[5px_5px_0px_#111111] hover:-translate-x-1 hover:-translate-y-1"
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
                          "text-[8px] px-2 py-0.5 rounded-none border-2 border-black font-black uppercase tracking-widest",
                          user.role === 'super_admin' ? "bg-[var(--secondary)] text-black shadow-[2px_2px_0px_#111111]" :
                          user.role === 'admin' ? "bg-black text-white" : "bg-white text-black"
                        )}>
                          {user.role}
                        </span>
                      </div>
                      <div className="text-[10px] text-black font-black font-mono flex items-center gap-1 mt-0.5">
                        <Mail size={10} strokeWidth={3} className="text-black/60" /> {user.email}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-6">
                    <div className="hidden md:flex flex-col items-end">
                      <div className="text-[10px] text-black font-black uppercase font-mono">Level {user.level}</div>
                      <div className="flex items-center gap-1 text-[10px] text-green-600 font-black font-mono">
                        <Zap size={10} strokeWidth={3} /> {user.xp} XP
                      </div>
                    </div>
                    <ChevronRight size={18} strokeWidth={3} className={cn(
                      "text-black transition-transform",
                      selectedUser?.id === user.id ? "rotate-90" : "group-hover:translate-x-1"
                    )} />
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="bg-white border-4 border-dashed border-black p-16 text-center text-black/40 shadow-[8px_8px_0px_#111111]">
                <Users size={48} strokeWidth={3} className="mx-auto mb-4 opacity-20" />
                <p className="text-sm font-black uppercase tracking-widest font-mono">No users found matching your criteria.</p>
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
                  className="bg-white border-4 border-black p-6 sticky top-24 shadow-[12px_12px_0px_#111111] rounded-none overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-[var(--primary)] border-b-4 border-l-4 border-black -rotate-12 translate-x-12 -translate-y-12 opacity-20" />
                  
                  <div className="text-center mb-8 relative">
                    <div className="w-24 h-24 rounded-none bg-black border-4 border-black flex items-center justify-center text-4xl font-black mx-auto mb-5 shadow-[6px_6px_0px_var(--primary)] text-[var(--primary)]">
                      {selectedUser.full_name?.charAt(0).toUpperCase()}
                    </div>
                    <h2 className="text-2xl font-black text-black uppercase tracking-tighter leading-none mb-2">{selectedUser.full_name}</h2>
                    <p className="text-xs font-black font-mono text-black/60 bg-black/5 inline-block px-2 py-1 border border-black/10 uppercase tracking-widest">{selectedUser.email}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="p-4 bg-[var(--primary)] border-2 border-black shadow-[4px_4px_0px_#111111] text-center">
                      <div className="text-2xl font-black text-black leading-none mb-1">{selectedUser.xp}</div>
                      <div className="text-[9px] text-black font-black uppercase tracking-widest font-mono">Total XP</div>
                    </div>
                    <div className="p-4 bg-[var(--secondary)] border-2 border-black shadow-[4px_4px_0px_#111111] text-center">
                      <div className="text-2xl font-black text-black leading-none mb-1">{selectedUser.coins}</div>
                      <div className="text-[9px] text-black font-black uppercase tracking-widest font-mono">Coins</div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <h4 className="text-[11px] font-black text-black uppercase tracking-widest mb-4 border-b-2 border-black pb-1">Account Actions</h4>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-white border-2 border-black shadow-[4px_4px_0px_#111111]">
                          <div className="flex items-center gap-3">
                            <Shield size={18} strokeWidth={3} className="text-black" />
                            <span className="text-xs font-black uppercase tracking-widest">Role</span>
                          </div>
                          <select 
                            value={selectedUser.role}
                            onChange={(e) => updateUserRole(selectedUser.id, e.target.value)}
                            className="bg-black text-white text-[10px] font-black px-2 py-1 outline-none cursor-pointer uppercase border-none"
                          >
                            <option value="student">Student</option>
                            <option value="admin">Admin</option>
                            <option value="super_admin">Super Admin</option>
                          </select>
                        </div>

                        <button className="w-full flex items-center justify-between p-4 bg-white border-2 border-black shadow-[4px_4px_0px_#111111] hover:bg-red-500 hover:text-white group transition-all">
                          <div className="flex items-center gap-3">
                            <UserX size={18} strokeWidth={3} className="group-hover:text-white" />
                            <span className="text-xs font-black uppercase tracking-widest">Suspend Account</span>
                          </div>
                          <ChevronRight size={16} strokeWidth={3} />
                        </button>
                      </div>
                    </div>

                    <div className="pt-2">
                      <h4 className="text-[11px] font-black text-black uppercase tracking-widest mb-4 border-b-2 border-black pb-1">Quick Insights</h4>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 text-[10px] font-black font-mono text-black/80 bg-black/5 p-4 border-2 border-black">
                          <Calendar size={16} strokeWidth={3} /> JOINED: {new Date(selectedUser.created_at).toLocaleDateString().toUpperCase()}
                        </div>
                        <div className="flex items-center gap-3 text-[10px] font-black font-mono text-black bg-[var(--primary)] p-4 border-2 border-black shadow-[4px_4px_0px_#111111]">
                          <Star size={16} strokeWidth={3} className="fill-black" /> PERFORMANCE: TOP 15%
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="bg-white border-4 border-dashed border-black p-12 text-center flex flex-col items-center justify-center min-h-[500px] shadow-[8px_8px_0px_#111111]">
                  <div className="w-20 h-20 bg-black/5 border-2 border-black flex items-center justify-center mb-6">
                    <MoreVertical size={32} strokeWidth={3} className="text-black/20" />
                  </div>
                  <p className="text-xs font-black text-black/40 uppercase tracking-widest font-mono leading-relaxed">
                    Select a user to view detailed profile<br/>and manage permissions.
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
