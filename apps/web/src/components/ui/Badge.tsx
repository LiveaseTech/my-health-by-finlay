import type { ReactNode } from 'react';

type BadgeTone = 'blue' | 'cyan' | 'green' | 'amber';

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  blue: 'bg-brand-light-blue text-brand-deep-blue border border-brand-border',
  cyan: 'bg-[#E0F7FD] text-[#007A99] border border-[#99E4F7]',
  green: 'bg-[#E6FAEA] text-[#177A28] border border-[#9FEAB0]',
  amber: 'bg-[#FFF6DB] text-[#8F6500] border border-[#FFE082]',
};

export function Badge({ tone = 'blue', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${TONE_CLASSES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
