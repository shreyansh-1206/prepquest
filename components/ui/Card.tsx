import React from 'react';
import { cn } from '@/lib/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevation?: 1 | 2 | 3 | 4;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

const shadowMap = {
  1: 'var(--shadow-sm)',
  2: 'var(--shadow-md)',
  3: 'var(--shadow-lg)',
  4: 'var(--shadow-pill)',
};

const paddingMap = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export function Card({
  elevation = 2,
  interactive = false,
  padding = 'md',
  children,
  className,
  style,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'overflow-hidden',
        interactive && 'cursor-pointer',
        paddingMap[padding],
        className
      )}
      style={{
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--color-border)',
        boxShadow: shadowMap[elevation],
        transition: interactive ? 'box-shadow 200ms ease, transform 200ms ease, border-color 200ms ease' : undefined,
        ...style,
      }}
      onMouseEnter={interactive ? (e) => {
        e.currentTarget.style.boxShadow = shadowMap[Math.min(elevation + 1, 4) as 1|2|3|4];
        e.currentTarget.style.transform = 'translateY(-1px)';
        e.currentTarget.style.borderColor = 'var(--color-border-strong)';
      } : undefined}
      onMouseLeave={interactive ? (e) => {
        e.currentTarget.style.boxShadow = shadowMap[elevation];
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.borderColor = 'var(--color-border)';
      } : undefined}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
