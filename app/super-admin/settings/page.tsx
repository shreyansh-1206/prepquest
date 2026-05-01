'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Settings, Globe, Shield, Database, Bell, Palette, Mail, Server, Save, ToggleLeft, ToggleRight } from 'lucide-react';

const settingsGroups = [
  {
    title: 'General', icon: Globe, settings: [
      { id: 's1', label: 'Platform Name', type: 'text', value: 'PrepQuest' },
      { id: 's2', label: 'Tagline', type: 'text', value: 'Level Up Your Interview Game' },
      { id: 's3', label: 'Maintenance Mode', type: 'toggle', value: false },
      { id: 's4', label: 'New User Registration', type: 'toggle', value: true },
    ]
  },
  {
    title: 'Security', icon: Shield, settings: [
      { id: 's5', label: 'Two-Factor Auth', type: 'toggle', value: true },
      { id: 's6', label: 'Max Login Attempts', type: 'text', value: '5' },
      { id: 's7', label: 'Session Timeout (min)', type: 'text', value: '60' },
      { id: 's8', label: 'Force SSL', type: 'toggle', value: true },
    ]
  },
  {
    title: 'Notifications', icon: Bell, settings: [
      { id: 's9', label: 'Email Notifications', type: 'toggle', value: true },
      { id: 's10', label: 'Push Notifications', type: 'toggle', value: true },
      { id: 's11', label: 'Weekly Digest', type: 'toggle', value: true },
      { id: 's12', label: 'Admin Alerts', type: 'toggle', value: true },
    ]
  },
  {
    title: 'Infrastructure', icon: Server, settings: [
      { id: 's13', label: 'CDN Provider', type: 'text', value: 'Cloudflare' },
      { id: 's14', label: 'Database', type: 'text', value: 'PostgreSQL (Supabase)' },
      { id: 's15', label: 'Auto Backup', type: 'toggle', value: true },
      { id: 's16', label: 'Backup Frequency', type: 'text', value: 'Daily' },
    ]
  },
];

export default function SuperAdminSettingsPage() {
  const [toggles, setToggles] = useState<Record<string, boolean>>(() => {
    const m: Record<string, boolean> = {};
    settingsGroups.forEach(g => g.settings.forEach(s => { if (s.type === 'toggle') m[s.id] = s.value as boolean; }));
    return m;
  });

  return (
    <AdminLayout role="super_admin">
      <div className="max-w-4xl mx-auto space-y-5">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-xl font-bold flex items-center gap-2"><Settings size={20} className="text-slate-400" /> System Settings</h1>
          <p className="text-sm text-slate-400">Configure platform-wide settings and infrastructure</p>
        </motion.div>

        {settingsGroups.map((group, gi) => {
          const Icon = group.icon;
          return (
            <motion.div key={group.title} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 + gi * 0.05 }}
              className="glass-card p-5">
              <div className="flex items-center gap-2 mb-4">
                <Icon size={16} className="text-amber-400" />
                <h3 className="text-sm font-semibold">{group.title}</h3>
              </div>
              <div className="space-y-3">
                {group.settings.map(setting => (
                  <div key={setting.id} className="flex items-center justify-between py-2 border-b border-white/[0.03] last:border-0">
                    <label className="text-xs text-slate-300">{setting.label}</label>
                    {setting.type === 'toggle' ? (
                      <button onClick={() => setToggles(prev => ({ ...prev, [setting.id]: !prev[setting.id] }))}
                        className="relative">
                        {toggles[setting.id] ? (
                          <ToggleRight size={28} className="text-amber-400" />
                        ) : (
                          <ToggleLeft size={28} className="text-slate-600" />
                        )}
                      </button>
                    ) : (
                      <input type="text" defaultValue={setting.value as string}
                        className="w-48 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white text-right focus:outline-none focus:border-amber-500/30" />
                    )}
                  </div>
                ))}
              </div>
            </motion.div>
          );
        })}

        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-rose-500 rounded-xl text-white text-sm font-medium">
          <Save size={16} /> Save All Settings
        </motion.button>
      </div>
    </AdminLayout>
  );
}
