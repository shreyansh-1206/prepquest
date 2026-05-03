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

  useEffect(() => {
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
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Users size={24} className="text-purple-400" /> User Management
          </h1>
          <p className="text-sm text-slate-400 mt-1">Manage platform users, roles, and account statuses</p>
        </motion.div>

        {/* Filters & Search */}
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-purple-500/50 transition-all"
            />
          </div>
          
          <div className="flex items-center gap-2 self-end">
            <button 
              onClick={() => setRoleFilter('all')}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-medium transition-all",
                roleFilter === 'all' ? "bg-purple-500 text-white shadow-lg shadow-purple-500/20" : "bg-white/5 text-slate-400 hover:bg-white/10"
              )}
            >
              All Users
            </button>
            <button 
              onClick={() => setRoleFilter('student')}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-medium transition-all",
                roleFilter === 'student' ? "bg-cyan-500 text-white shadow-lg shadow-cyan-500/20" : "bg-white/5 text-slate-400 hover:bg-white/10"
              )}
            >
              Students
            </button>
            <button 
              onClick={() => setRoleFilter('admin')}
              className={cn(
                "px-4 py-2 rounded-xl text-xs font-medium transition-all",
                roleFilter === 'admin' ? "bg-amber-500 text-white shadow-lg shadow-amber-500/20" : "bg-white/5 text-slate-400 hover:bg-white/10"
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
                    "glass-card p-4 flex items-center justify-between cursor-pointer group transition-all border",
                    selectedUser?.id === user.id ? "border-purple-500/50 bg-purple-500/5" : "border-white/5 hover:border-white/10"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-sm font-bold shadow-lg">
                      {user.full_name?.charAt(0).toUpperCase() || '?'}
                    </div>
                    <div>
                      <div className="text-sm font-bold flex items-center gap-2">
                        {user.full_name || 'Anonymous User'}
                        <span className={cn(
                          "text-[9px] px-2 py-0.5 rounded-full capitalize",
                          user.role === 'super_admin' ? "bg-rose-500/20 text-rose-400" :
                          user.role === 'admin' ? "bg-amber-500/20 text-amber-400" : "bg-cyan-500/20 text-cyan-400"
                        )}>
                          {user.role}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 flex items-center gap-1">
                        <Mail size={10} /> {user.email}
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
                  className="glass-card p-6 sticky top-24 border-purple-500/20"
                >
                  <div className="text-center mb-6">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center text-2xl font-bold mx-auto mb-4 shadow-xl shadow-purple-500/20">
                      {selectedUser.full_name?.charAt(0).toUpperCase()}
                    </div>
                    <h2 className="text-lg font-bold">{selectedUser.full_name}</h2>
                    <p className="text-xs text-slate-500">{selectedUser.email}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <div className="p-3 bg-white/5 rounded-2xl text-center border border-white/5">
                      <div className="text-sm font-bold text-amber-400">{selectedUser.xp}</div>
                      <div className="text-[9px] text-slate-500 uppercase tracking-wider">Total XP</div>
                    </div>
                    <div className="p-3 bg-white/5 rounded-2xl text-center border border-white/5">
                      <div className="text-sm font-bold text-cyan-400">{selectedUser.coins}</div>
                      <div className="text-[9px] text-slate-500 uppercase tracking-wider">Coins</div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 ml-1">Account Actions</h4>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5">
                          <div className="flex items-center gap-2">
                            <Shield size={14} className="text-amber-400" />
                            <span className="text-xs font-medium">Role</span>
                          </div>
                          <select 
                            value={selectedUser.role}
                            onChange={(e) => updateUserRole(selectedUser.id, e.target.value)}
                            className="bg-transparent text-xs font-bold text-slate-200 outline-none cursor-pointer"
                          >
                            <option value="student">Student</option>
                            <option value="admin">Admin</option>
                            <option value="super_admin">Super Admin</option>
                          </select>
                        </div>

                        <button className="w-full flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/5 hover:bg-rose-500/10 hover:border-rose-500/20 group transition-all">
                          <div className="flex items-center gap-2">
                            <UserX size={14} className="text-slate-500 group-hover:text-rose-400" />
                            <span className="text-xs font-medium group-hover:text-rose-400">Suspend Account</span>
                          </div>
                          <ChevronRight size={12} className="text-slate-600" />
                        </button>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 ml-1">Quick Insights</h4>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 bg-white/5 p-2 rounded-lg">
                          <Calendar size={12} /> Joined on {new Date(selectedUser.created_at).toLocaleDateString()}
                        </div>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 bg-white/5 p-2 rounded-lg">
                          <Star size={12} /> Performance: Top 15% this month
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
