import type { ReactNode } from 'react';

type BadgeTone = 'blue' | 'cyan' | 'green' | 'amber' | 'coral' | 'indigo';

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  blue: 'bg-brand-light-blue text-brand-deep-blue border border-brand-border',
  cyan: 'bg-[#E0F7FD] text-[#0077A8] border border-[#99E4F7]',
  green: 'bg-[#E6FAEE] text-[#0F7A4D] border border-[#9FEAB8]',
  amber: 'bg-[#FFF5D6] text-[#9A5B00] border border-[#FFE082]',
  coral: 'bg-[#FFEBE8] text-[#B8321B] border border-[#FFB8AC]',
  indigo: 'bg-[#EEF2FF] text-[#4338CA] border border-[#C7D2FE]',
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
