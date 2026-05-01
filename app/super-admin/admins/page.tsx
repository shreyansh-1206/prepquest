'use client';

import React from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { adminUsers, rolePermissions } from '@/lib/mock-data/admin';
import { Shield, ShieldAlert, Plus, Check, X, Settings } from 'lucide-react';

export default function AdminManagementPage() {
  const admins = adminUsers.filter(u => u.role === 'admin' || u.role === 'super_admin');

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

        {/* Admin Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {admins.map((admin, i) => (
            <motion.div key={admin.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className="glass-card p-5">
              <div className="flex items-start gap-3 mb-4">
                <div className={`w-12 h-12 rounded-xl ${admin.role === 'super_admin' ? 'bg-amber-500/15' : 'bg-cyan-500/15'} flex items-center justify-center text-2xl`}>
                  {admin.avatar}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold">{admin.name}</h3>
                    <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-bold ${
                      admin.role === 'super_admin' ? 'bg-amber-500/15 text-amber-400' : 'bg-cyan-500/15 text-cyan-400'
                    }`}>{admin.role.replace('_', ' ').toUpperCase()}</span>
                  </div>
                  <p className="text-[10px] text-slate-500">{admin.email}</p>
                  <p className="text-[9px] text-slate-600 mt-0.5">Last active: {admin.lastActive}</p>
                </div>
                <button className="p-1.5 rounded-lg hover:bg-white/5 text-slate-500"><Settings size={14} /></button>
              </div>

              <div className="text-[9px] text-slate-500 mb-1.5">PERMISSIONS</div>
              <div className="flex flex-wrap gap-1.5">
                {rolePermissions[admin.role].map(perm => (
                  <span key={perm} className="text-[8px] px-2 py-0.5 bg-white/5 rounded-full text-slate-400">{perm.replace('_', ' ')}</span>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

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
                  'view_dashboard', 'take_quiz', 'view_practice', 'use_store', 'use_community',
                  'manage_questions', 'manage_quizzes', 'view_analytics', 'moderate_content',
                  'manage_admins', 'manage_roles', 'view_revenue', 'manage_subscriptions', 'system_settings',
                ].map(perm => (
                  <tr key={perm} className="border-b border-white/[0.03]">
                    <td className="px-3 py-2 text-slate-400">{perm.replace(/_/g, ' ')}</td>
                    <td className="px-3 py-2 text-center">
                      {rolePermissions.student.includes(perm) ? <Check size={14} className="text-emerald-400 mx-auto" /> : <X size={14} className="text-slate-700 mx-auto" />}
                    </td>
                    <td className="px-3 py-2 text-center">
                      {rolePermissions.admin.includes(perm) || rolePermissions.student.includes(perm) ? <Check size={14} className="text-cyan-400 mx-auto" /> : <X size={14} className="text-slate-700 mx-auto" />}
                    </td>
                    <td className="px-3 py-2 text-center"><Check size={14} className="text-amber-400 mx-auto" /></td>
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
