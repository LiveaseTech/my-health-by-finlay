import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type ButtonVariant =
  | 'primary'
  | 'cyan'
  | 'green'
  | 'amber'
  | 'coral'
  | 'indigo'
  | 'outline'
  | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-deep-blue text-white hover:bg-brand-deep-blue-light shadow-brand-card',
  cyan: 'bg-brand-cyan text-white hover:bg-brand-cyan-light shadow-brand-card',
  green: 'bg-brand-green text-white hover:bg-brand-green-dark shadow-brand-card',
  amber: 'bg-brand-amber text-white hover:bg-brand-amber-dark shadow-brand-card',
  coral: 'bg-brand-coral text-white hover:bg-brand-coral-dark shadow-brand-card',
  indigo: 'bg-brand-indigo text-white hover:opacity-95 shadow-brand-card',
  outline:
    'border-2 border-brand-deep-blue bg-white text-brand-deep-blue hover:bg-brand-light-blue',
  ghost: 'bg-transparent text-brand-deep-blue hover:bg-brand-light-blue',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3.5 py-2 text-xs',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-7 py-3.5 text-base',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-brand-card-hover active:translate-y-0 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
