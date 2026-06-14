'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Search, MoreVertical, Users, UserCheck, UserPlus, UserX } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

type StudentProfile = { id: string; email: string; full_name: string; role: string; status: string; level: number; xp: number; last_active: string; };

export default function AdminUsersPage() {
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const supabase = createClient();

  useEffect(() => {
    async function fetchStudents() {
      const { data, error } = await supabase.from('profiles').select('*').eq('role', 'student').order('created_at', { ascending: false });
      if (data && !error) setStudents(data.map(d => ({ ...d, status: 'active' })) as StudentProfile[]);
      setLoading(false);
    }
    fetchStudents();
  }, []);

  const filtered = students.filter(s => s.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) || s.email?.toLowerCase().includes(searchTerm.toLowerCase()));

  const statCards = [
    { label: 'Total Students', value: students.length,  icon: Users,     color: '#6D5DFC' },
    { label: 'Active Today',   value: students.filter(s => new Date(s.last_active).toDateString() === new Date().toDateString()).length, icon: UserCheck, color: '#22C55E' },
    { label: 'New This Week',  value: students.filter(s => (Date.now() - new Date(s.last_active).getTime()) < 7 * 24 * 60 * 60 * 1000).length, icon: UserPlus, color: '#F59E0B' },
    { label: 'Suspended',      value: 0,                icon: UserX,     color: '#EF4444' },
  ];

  return (
    <AdminLayout role="admin">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>Student Management</h1>
          <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>View and manage all registered students</p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <motion.div key={stat.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i }}
                className="p-4" style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-8 h-8 flex items-center justify-center" style={{ background: `${stat.color}12`, borderRadius: 'var(--radius-sm)' }}>
                    <Icon size={15} style={{ color: stat.color }} />
                  </div>
                </div>
                <div className="text-2xl font-bold mb-0.5" style={{ color: 'var(--color-text-primary)' }}>{loading ? '—' : stat.value}</div>
                <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{stat.label}</div>
              </motion.div>
            );
          })}
        </div>

        {/* Table */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 }}
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)', overflow: 'hidden' }}>
          {/* Search bar */}
          <div className="p-4" style={{ borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface-secondary)' }}>
            <div className="relative max-w-sm">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--color-text-muted)' }} />
              <input type="text" placeholder="Search students..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="clay-input pl-9 w-full text-sm py-2" />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  {['Student', 'Status', 'Level', 'XP Points', 'Last Active', ''].map(h => (
                    <th key={h} className="text-left px-5 py-3 text-xs font-semibold" style={{ color: 'var(--color-text-muted)', background: 'var(--color-surface-secondary)' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [...Array(5)].map((_, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--color-border)' }}>
                      {[...Array(6)].map((_, j) => <td key={j} className="px-5 py-4"><div className="skeleton h-4 rounded" /></td>)}
                    </tr>
                  ))
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-12 text-sm" style={{ color: 'var(--color-text-muted)' }}>No students found.</td></tr>
                ) : filtered.map((u, i) => (
                  <motion.tr key={u.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.03 * i }}
                    style={{ borderBottom: '1px solid var(--color-border)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 flex-shrink-0 flex items-center justify-center text-sm font-bold text-white" style={{ background: 'linear-gradient(135deg, var(--color-primary), var(--color-accent))', borderRadius: 'var(--radius-full)' }}>
                          {u.full_name?.charAt(0)?.toUpperCase() ?? 'U'}
                        </div>
                        <div>
                          <div className="text-sm font-medium" style={{ color: 'var(--color-text-primary)' }}>{u.full_name || 'Anonymous'}</div>
                          <div className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-xs font-medium px-2.5 py-1 capitalize" style={{ background: u.status === 'active' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)', color: u.status === 'active' ? 'var(--color-success)' : 'var(--color-danger)', borderRadius: 'var(--radius-full)' }}>
                        {u.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-xs font-medium px-2.5 py-1" style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)', borderRadius: 'var(--radius-full)' }}>
                        Lv {u.level || 1}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-sm font-semibold" style={{ color: 'var(--color-primary)' }}>{(u.xp || 0).toLocaleString()} XP</td>
                    <td className="px-5 py-4 text-sm" style={{ color: 'var(--color-text-muted)' }}>{u.last_active ? new Date(u.last_active).toLocaleDateString() : '—'}</td>
                    <td className="px-5 py-4">
                      <button className="p-2 transition-colors" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-text-muted)' }}
                        onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                        <MoreVertical size={15} />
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
