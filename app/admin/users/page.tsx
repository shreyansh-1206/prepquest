'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Search, MoreVertical, Shield, ShieldAlert, User as UserIcon } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

type StudentProfile = {
  id: string;
  email: string;
  full_name: string;
  role: string;
  status: string;
  level: number;
  xp: number;
  last_active: string;
};

export default function AdminUsersPage() {
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const supabase = createClient();

  useEffect(() => {
    async function fetchStudents() {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'student')
        .order('created_at', { ascending: false });

      if (data && !error) {
        // Mocking 'status' since it's not strictly in our DB schema yet, we can default to 'active'
        const mapped = data.map(d => ({
          ...d,
          status: 'active'
        })) as StudentProfile[];
        setStudents(mapped);
      }
      setLoading(false);
    }
    fetchStudents();
  }, [supabase]);

  const filtered = students.filter(s => 
    s.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <AdminLayout role="admin">
      <div className="max-w-6xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold">Student Management</h1>
          <p className="text-sm text-slate-400">View and manage student accounts</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Total Students', value: students.length, color: 'text-purple-400' },
            { label: 'Active Today', value: students.filter(s => new Date(s.last_active).toDateString() === new Date().toDateString()).length, color: 'text-emerald-400' },
            { label: 'New This Week', value: students.filter(s => (Date.now() - new Date(s.last_active).getTime()) < 7 * 24 * 60 * 60 * 1000).length, color: 'text-cyan-400' },
            { label: 'Suspended', value: '0', color: 'text-rose-400' },
          ].map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.04 }} className="glass-card p-4">
              <div className={`text-lg font-bold ${stat.color}`}>{stat.value}</div>
              <div className="text-[10px] text-slate-500">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* User Table */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
          className="glass-card overflow-hidden">
          <div className="p-4 border-b border-white/5">
            <div className="relative max-w-md">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input type="text" placeholder="Search students..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/30" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium">USER</th>
                  <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium">STATUS</th>
                  <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium">LEVEL</th>
                  <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium">XP</th>
                  <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium">LAST ACTIVE</th>
                  <th className="text-left px-4 py-3 text-[10px] text-slate-500 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="text-center py-6 text-slate-500">Loading students...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-6 text-slate-500">No students found.</td></tr>
                ) : filtered.map((u, i) => (
                  <motion.tr key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 * i }}
                    className="border-b border-white/[0.03] hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center text-sm">{u.full_name?.charAt(0) ?? 'U'}</div>
                        <div>
                          <div className="text-xs font-medium">{u.full_name || 'Anonymous'}</div>
                          <div className="text-[9px] text-slate-500">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full ${
                        u.status === 'active' ? 'bg-emerald-500/15 text-emerald-400' :
                        u.status === 'suspended' ? 'bg-rose-500/15 text-rose-400' : 'bg-amber-500/15 text-amber-400'
                      }`}>{u.status}</span>
                    </td>
                    <td className="px-4 py-3"><span className="text-xs text-slate-400">{u.level || 1}</span></td>
                    <td className="px-4 py-3"><span className="text-xs text-purple-400 font-medium">{u.xp ? u.xp.toLocaleString() : '0'}</span></td>
                    <td className="px-4 py-3"><span className="text-[10px] text-slate-500">{new Date(u.last_active).toLocaleDateString()}</span></td>
                    <td className="px-4 py-3">
                      <button className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500 hover:text-white transition-colors">
                        <MoreVertical size={13} />
                      </button>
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
