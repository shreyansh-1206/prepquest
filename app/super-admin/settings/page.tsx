'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import AdminLayout from '@/components/layout/AdminLayout';
import { Settings, Globe, Shield, Bell, Server, Save } from 'lucide-react';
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
      <div className="max-w-4xl mx-auto space-y-6 pb-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2.5 mb-1" style={{ color: 'var(--color-text-primary)', letterSpacing: '-0.03em' }}>
              <Settings size={24} style={{ color: 'var(--color-primary)' }} /> System Settings
            </h1>
            <p className="text-sm" style={{ color: 'var(--color-text-muted)' }}>Configure core platform options, security features, notifications, and hosting</p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', color: 'var(--color-text-secondary)', fontSize: '12px', fontWeight: 600 }}>
            #PQ_KERN_0XFF
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {settingsGroups.map((group, gi) => {
            const Icon = group.icon;
            return (
              <motion.div key={group.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 + gi * 0.05 }}
                className="p-6 space-y-6"
                style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--color-border)', boxShadow: 'var(--shadow-2)' }}
              >
                <div className="flex items-center gap-3 pb-3" style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <div className="w-8 h-8 flex items-center justify-center" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-md)' }}>
                    <Icon size={16} style={{ color: 'var(--color-primary)' }} />
                  </div>
                  <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>{group.title}</h3>
                </div>

                <div className="space-y-4">
                  {group.settings.map(setting => (
                    <div key={setting.id} className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold" style={{ color: 'var(--color-text-secondary)' }}>{setting.label}</label>
                      {setting.type === 'toggle' ? (
                        <div className="flex items-center justify-between p-3" style={{ background: 'var(--color-surface-secondary)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--color-border)' }}>
                          <span className="text-xs font-semibold" style={{ color: toggles[setting.id] ? 'var(--color-success)' : 'var(--color-text-muted)' }}>
                            {toggles[setting.id] ? 'Enabled' : 'Disabled'}
                          </span>
                          <button 
                            onClick={() => setToggles(prev => ({ ...prev, [setting.id]: !prev[setting.id] }))}
                            className="w-10 h-6 rounded-full p-0.5 transition-colors duration-200"
                            style={{ background: toggles[setting.id] ? 'var(--color-success)' : 'var(--color-border)' }}
                          >
                            <motion.div 
                              layout
                              className="w-5 h-5 bg-white rounded-full shadow-md"
                              animate={{ x: toggles[setting.id] ? 16 : 0 }}
                              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                            />
                          </button>
                        </div>
                      ) : (
                        <input type="text" defaultValue={setting.value as string} className="w-full px-4 py-2 text-sm clay-input" />
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>

        <div className="flex justify-end pt-4">
          <button className="btn-primary px-8 py-3 text-sm gap-2">
            <Save size={16} /> Save Settings
          </button>
        </div>
      </div>
    </AdminLayout>
  );
}
