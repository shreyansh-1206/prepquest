import React from 'react';
import { cn } from '@/lib/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevation?: 1 | 2 | 3 | 4;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

const shadowMap = {
  1: 'var(--shadow-clay-sm)',
  2: 'var(--shadow-clay-md)',
  3: 'var(--shadow-clay-lg)',
  4: 'var(--shadow-clay-lg)',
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
        'overflow-hidden transition-all duration-150',
        interactive && 'cursor-pointer',
        paddingMap[padding],
        className
      )}
      style={{
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-lg)',
        border: '2.5px solid var(--color-border)',
        boxShadow: shadowMap[elevation],
        ...style,
      }}
      onMouseEnter={interactive ? (e) => {
        e.currentTarget.style.boxShadow = 'var(--shadow-clay-lg)';
        e.currentTarget.style.transform = 'translate(-2px, -2px)';
      } : undefined}
      onMouseLeave={interactive ? (e) => {
        e.currentTarget.style.boxShadow = shadowMap[elevation];
        e.currentTarget.style.transform = 'translate(0, 0)';
      } : undefined}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
