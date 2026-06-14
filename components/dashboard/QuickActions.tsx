'use client';

import React from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { BookOpen, Zap, Bot, Gift, ArrowRight } from 'lucide-react';

const actions = [
  {
    label: 'Continue Practice',
    description: 'Resume your session',
    href: '/practice',
    icon: BookOpen,
    accent: 'var(--color-primary)',
    accentBg: 'var(--color-primary-subtle)',
    emoji: '📖',
  },
  {
    label: 'Quiz Arena',
    description: 'Test your knowledge',
    href: '/quiz',
    icon: Zap,
    accent: '#F59E0B',
    accentBg: 'rgba(245,158,11,0.08)',
    emoji: '⚡',
  },
  {
    label: 'AI Coach',
    description: 'Get personalized help',
    href: '/ai-coach',
    icon: Bot,
    accent: '#8B5CF6',
    accentBg: 'rgba(139,92,246,0.08)',
    emoji: '🤖',
  },
  {
    label: 'Daily Rewards',
    description: 'Claim your spin today',
    href: '/rewards',
    icon: Gift,
    accent: '#22C55E',
    accentBg: 'rgba(34,197,94,0.08)',
    emoji: '🎁',
  },
];

export default function QuickActions() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.5 }}
      className="col-span-full"
    >
      {/* Section Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold" style={{ color: 'var(--color-text-primary)' }}>Quick Actions</h3>
          <p className="text-xs mt-0.5" style={{ color: 'var(--color-text-muted)' }}>Jump right in</p>
        </div>
      </div>

      {/* Action Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {actions.map((action, i) => {
          const Icon = action.icon;
          return (
            <motion.div
              key={action.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.05, duration: 0.35 }}
            >
              <Link href={action.href}>
                <div
                  className="group relative overflow-hidden p-5 cursor-pointer transition-all duration-200"
                  style={{
                    background: 'var(--color-surface)',
                    borderRadius: 'var(--radius-xl)',
                    border: '1px solid var(--color-border)',
                    boxShadow: 'var(--shadow-2)',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.boxShadow = 'var(--shadow-3)';
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.borderColor = action.accent;
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.boxShadow = 'var(--shadow-2)';
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.borderColor = 'var(--color-border)';
                  }}
                >
                  {/* Icon */}
                  <div
                    className="w-11 h-11 flex items-center justify-center mb-4"
                    style={{
                      background: action.accentBg,
                      borderRadius: 'var(--radius-md)',
                    }}
                  >
                    <Icon size={20} style={{ color: action.accent }} />
                  </div>

                  {/* Text */}
                  <p className="text-sm font-semibold mb-1" style={{ color: 'var(--color-text-primary)' }}>{action.label}</p>
                  <p className="text-xs" style={{ color: 'var(--color-text-muted)' }}>{action.description}</p>

                  {/* Arrow */}
                  <div
                    className="absolute top-4 right-4 w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-150"
                    style={{
                      background: action.accentBg,
                      borderRadius: 'var(--radius-full)',
                    }}
                  >
                    <ArrowRight size={12} style={{ color: action.accent }} />
                  </div>

                  {/* BG decoration */}
                  <div
                    className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full opacity-5"
                    style={{ background: action.accent }}
                  />
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
