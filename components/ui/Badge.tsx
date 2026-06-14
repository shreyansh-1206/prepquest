import React from 'react';
import { cn } from '@/lib/cn';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'muted' | 'purple';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  children: React.ReactNode;
  className?: string;
  icon?: React.ReactNode;
}

const variantStyles: Record<BadgeVariant, { bg: string; color: string; border: string }> = {
  primary: { bg: 'rgba(109,93,252,0.08)', color: 'var(--color-primary)', border: 'rgba(109,93,252,0.2)' },
  success: { bg: 'rgba(34,197,94,0.08)',  color: '#16A34A',              border: 'rgba(34,197,94,0.2)' },
  warning: { bg: 'rgba(245,158,11,0.08)', color: '#B45309',              border: 'rgba(245,158,11,0.2)' },
  danger:  { bg: 'rgba(239,68,68,0.08)',  color: 'var(--color-danger)',  border: 'rgba(239,68,68,0.2)' },
  info:    { bg: 'rgba(59,130,246,0.08)', color: 'var(--color-info)',    border: 'rgba(59,130,246,0.2)' },
  muted:   { bg: 'var(--color-surface-secondary)', color: 'var(--color-text-secondary)', border: 'var(--color-border)' },
  purple:  { bg: 'rgba(139,92,246,0.08)', color: '#7C3AED',              border: 'rgba(139,92,246,0.2)' },
};

const sizeStyles: Record<BadgeSize, { fontSize: string; padding: string; gap: string }> = {
  sm: { fontSize: '11px', padding: '2px 8px',   gap: '3px' },
  md: { fontSize: '12px', padding: '3px 10px',  gap: '4px' },
};

export function Badge({ variant = 'muted', size = 'sm', children, className, icon }: BadgeProps) {
  const { bg, color, border } = variantStyles[variant];
  const { fontSize, padding, gap } = sizeStyles[size];

  return (
    <span
      className={cn('inline-flex items-center font-semibold whitespace-nowrap', className)}
      style={{
        background: bg,
        color,
        border: `1px solid ${border}`,
        borderRadius: 'var(--radius-full)',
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
