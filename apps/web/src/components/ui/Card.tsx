import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  surface?: 'white' | 'light-blue' | 'tint';
  padding?: 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const SURFACE_CLASSES = {
  white: 'bg-white border border-brand-border',
  'light-blue': 'bg-brand-light-blue border border-brand-border',
  tint: 'bg-brand-card-tint border border-brand-border',
};

const PADDING_CLASSES = {
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function Card({
  surface = 'white',
  padding = 'md',
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-brand-lg shadow-brand-card ${SURFACE_CLASSES[surface]} ${PADDING_CLASSES[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
