'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Search, MoreVertical, Shield, ShieldAlert, User as UserIcon, Users } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/cn';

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
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-4xl font-black uppercase tracking-tighter text-black flex items-center gap-3">
            <Users size={32} strokeWidth={4} /> Student Management
          </h1>
          <p className="text-xs font-black font-mono text-black/40 mt-2 uppercase tracking-widest bg-black/5 inline-block px-3 py-1 border-2 border-black">Database: Real-time student index</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Total Students', value: students.length, color: '#b68cf2' },
            { label: 'Active Today', value: students.filter(s => new Date(s.last_active).toDateString() === new Date().toDateString()).length, color: '#d1ff4d' },
            { label: 'New This Week', value: students.filter(s => (Date.now() - new Date(s.last_active).getTime()) < 7 * 24 * 60 * 60 * 1000).length, color: '#ffda4d' },
            { label: 'Suspended', value: '0', color: '#ff6b6b' },
          ].map((stat, i) => (
            <motion.div key={stat.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + i * 0.04 }} 
              className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[10px_10px_0px_#111111] transition-all group">
              <div className="text-4xl font-black font-mono text-black mb-1" style={{ color: stat.color }}>{stat.value}</div>
              <div className="text-[10px] text-black font-black uppercase tracking-widest font-mono opacity-40 group-hover:opacity-100 transition-opacity">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* User Table Container */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
          className="bg-white border-4 border-black shadow-[8px_8px_0px_#111111] overflow-hidden">
          <div className="p-6 border-b-4 border-black bg-black/5">
            <div className="relative max-w-md">
              <Search size={18} strokeWidth={4} className="absolute left-4 top-1/2 -translate-y-1/2 text-black" />
              <input type="text" placeholder="SEARCH STUDENTS..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-6 py-4 bg-white border-4 border-black text-xs font-black uppercase tracking-widest placeholder:text-black/30 focus:outline-none focus:bg-[var(--primary)] shadow-[4px_4px_0px_#000] focus:shadow-none transition-all" />
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-black border-collapse">
              <thead>
                <tr className="bg-black text-white text-[10px] font-black uppercase tracking-widest">
                  <th className="text-left px-6 py-4 border-r-2 border-white/20">Student</th>
                  <th className="text-left px-6 py-4 border-r-2 border-white/20">Status</th>
                  <th className="text-left px-6 py-4 border-r-2 border-white/20">Level</th>
                  <th className="text-left px-6 py-4 border-r-2 border-white/20">XP Points</th>
                  <th className="text-left px-6 py-4 border-r-2 border-white/20">Last Active</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>
              <tbody className="font-black font-mono">
                {loading ? (
                  <tr><td colSpan={6} className="text-center py-16 uppercase tracking-widest text-black/40 animate-pulse">Fetching global directory...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-16 uppercase tracking-widest text-black/40">No records found.</td></tr>
                ) : filtered.map((u, i) => (
                  <motion.tr key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.05 * i }}
                    className="border-b-4 border-black hover:bg-black/5 transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 border-4 border-black bg-[var(--primary)] flex items-center justify-center text-xl shadow-[3px_3px_0px_#000] rotate-[-3deg] group-hover:rotate-0 transition-transform">{u.full_name?.charAt(0) ?? 'U'}</div>
                        <div>
                          <div className="font-black uppercase tracking-tight text-sm">{u.full_name || 'Anonymous'}</div>
                          <div className="text-[10px] text-black/40 uppercase tracking-widest mt-0.5">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={cn(
                        "text-[10px] px-3 py-1 border-2 border-black font-black uppercase tracking-widest shadow-[2px_2px_0px_#000]",
                        u.status === 'active' ? 'bg-[var(--primary)] text-black' :
                        u.status === 'suspended' ? 'bg-[#ff6b6b] text-white' : 'bg-[#ffda4d] text-black'
                      )}>{u.status}</span>
                    </td>
                    <td className="px-6 py-5"><span className="bg-black/5 border-2 border-black px-2 py-1 text-black">Lvl {u.level || 1}</span></td>
                    <td className="px-6 py-5"><span className="text-purple-600 underline decoration-2 underline-offset-4">{u.xp ? u.xp.toLocaleString() : '0'} XP</span></td>
                    <td className="px-6 py-5 text-black/60">{new Date(u.last_active).toLocaleDateString()}</td>
                    <td className="px-6 py-5 text-center">
                      <button className="w-10 h-10 border-4 border-black bg-white flex items-center justify-center hover:bg-black hover:text-white shadow-[3px_3px_0px_#000] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all">
                        <MoreVertical size={18} strokeWidth={4} />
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
