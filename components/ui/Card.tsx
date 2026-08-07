import React from 'react';
import { cn } from '@/lib/cn';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevation?: 1 | 2 | 3 | 4;
  interactive?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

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
        'overflow-hidden transition-all duration-120',
        interactive && 'cursor-pointer hover:bg-[var(--color-surface-secondary)]',
        paddingMap[padding],
        className
      )}
      style={{
        background: 'var(--color-surface)',
        borderRadius: '0px',
        border: '2px solid var(--color-border)',
        boxShadow: 'none',
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
