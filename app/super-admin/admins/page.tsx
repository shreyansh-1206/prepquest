'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { Shield, Plus, Check, X, Settings, Loader2 } from 'lucide-react';
import type { Profile } from '@/lib/supabase/types';

export default function AdminManagementPage() {
  const supabase = createClient();
  const [admins, setAdmins] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAdmins() {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .in('role', ['admin', 'super_admin'])
        .order('role', { ascending: false });
      
      if (data) {
        setAdmins(data as unknown as Profile[]);
      }
      setLoading(false);
    }
    loadAdmins();
  }, []);

  const rolePermissions: Record<string, string[]> = {
    student: ['view_dashboard', 'take_quiz', 'view_practice'],
    admin: ['view_dashboard', 'take_quiz', 'view_practice', 'manage_questions', 'manage_quizzes', 'view_analytics', 'moderate_content'],
    super_admin: ['view_dashboard', 'take_quiz', 'view_practice', 'manage_questions', 'manage_quizzes', 'view_analytics', 'moderate_content', 'manage_admins', 'manage_roles', 'system_settings'],
  };

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <Shield size={24} style={{ color: 'var(--color-primary)' }} /> Administrator Staff
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Manage staff permissions, view system operations, and invite team members</p>
          </div>
          <button className="btn-primary px-5 py-2.5 text-xs gap-1.5">
            <Plus size={16} /> Invite Admin
          </button>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin" size={28} style={{ color: 'var(--color-primary)' }} />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {admins.map((admin, i) => (
              <motion.div key={admin.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + i * 0.05 }}
                className="p-6 space-y-4"
                style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}
              >
                <div className="flex items-start gap-4 pb-4" style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <div className="w-16 h-16 flex items-center justify-center text-xl font-bold text-white"
                    style={{
                      background: admin.role === 'super_admin' ? 'linear-gradient(135deg, #8B5CF6, #EC4899)' : 'linear-gradient(135deg, var(--color-primary), var(--color-accent))',
                      borderRadius: 'var(--radius-full)'
                    }}>
                    {admin.full_name?.[0] || '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold truncate" style={{ color: 'var(--color-text-primary)' }}>{admin.full_name || 'Staff User'}</h3>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 mt-1 inline-block"
                      style={{
                        background: admin.role === 'super_admin' ? 'rgba(139,92,246,0.1)' : 'var(--color-primary-subtle)',
                        color: admin.role === 'super_admin' ? '#8B5CF6' : 'var(--color-primary)',
                        borderRadius: 'var(--radius-full)'
                      }}>{admin.role?.replace('_', ' ')}</span>
                    <p className="text-[10px] mt-2" style={{ color: 'var(--color-text-muted)' }}>Joined {new Date(admin.created_at).toLocaleDateString()}</p>
                  </div>
                  <button className="p-2 transition-colors" style={{ borderRadius: 'var(--radius-sm)', color: 'var(--color-text-muted)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <Settings size={15} />
                  </button>
                </div>

                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider mb-2.5" style={{ color: 'var(--color-text-muted)' }}>Current Permissions</div>
                  <div className="flex flex-wrap gap-1.5">
                    {(rolePermissions[admin.role || 'admin'] || []).slice(0, 5).map(perm => (
                      <span key={perm} className="text-[9px] font-semibold px-2 py-0.5 capitalize"
                        style={{ background: 'var(--color-surface-secondary)', color: 'var(--color-text-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)' }}>
                        {perm.replace(/_/g, ' ')}
                      </span>
                    ))}
                    {(rolePermissions[admin.role || 'admin'] || []).length > 5 && (
                      <span className="text-[9px] font-bold px-2 py-0.5"
                        style={{ background: 'var(--color-primary-subtle)', color: 'var(--color-primary)', borderRadius: 'var(--radius-md)' }}>
                        +{ (rolePermissions[admin.role || 'admin'] || []).length - 5 } more
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Role Permissions Matrix */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
          style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)', overflow: 'hidden' }}>
          
          <div className="p-4 flex items-center justify-between" style={{ borderBottom: '1px solid var(--color-border)', background: 'var(--color-surface-secondary)' }}>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Permissions Registry Matrix</h3>
            <span className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Default Roles Config</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <th className="text-left px-5 py-3 text-xs font-semibold" style={{ color: 'var(--color-text-muted)', background: 'var(--color-surface-secondary)' }}>Permission / Module</th>
                  <th className="text-center px-5 py-3 text-xs font-semibold" style={{ color: 'var(--color-text-muted)', background: 'var(--color-surface-secondary)' }}>Student</th>
                  <th className="text-center px-5 py-3 text-xs font-semibold" style={{ color: 'var(--color-text-muted)', background: 'var(--color-surface-secondary)' }}>Admin</th>
                  <th className="text-center px-5 py-3 text-xs font-semibold" style={{ color: 'var(--color-text-muted)', background: 'var(--color-surface-secondary)' }}>Super Admin</th>
                </tr>
              </thead>
              <tbody>
                {[
                  'view_dashboard', 'take_quiz', 'view_practice', 'manage_questions', 'manage_quizzes', 'view_analytics', 'moderate_content', 'manage_admins', 'manage_roles', 'system_settings',
                ].map(perm => (
                  <tr key={perm} style={{ borderBottom: '1px solid var(--color-border)' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--color-surface-secondary)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td className="px-5 py-3.5 text-xs font-semibold capitalize" style={{ color: 'var(--color-text-primary)' }}>{perm.replace(/_/g, ' ')}</td>
                    <td className="px-5 py-3.5 text-center">
                      {rolePermissions.student.includes(perm) ? <Check size={16} className="mx-auto" style={{ color: 'var(--color-success)' }} /> : <X size={15} className="mx-auto" style={{ color: 'var(--color-text-muted)', opacity: 0.3 }} />}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      {rolePermissions.admin.includes(perm) ? <Check size={16} className="mx-auto" style={{ color: 'var(--color-success)' }} /> : <X size={15} className="mx-auto" style={{ color: 'var(--color-text-muted)', opacity: 0.3 }} />}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      {rolePermissions.super_admin.includes(perm) ? <Check size={16} className="mx-auto" style={{ color: 'var(--color-success)' }} /> : <X size={15} className="mx-auto" style={{ color: 'var(--color-text-muted)', opacity: 0.3 }} />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </AdminLayout>
  );
}
