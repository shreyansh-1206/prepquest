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
      { id: 's2', label: 'Tagline', type: 'text', value: 'Level Up Your Recruitment Game' },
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
      <div className="max-w-4xl mx-auto space-y-12 pb-12">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b-8 border-black pb-8">
          <div>
            <h1 className="text-5xl font-black font-display text-black flex items-center gap-4 uppercase tracking-tighter leading-none">
              <Settings size={48} strokeWidth={4} className="text-black" /> System Settings
            </h1>
            <p className="text-xs font-black font-mono text-black/40 mt-3 uppercase tracking-[0.2em] bg-black/5 inline-block px-4 py-2 border-4 border-black shadow-[4px_4px_0px_#000]">Global Configuration & Environment Variables</p>
          </div>
          <div className="flex gap-4">
             <div className="bg-black text-[var(--primary)] border-4 border-black px-6 py-4 shadow-[6px_6px_0px_#000] flex flex-col justify-center">
                <span className="text-[10px] font-black uppercase text-white/40 leading-none mb-1">Hash</span>
                <span className="text-xs font-black uppercase text-white leading-none font-mono">#PQ_KERN_0XFF</span>
             </div>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {settingsGroups.map((group, gi) => {
            const Icon = group.icon;
            return (
              <motion.div key={group.title} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + gi * 0.05 }}
                className="bg-white border-4 border-black p-8 shadow-[12px_12px_0px_#111111] hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[14px_14px_0px_#111111] transition-all">
                <div className="flex items-center gap-4 mb-8 border-b-4 border-black pb-4 -mx-8 px-8 bg-black text-white">
                  <div className="p-2 border-4 border-black bg-white shadow-[4px_4px_0px_var(--primary)]">
                    <Icon size={24} strokeWidth={4} className="text-black" />
                  </div>
                  <h3 className="text-xl font-black uppercase tracking-[0.2em]">{group.title}</h3>
                </div>
                <div className="space-y-6">
                  {group.settings.map(setting => (
                    <div key={setting.id} className="flex flex-col gap-3 py-2 border-b-2 border-black/5 last:border-none">
                      <label className="text-[11px] font-black text-black/40 uppercase tracking-widest font-mono ml-1">{setting.label}</label>
                      {setting.type === 'toggle' ? (
                        <div className="flex items-center justify-between">
                           <button 
                             onClick={() => setToggles(prev => ({ ...prev, [setting.id]: !prev[setting.id] }))}
                             className={cn(
                               "w-20 h-10 border-4 border-black p-1 transition-all relative shadow-[6px_6px_0px_#000] active:shadow-none active:translate-x-[2px] active:translate-y-[2px]",
                               toggles[setting.id] ? "bg-[var(--primary)]" : "bg-black/10"
                             )}
                           >
                             <motion.div 
                               animate={{ x: toggles[setting.id] ? 40 : 0 }}
                               className="w-8 h-full bg-black border-4 border-black shadow-[2px_2px_0px_rgba(255,255,255,0.4)]"
                             />
                           </button>
                           <span className={cn(
                             "text-[10px] font-black uppercase tracking-widest px-3 py-1 border-2 border-black",
                             toggles[setting.id] ? "bg-black text-[var(--primary)]" : "bg-black/5 text-black/40"
                           )}>
                             {toggles[setting.id] ? "ENABLED" : "DISABLED"}
                           </span>
                        </div>
                      ) : (
                        <input type="text" defaultValue={setting.value as string}
                          className="w-full px-6 py-4 bg-white border-4 border-black text-xs font-black text-black uppercase tracking-widest focus:bg-black focus:text-white transition-all outline-none shadow-[4px_4px_0px_#000] focus:shadow-none" />
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="flex justify-end pt-8">
          <motion.button 
            whileHover={{ scale: 1.05, y: -4 }} 
            whileTap={{ scale: 0.95 }}
            className="flex items-center gap-4 px-12 py-6 bg-black text-[var(--primary)] border-4 border-black text-lg font-black shadow-[12px_12px_0px_#111111] hover:shadow-none hover:translate-x-[6px] hover:translate-y-[6px] transition-all uppercase tracking-[0.25em]"
          >
            <Save size={28} strokeWidth={4} /> SAVE ALL CHANGES
          </motion.button>
        </div>
      </div>
    </AdminLayout>
  );
}
