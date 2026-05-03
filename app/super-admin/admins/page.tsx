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
  }, [supabase]);

  const rolePermissions: Record<string, string[]> = {
    student: ['view_dashboard', 'take_quiz', 'view_practice'],
    admin: ['view_dashboard', 'take_quiz', 'view_practice', 'manage_questions', 'manage_quizzes', 'view_analytics', 'moderate_content'],
    super_admin: ['view_dashboard', 'take_quiz', 'view_practice', 'manage_questions', 'manage_quizzes', 'view_analytics', 'moderate_content', 'manage_admins', 'manage_roles', 'system_settings'],
  };

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-5xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold flex items-center gap-2"><Shield size={20} className="text-cyan-400" /> Admin Management</h1>
          <p className="text-sm text-slate-400">Manage administrator roles and permissions</p>
        </motion.div>

        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-rose-500 rounded-xl text-white text-xs font-medium">
          <Plus size={14} /> Invite New Admin
        </motion.button>

        {loading ? (
          <div className="flex justify-center p-12"><Loader2 className="animate-spin text-purple-500" size={32} /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {admins.map((admin, i) => (
              <motion.div key={admin.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="glass-card p-5">
                <div className="flex items-start gap-3 mb-4">
                  <div className={`w-12 h-12 rounded-xl ${admin.role === 'super_admin' ? 'bg-amber-500/15' : 'bg-cyan-500/15'} flex items-center justify-center text-xl font-bold text-white`}>
                    {admin.full_name?.[0] || '?'}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold">{admin.full_name || 'Staff User'}</h3>
                      <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-bold ${
                        admin.role === 'super_admin' ? 'bg-amber-500/15 text-amber-400' : 'bg-cyan-500/15 text-cyan-400'
                      }`}>{admin.role?.replace('_', ' ').toUpperCase()}</span>
                    </div>
                    <p className="text-[10px] text-slate-500">Member since {new Date(admin.created_at).toLocaleDateString()}</p>
                  </div>
                  <button className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500"><Settings size={14} /></button>
                </div>

                <div className="text-[9px] text-slate-500 mb-1.5 uppercase">Permissions</div>
                <div className="flex flex-wrap gap-1.5">
                  {(rolePermissions[admin.role || 'admin'] || []).slice(0, 5).map(perm => (
                    <span key={perm} className="text-[8px] px-2 py-0.5 bg-white/5 rounded-full text-slate-400">{perm.replace(/_/g, ' ')}</span>
                  ))}
                  {(rolePermissions[admin.role || 'admin'] || []).length > 5 && (
                    <span className="text-[8px] px-2 py-0.5 bg-white/5 rounded-full text-slate-400">...</span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Role Permissions Matrix */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="glass-card p-5">
          <h3 className="text-sm font-semibold mb-3">Role Permissions Matrix</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-3 py-2 text-[10px] text-slate-500">Permission</th>
                  <th className="text-center px-3 py-2 text-[10px] text-slate-500">Student</th>
                  <th className="text-center px-3 py-2 text-[10px] text-slate-500">Admin</th>
                  <th className="text-center px-3 py-2 text-[10px] text-slate-500">Super Admin</th>
                </tr>
              </thead>
              <tbody>
                {[
                  'view_dashboard', 'take_quiz', 'view_practice', 'manage_questions', 'manage_quizzes', 'view_analytics', 'moderate_content', 'manage_admins', 'manage_roles', 'system_settings',
                ].map(perm => (
                  <tr key={perm} className="border-b border-white/[0.03]">
                    <td className="px-3 py-2 text-slate-400">{perm.replace(/_/g, ' ')}</td>
                    <td className="px-3 py-2 text-center">
                      {rolePermissions.student.includes(perm) ? <Check size={14} className="text-emerald-400 mx-auto" /> : <X size={14} className="text-slate-700 mx-auto" />}
                    </td>
                    <td className="px-3 py-2 text-center">
                      {rolePermissions.admin.includes(perm) ? <Check size={14} className="text-cyan-400 mx-auto" /> : <X size={14} className="text-slate-700 mx-auto" />}
                    </td>
                    <td className="px-3 py-2 text-center">
                      {rolePermissions.super_admin.includes(perm) ? <Check size={14} className="text-amber-400 mx-auto" /> : <X size={14} className="text-slate-700 mx-auto" />}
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
