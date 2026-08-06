import React from 'react';
import { cn } from '@/lib/cn';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'muted' | 'purple' | 'volt';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}

const variantStyles: Record<BadgeVariant, { bg: string; color: string; border: string }> = {
  primary: { bg: 'var(--color-primary-subtle)', color: 'var(--color-primary)', border: 'var(--color-border)' },
  success: { bg: 'var(--color-success-subtle)', color: 'var(--color-success)', border: 'rgba(16, 185, 129, 0.2)' },
  warning: { bg: 'var(--color-warning-subtle)', color: 'var(--color-warning)', border: 'rgba(245, 158, 11, 0.2)' },
  danger:  { bg: 'var(--color-danger-subtle)',  color: 'var(--color-danger)',  border: 'rgba(239, 68, 68, 0.2)' },
  info:    { bg: 'var(--color-info-subtle)',    color: 'var(--color-info)',    border: 'rgba(59, 130, 246, 0.2)' },
  muted:   { bg: 'var(--color-surface-secondary)', color: 'var(--color-text-secondary)', border: 'var(--color-border)' },
  purple:  { bg: 'var(--color-accent-violet-subtle)', color: 'var(--color-accent-violet)', border: 'rgba(139, 92, 246, 0.2)' },
  volt:    { bg: 'var(--color-accent-lime-subtle)', color: '#4D7C0F', border: 'rgba(132, 204, 22, 0.3)' },
};

const sizeStyles: Record<BadgeSize, { fontSize: string; padding: string; gap: string }> = {
  sm: { fontSize: '11px', padding: '2px 9px',   gap: '4px' },
  md: { fontSize: '12px', padding: '4px 12px',  gap: '5px' },
};

export function Badge({ variant = 'muted', size = 'sm', children, className, icon }: BadgeProps) {
  const { bg, color, border } = variantStyles[variant];
  const { fontSize, padding, gap } = sizeStyles[size];

  return (
    <span
      className={cn('inline-flex items-center font-bold whitespace-nowrap mono-chip', className)}
      style={{
        background: bg,
        color,
        border: `1px solid ${border}`,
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
