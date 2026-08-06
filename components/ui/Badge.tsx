import React from 'react';
import { cn } from '@/lib/cn';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'muted' | 'purple' | 'volt' | 'mint' | 'coral' | 'sky' | 'yellow';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}

const variantStyles: Record<BadgeVariant, { bg: string; color: string }> = {
  primary: { bg: 'var(--color-primary)', color: '#FFFFFF' },
  success: { bg: 'var(--color-mint)',    color: 'var(--color-ink)' },
  warning: { bg: 'var(--color-yellow)',  color: 'var(--color-ink)' },
  danger:  { bg: 'var(--color-coral)',   color: 'var(--color-ink)' },
  info:    { bg: 'var(--color-secondary)', color: 'var(--color-ink)' },
  muted:   { bg: 'var(--color-surface-secondary)', color: 'var(--color-text-primary)' },
  purple:  { bg: 'var(--color-purple)',  color: 'var(--color-ink)' },
  volt:    { bg: 'var(--color-yellow)',  color: 'var(--color-ink)' },
  mint:    { bg: 'var(--color-mint)',    color: 'var(--color-ink)' },
  coral:   { bg: 'var(--color-coral)',   color: 'var(--color-ink)' },
  sky:     { bg: 'var(--color-secondary)', color: 'var(--color-ink)' },
  yellow:  { bg: 'var(--color-yellow)',  color: 'var(--color-ink)' },
};

const sizeStyles: Record<BadgeSize, { fontSize: string; padding: string; gap: string }> = {
  sm: { fontSize: '11px', padding: '3px 10px',  gap: '4px' },
  md: { fontSize: '12px', padding: '5px 14px',  gap: '6px' },
};

export function Badge({ variant = 'muted', size = 'sm', children, className, icon }: BadgeProps) {
  const { bg, color } = variantStyles[variant];
  const { fontSize, padding, gap } = sizeStyles[size];

  return (
    <span
      className={cn('inline-flex items-center font-extrabold whitespace-nowrap shadow-[2px_2px_0px_#0F172A]', className)}
      style={{
        background: bg,
        color,
        border: '2px solid var(--color-border)',
        borderRadius: 'var(--radius-pill)',
        fontSize,
        padding,
        gap,
        lineHeight: '1.4',
      }}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
    </span>
  );
}

export default Badge;
