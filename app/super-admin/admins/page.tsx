'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/cn';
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
      <div className="max-w-5xl mx-auto space-y-10">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b-8 border-black pb-8">
          <div>
            <h1 className="text-5xl font-black font-display text-black flex items-center gap-4 uppercase tracking-tighter leading-none">
              <Shield size={48} strokeWidth={4} className="text-black" /> Personnel clearance
            </h1>
            <p className="text-xs font-black font-mono text-black/40 mt-3 uppercase tracking-[0.2em] bg-black/5 inline-block px-4 py-2 border-4 border-black">Access Authorization Terminal [ROOT]</p>
          </div>
          <motion.button 
            whileHover={{ scale: 1.05, y: -2 }} 
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-3 px-8 py-5 bg-[var(--primary)] border-4 border-black text-black text-sm font-black shadow-[8px_8px_0px_#000] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all uppercase tracking-widest"
          >
            <Plus size={20} strokeWidth={4} /> Grant clearance
          </motion.button>
        </motion.div>

        {loading ? (
          <div className="flex flex-col items-center justify-center p-32 space-y-6">
            <Loader2 className="animate-spin text-black" size={64} strokeWidth={4} />
            <span className="text-xs font-black font-mono uppercase tracking-widest">Scanning Network...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            {admins.map((admin, i) => (
              <motion.div key={admin.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.05 }}
                className="bg-white border-4 border-black p-8 shadow-[12px_12px_0px_#111111] relative group transition-all hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[14px_14px_0px_#111111]"
              >
                <div className="flex items-start gap-6 mb-8 border-b-4 border-black pb-6">
                  <div className={`w-20 h-20 border-4 border-black shadow-[6px_6px_0px_#111111] ${admin.role === 'super_admin' ? 'bg-[#b68cf2]' : 'bg-[#ffda4d]'} flex items-center justify-center text-4xl font-black text-black rotate-[-2deg]`}>
                    {admin.full_name?.[0] || '?'}
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-col gap-2">
                      <h3 className="text-xl font-black font-display text-black uppercase tracking-tight leading-none">{admin.full_name || 'Staff User'}</h3>
                      <span className={`text-[10px] px-3 py-1 border-4 border-black font-black uppercase tracking-widest inline-block self-start shadow-[3px_3px_0px_#000] ${
                        admin.role === 'super_admin' ? 'bg-black text-[#b68cf2]' : 'bg-black text-[#ffda4d]'
                      }`}>{admin.role?.replace('_', ' ')}</span>
                    </div>
                    <p className="text-[10px] font-black font-mono text-black/40 mt-3 uppercase tracking-widest">Active since {new Date(admin.created_at).toLocaleDateString()}</p>
                  </div>
                  <button className="p-3 border-4 border-black bg-white hover:bg-black hover:text-white transition-all shadow-[4px_4px_0px_#111111] active:shadow-none"><Settings size={20} strokeWidth={4} /></button>
                </div>

                <div className="text-[10px] font-black text-black/40 mb-4 uppercase tracking-[0.2em] font-mono border-l-4 border-black pl-3">Privilege list</div>
                <div className="flex flex-wrap gap-3">
                  {(rolePermissions[admin.role || 'admin'] || []).slice(0, 6).map(perm => (
                    <span key={perm} className="text-[9px] px-2 py-1 bg-black/5 border-2 border-black font-black text-black uppercase tracking-widest">{perm.replace(/_/g, ' ')}</span>
                  ))}
                  {(rolePermissions[admin.role || 'admin'] || []).length > 6 && (
                    <span className="text-[9px] px-2 py-1 bg-black text-white border-2 border-black font-black uppercase tracking-widest">+{ (rolePermissions[admin.role || 'admin'] || []).length - 6 } more</span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Role Permissions Matrix */}
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white border-4 border-black shadow-[16px_16px_0px_#111111] overflow-hidden">
          <div className="p-6 border-b-4 border-black bg-black text-white flex items-center justify-between">
            <h3 className="text-xl font-black uppercase tracking-widest">Authorization Matrix</h3>
            <div className="text-[10px] font-black font-mono text-white/40 uppercase">System Integrity: 100%</div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-black border-collapse">
              <thead>
                <tr className="border-b-4 border-black bg-black/5">
                  <th className="text-left px-8 py-6 text-[12px] font-black uppercase tracking-[0.2em] font-mono border-r-4 border-black">Permission Node</th>
                  <th className="text-center px-6 py-6 text-[12px] font-black uppercase tracking-[0.2em] font-mono border-r-4 border-black bg-[#d1ff4d]/20">Student</th>
                  <th className="text-center px-6 py-6 text-[12px] font-black uppercase tracking-[0.2em] font-mono border-r-4 border-black bg-[#ffda4d]/20">Admin</th>
                  <th className="text-center px-6 py-6 text-[12px] font-black uppercase tracking-[0.2em] font-mono bg-[#b68cf2]/20">S-Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y-4 divide-black">
                {[
                  'view_dashboard', 'take_quiz', 'view_practice', 'manage_questions', 'manage_quizzes', 'view_analytics', 'moderate_content', 'manage_admins', 'manage_roles', 'system_settings',
                ].map(perm => (
                  <tr key={perm} className="hover:bg-black hover:text-white transition-colors group">
                    <td className="px-8 py-5 font-black font-mono uppercase tracking-tighter border-r-4 border-black group-hover:border-white transition-colors">{perm.replace(/_/g, ' ')}</td>
                    <td className="px-6 py-5 text-center border-r-4 border-black group-hover:border-white transition-colors">
                      {rolePermissions.student.includes(perm) ? <div className="w-6 h-6 bg-[#d1ff4d] border-2 border-black mx-auto rotate-45 group-hover:border-white" /> : <X size={20} strokeWidth={4} className="text-black/10 mx-auto" />}
                    </td>
                    <td className="px-6 py-5 text-center border-r-4 border-black group-hover:border-white transition-colors">
                      {rolePermissions.admin.includes(perm) ? <div className="w-6 h-6 bg-[#ffda4d] border-2 border-black mx-auto rotate-45 group-hover:border-white" /> : <X size={20} strokeWidth={4} className="text-black/10 mx-auto" />}
                    </td>
                    <td className="px-6 py-5 text-center transition-colors">
                      {rolePermissions.super_admin.includes(perm) ? <div className="w-6 h-6 bg-[#b68cf2] border-2 border-black mx-auto rotate-45 group-hover:border-white" /> : <X size={20} strokeWidth={4} className="text-black/10 mx-auto" />}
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
