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
      <div className="max-w-5xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold font-display text-black flex items-center gap-2">
            <Shield size={28} strokeWidth={3} className="text-black" /> Admin Management
          </h1>
          <p className="text-sm font-bold font-mono text-black/60 mt-1">Manage administrator roles and permissions</p>
        </motion.div>

        <motion.button 
          whileHover={{ scale: 1.02, y: -2 }} 
          whileTap={{ scale: 0.98 }}
          className="flex items-center gap-2 px-6 py-3 bg-[var(--primary)] border-2 border-black rounded-none text-black text-sm font-black shadow-[4px_4px_0px_#111111] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px] transition-all"
        >
          <Plus size={18} strokeWidth={3} /> Invite New Admin
        </motion.button>

        {loading ? (
          <div className="flex justify-center p-12"><Loader2 className="animate-spin text-black" size={40} /></div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {admins.map((admin, i) => (
              <motion.div key={admin.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="bg-white border-2 border-black p-6 shadow-[8px_8px_0px_#111111] relative group transition-all"
              >
                <div className="flex items-start gap-4 mb-5">
                  <div className={`w-14 h-14 border-2 border-black shadow-[3px_3px_0px_#111111] ${admin.role === 'super_admin' ? 'bg-[var(--primary)]' : 'bg-[var(--secondary)]'} flex items-center justify-center text-2xl font-black text-black`}>
                    {admin.full_name?.[0] || '?'}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-base font-bold font-display text-black">{admin.full_name || 'Staff User'}</h3>
                      <span className={`text-[9px] px-2 py-0.5 border-2 border-black font-black uppercase tracking-widest ${
                        admin.role === 'super_admin' ? 'bg-black text-[var(--primary)]' : 'bg-black text-[var(--secondary)]'
                      }`}>{admin.role?.replace('_', ' ')}</span>
                    </div>
                    <p className="text-xs font-bold font-mono text-black/60 mt-1">Member since {new Date(admin.created_at).toLocaleDateString()}</p>
                  </div>
                  <button className="p-2 border-2 border-black bg-white hover:bg-black hover:text-white transition-all shadow-[2px_2px_0px_#111111] active:shadow-none"><Settings size={16} strokeWidth={3} /></button>
                </div>

                <div className="text-[10px] font-black text-black/60 mb-2 uppercase tracking-widest font-mono">PERMISSIONS</div>
                <div className="flex flex-wrap gap-2">
                  {(rolePermissions[admin.role || 'admin'] || []).slice(0, 5).map(perm => (
                    <span key={perm} className="text-[9px] px-2 py-1 bg-black/5 border border-black font-bold text-black uppercase">{perm.replace(/_/g, ' ')}</span>
                  ))}
                  {(rolePermissions[admin.role || 'admin'] || []).length > 5 && (
                    <span className="text-[9px] px-2 py-1 bg-black/5 border border-black font-bold text-black uppercase">...</span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Role Permissions Matrix */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white border-4 border-black shadow-[8px_8px_0px_#111111] overflow-hidden">
          <div className="p-4 border-b-4 border-black bg-black/5">
            <h3 className="text-base font-bold text-black uppercase tracking-tight">Role Permissions Matrix</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-black">
              <thead>
                <tr className="border-b-2 border-black bg-black/5">
                  <th className="text-left px-4 py-4 text-[10px] font-black uppercase tracking-widest font-mono">Permission</th>
                  <th className="text-center px-4 py-4 text-[10px] font-black uppercase tracking-widest font-mono">Student</th>
                  <th className="text-center px-4 py-4 text-[10px] font-black uppercase tracking-widest font-mono">Admin</th>
                  <th className="text-center px-4 py-4 text-[10px] font-black uppercase tracking-widest font-mono">Super Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-black/5">
                {[
                  'view_dashboard', 'take_quiz', 'view_practice', 'manage_questions', 'manage_quizzes', 'view_analytics', 'moderate_content', 'manage_admins', 'manage_roles', 'system_settings',
                ].map(perm => (
                  <tr key={perm} className="hover:bg-[var(--primary)]/10 transition-colors">
                    <td className="px-4 py-3 font-bold font-mono text-black/80">{perm.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3 text-center">
                      {rolePermissions.student.includes(perm) ? <Check size={18} strokeWidth={4} className="text-green-600 mx-auto" /> : <X size={18} strokeWidth={4} className="text-black/10 mx-auto" />}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {rolePermissions.admin.includes(perm) ? <Check size={18} strokeWidth={4} className="text-green-600 mx-auto" /> : <X size={18} strokeWidth={4} className="text-black/10 mx-auto" />}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {rolePermissions.super_admin.includes(perm) ? <Check size={18} strokeWidth={4} className="text-green-600 mx-auto" /> : <X size={18} strokeWidth={4} className="text-black/10 mx-auto" />}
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
