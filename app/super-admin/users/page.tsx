'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { 
  Users, Search, Shield, UserX, 
  ChevronRight, Mail, Calendar, Star, TrendingUp, Loader2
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
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('onboarding_complete', true)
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
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <Users size={24} style={{ color: 'var(--color-primary)' }} /> User Directory
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Manage user profiles, account statuses, and system access rights</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-full)', border: '1px solid rgba(109,93,252,0.15)', color: 'var(--color-primary)', fontSize: '12px', fontWeight: 600 }}>
            {users.length} registered accounts
          </div>
        </motion.div>

        {/* Filters & Search */}
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between p-4" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2" size={15} style={{ color: 'var(--color-text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search by name or email..." 
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm clay-input"
            />
          </div>
          
          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto">
            {[
              { id: 'all', label: 'All Users' },
              { id: 'student', label: 'Students Only' },
              { id: 'admin', label: 'Admin Staff' }
            ].map((f) => (
              <button 
                key={f.id}
                onClick={() => setRoleFilter(f.id as any)}
                className="px-4 py-2 text-xs font-semibold whitespace-nowrap transition-all duration-150"
                style={{
                  borderRadius: 'var(--radius-full)',
                  background: roleFilter === f.id ? 'var(--color-primary)' : 'var(--color-surface-secondary)',
                  color: roleFilter === f.id ? 'white' : 'var(--color-text-secondary)',
                  border: `1px solid ${roleFilter === f.id ? 'transparent' : 'var(--color-border)'}`
                }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* User List */}
          <div className="lg:col-span-2 space-y-3">
            {loading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="animate-spin" size={28} style={{ color: 'var(--color-primary)' }} />
              </div>
            ) : filteredUsers.length > 0 ? (
              filteredUsers.map((user, i) => {
                const isSelected = selectedUser?.id === user.id;
                return (
                  <motion.div 
                    key={user.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => setSelectedUser(user)}
                    className="p-5 flex items-center justify-between cursor-pointer group transition-all duration-200"
                    style={{
                      background: 'var(--color-surface)',
                      borderRadius: 'var(--radius-xl)',
                      border: `1px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-border)'}`,
                      boxShadow: isSelected ? 'var(--shadow-3)' : 'var(--shadow-2)',
                      transform: isSelected ? 'translateY(-2px)' : 'none'
                    }}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 flex items-center justify-center text-base font-bold text-white"
                        style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-full)' }}>
                        {user.full_name?.charAt(0).toUpperCase() || '?'}
                      </div>
                      <div>
                        <div className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--color-text-primary)' }}>
                          {user.full_name || 'Anonymous'}
                          <span className="text-[10px] px-2 py-0.5 font-bold uppercase tracking-wider"
                            style={{
                              background: user.role === 'super_admin' ? 'rgba(139,92,246,0.1)' : user.role === 'admin' ? 'rgba(245,158,11,0.1)' : 'var(--color-surface-secondary)',
                              color: user.role === 'super_admin' ? '#8B5CF6' : user.role === 'admin' ? '#B45309' : 'var(--color-text-secondary)',
                              borderRadius: 'var(--radius-full)',
                              border: `1px solid ${user.role === 'super_admin' ? 'rgba(139,92,246,0.15)' : user.role === 'admin' ? 'rgba(245,158,11,0.15)' : 'var(--color-border)'}`
                            }}>
                            {user.role}
                          </span>
                        </div>
                        <div className="text-xs flex items-center gap-1.5 mt-1" style={{ color: 'var(--color-text-muted)' }}>
                          <Mail size={12} /> {user.email}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      <div className="hidden sm:flex flex-col items-end pr-4" style={{ borderRight: '1px solid var(--color-border)' }}>
                        <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>Level</span>
                        <span className="text-base font-bold" style={{ color: 'var(--color-text-primary)' }}>{user.level}</span>
                      </div>
                      <ChevronRight size={18} style={{ color: 'var(--color-text-muted)' }} className={cn(
                        "transition-transform duration-150",
                        isSelected ? "rotate-90" : "group-hover:translate-x-1"
                      )} />
                    </div>
                  </motion.div>
                );
              })
            ) : (
              <div className="text-center py-16" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px dashed var(--color-border)' }}>
                <Users size={32} className="mx-auto mb-4" style={{ color: 'var(--color-text-muted)' }} />
                <p className="font-semibold text-sm" style={{ color: 'var(--color-text-secondary)' }}>No users found</p>
              </div>
            )}
          </div>

          {/* User Details Sidebar */}
          <div className="lg:col-span-1">
            <AnimatePresence mode="wait">
              {selectedUser ? (
                <motion.div 
                  key={selectedUser.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="p-6 space-y-6"
                  style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-3)' }}
                >
                  <div className="text-center">
                    <div className="w-20 h-20 flex items-center justify-center text-2xl font-bold text-white mx-auto mb-4"
                      style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-full)', boxShadow: 'var(--shadow-primary)' }}>
                      {selectedUser.full_name?.charAt(0).toUpperCase()}
                    </div>
                    <h2 className="text-lg font-bold mb-1" style={{ color: 'var(--color-text-primary)' }}>{selectedUser.full_name}</h2>
                    <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{selectedUser.email}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-4 text-center" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                      <div className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>{selectedUser.xp}</div>
                      <div className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>Total XP</div>
                    </div>
                    <div className="p-4 text-center" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                      <div className="text-lg font-bold" style={{ color: 'var(--color-text-primary)' }}>{selectedUser.coins}</div>
                      <div className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>Coins</div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>Account Role</label>
                      <div className="flex items-center justify-between p-3" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                        <span className="text-xs font-medium" style={{ color: 'var(--color-text-primary)' }}>Role Level</span>
                        <select 
                          value={selectedUser.role}
                          onChange={(e) => updateUserRole(selectedUser.id, e.target.value)}
                          className="bg-white text-xs font-semibold px-2.5 py-1 border rounded cursor-pointer"
                          style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-primary)' }}
                        >
                          <option value="student">Student</option>
                          <option value="admin">Admin</option>
                          <option value="super_admin">Super Admin</option>
                        </select>
                      </div>
                    </div>

                    <button className="w-full flex items-center justify-between p-3.5 transition-colors duration-150"
                      style={{ background: 'rgba(239,68,68,0.08)', borderRadius: 'var(--radius-lg)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--color-danger)' }}>
                      <span className="text-xs font-semibold">Suspend Account</span>
                      <UserX size={15} />
                    </button>
                  </div>

                  <div className="pt-4" style={{ borderTop: '1px solid var(--color-border)' }}>
                    <h4 className="text-xs font-semibold mb-3 flex items-center gap-1.5" style={{ color: 'var(--color-text-primary)' }}>
                      <TrendingUp size={14} style={{ color: 'var(--color-primary)' }} /> Recent Performance
                    </h4>
                    <div className="space-y-2.5">
                      {[
                        { title: 'TCS RC Mock', score: 85, date: '2d ago' },
                        { title: 'Amazon Grammar Test', score: 72, date: '5d ago' },
                      ].map((q, i) => (
                        <div key={i} className="p-3" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                          <div className="flex justify-between items-center mb-1.5">
                            <span className="text-xs font-medium truncate pr-2" style={{ color: 'var(--color-text-primary)' }}>{q.title}</span>
                            <span className="text-[10px]" style={{ color: 'var(--color-text-muted)' }}>{q.date}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-border)' }}>
                              <div className="h-full bg-emerald-500" style={{ width: `${q.score}%` }} />
                            </div>
                            <span className="text-[10px] font-bold" style={{ color: 'var(--color-text-primary)' }}>{q.score}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 flex items-center gap-2 text-[10px]" style={{ borderTop: '1px solid var(--color-border)', color: 'var(--color-text-muted)' }}>
                    <Calendar size={12} />
                    <span>Registered {new Date(selectedUser.created_at).toLocaleDateString()}</span>
                  </div>
                </motion.div>
              ) : (
                <div className="text-center py-16" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px dashed var(--color-border)' }}>
                  <Users size={32} className="mx-auto mb-3" style={{ color: 'var(--color-text-muted)' }} />
                  <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Select a user to view full profile & options</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
