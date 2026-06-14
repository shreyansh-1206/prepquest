'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { companyProgress } from '@/lib/mock-data/dashboard';
import { ChevronRight, Building2 } from 'lucide-react';
import Link from 'next/link';

export default function CompanyTracker() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.25, duration: 0.5 }}
      style={{
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-2)',
        padding: '24px',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 flex items-center justify-center" style={{ background: 'var(--color-primary-subtle)', borderRadius: 'var(--radius-sm)' }}>
            <Building2 size={16} style={{ color: 'var(--color-primary)' }} />
          </div>
          <div>
            <h3 className="text-sm font-semibold" style={{ color: 'var(--color-text-primary)' }}>Company Tracker</h3>
            <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>Target-specific mastery</p>
          </div>
        </div>
        <Link href="/practice">
          <button
            className="flex items-center gap-1 text-xs font-medium"
            style={{ color: 'var(--color-primary)' }}
          >
            View all <ChevronRight size={13} />
          </button>
        </Link>
      </div>

      <div className="space-y-4">
        {companyProgress.map((company, i) => (
          <motion.div
            key={company.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + i * 0.05, duration: 0.4 }}
            className="flex items-center gap-4 p-3 cursor-pointer transition-all duration-150"
            style={{
              background: 'var(--color-surface-secondary)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'var(--color-primary-subtle)';
              e.currentTarget.style.borderColor = 'rgba(109,93,252,0.2)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'var(--color-surface-secondary)';
              e.currentTarget.style.borderColor = 'var(--color-border)';
            }}
          >
            {/* Company Logo */}
            <div
              className="w-10 h-10 flex items-center justify-center text-xl flex-shrink-0"
              style={{
                background: 'var(--color-surface)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border)',
                boxShadow: 'var(--shadow-1)',
              }}
            >
              {company.logo}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold" style={{ color: 'var(--color-text-primary)' }}>{company.name}</span>
                <span className="text-xs font-bold" style={{ color: 'var(--color-primary)' }}>{company.progress}%</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--color-border)' }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: company.color || 'var(--color-primary)' }}
                  initial={{ width: 0 }}
                  animate={{ width: `${company.progress}%` }}
                  transition={{ duration: 0.8, delay: 0.4 + i * 0.05, ease: 'easeOut' }}
                />
              </div>
              <p className="text-xs mt-1" style={{ color: 'var(--color-text-muted)' }}>
                {company.papersCompleted}/{company.totalPapers} papers done
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
