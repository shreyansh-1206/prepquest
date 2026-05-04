'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Settings, Globe, Shield, Database, Bell, Palette, Mail, Server, Save, ToggleLeft, ToggleRight } from 'lucide-react';
import { cn } from '@/lib/cn';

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
      <div className="max-w-4xl mx-auto space-y-6 pb-12">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold font-display text-black flex items-center gap-2">
            <Settings size={28} strokeWidth={3} className="text-black" /> System Settings
          </h1>
          <p className="text-sm font-bold font-mono text-black/60 mt-1 uppercase tracking-tight">Configure platform-wide settings and infrastructure</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {settingsGroups.map((group, gi) => {
            const Icon = group.icon;
            return (
              <motion.div key={group.title} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + gi * 0.05 }}
                className="bg-white border-4 border-black p-6 shadow-[8px_8px_0px_#111111]">
                <div className="flex items-center gap-3 mb-6 border-b-4 border-black pb-3 -mx-6 px-6 bg-black/5">
                  <div className="p-1.5 border-2 border-black bg-white shadow-[2px_2px_0px_#111111]">
                    <Icon size={18} strokeWidth={3} className="text-black" />
                  </div>
                  <h3 className="text-base font-black text-black uppercase tracking-widest">{group.title}</h3>
                </div>
                <div className="space-y-4">
                  {group.settings.map(setting => (
                    <div key={setting.id} className="flex flex-col gap-2 py-1">
                      <label className="text-[10px] font-black text-black uppercase tracking-widest font-mono">{setting.label}</label>
                      {setting.type === 'toggle' ? (
                        <button 
                          onClick={() => setToggles(prev => ({ ...prev, [setting.id]: !prev[setting.id] }))}
                          className={cn(
                            "w-12 h-6 border-2 border-black p-0.5 transition-all relative shadow-[2px_2px_0px_#111111] active:shadow-none active:translate-x-[1px] active:translate-y-[1px]",
                            toggles[setting.id] ? "bg-[var(--primary)]" : "bg-black/10"
                          )}
                        >
                          <motion.div 
                            animate={{ x: toggles[setting.id] ? 24 : 0 }}
                            className="w-4 h-4 bg-black border-2 border-black shadow-[1px_1px_0px_rgba(255,255,255,0.3)]"
                          />
                        </button>
                      ) : (
                        <input type="text" defaultValue={setting.value as string}
                          className="w-full px-4 py-2 bg-white border-2 border-black rounded-none text-sm font-bold text-black focus:shadow-[4px_4px_0px_#111111] transition-all outline-none" />
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="flex justify-end pt-4">
          <motion.button 
            whileHover={{ scale: 1.02, y: -2 }} 
            whileTap={{ scale: 0.98 }}
            className="flex items-center gap-2 px-8 py-4 bg-[var(--primary)] border-4 border-black rounded-none text-black text-base font-black shadow-[8px_8px_0px_#111111] hover:shadow-none hover:translate-x-[4px] hover:translate-y-[4px] transition-all uppercase tracking-widest"
          >
            <Save size={20} strokeWidth={3} /> Save All Settings
          </motion.button>
        </div>
      </div>
    </AdminLayout>
  );
}
