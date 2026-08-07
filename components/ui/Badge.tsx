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
  success: { bg: '#ECFDF5', color: '#065F46' },
  warning: { bg: 'var(--color-secondary)', color: '#111111' },
  danger:  { bg: '#FEF2F2', color: '#991B1B' },
  info:    { bg: 'var(--color-surface-secondary)', color: 'var(--color-text-primary)' },
  muted:   { bg: 'var(--color-surface-secondary)', color: 'var(--color-text-primary)' },
  purple:  { bg: '#F3E8FF', color: '#6B21A8' },
  volt:    { bg: 'var(--color-secondary)', color: '#111111' },
  mint:    { bg: '#ECFDF5', color: '#065F46' },
  coral:   { bg: '#FEF2F2', color: '#991B1B' },
  sky:     { bg: 'var(--color-surface-secondary)', color: 'var(--color-text-primary)' },
  yellow:  { bg: 'var(--color-secondary)', color: '#111111' },
};

const sizeStyles: Record<BadgeSize, { fontSize: string; padding: string; gap: string }> = {
  sm: { fontSize: '10px', padding: '2px 8px',  gap: '4px' },
  md: { fontSize: '11px', padding: '4px 10px', gap: '6px' },
};

export function Badge({ variant = 'muted', size = 'sm', children, className, icon }: BadgeProps) {
  const { bg, color } = variantStyles[variant];
  const { fontSize, padding, gap } = sizeStyles[size];

  return (
    <span
      className={cn('inline-flex items-center font-mono font-extrabold uppercase tracking-wider whitespace-nowrap', className)}
      style={{
        background: bg,
        color,
        border: '1px solid var(--color-border)',
        borderRadius: '0px',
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
