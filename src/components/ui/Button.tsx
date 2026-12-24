import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
type ButtonSize = 'md' | 'sm' | 'icon';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--tg-button)] text-[var(--tg-button-text)] hover:brightness-110 active:scale-[0.98]',
  secondary:
    'bg-tg-surface text-tg-text border border-tg-border hover:brightness-110 active:scale-[0.98]',
  ghost:
    'bg-transparent text-tg-text hover:bg-tg-surface/70 active:scale-[0.98]',
  danger:
    'bg-accent-error/15 text-accent-error border border-accent-error/30 hover:bg-accent-error/25 active:scale-[0.98]',
  success:
    'bg-accent-success/15 text-accent-success border border-accent-success/30 hover:bg-accent-success/25 active:scale-[0.98]',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  md: 'min-h-[44px] px-4 py-2.5 text-sm font-semibold rounded-xl',
  sm: 'min-h-[44px] px-3.5 py-2 text-xs font-semibold rounded-xl',
  icon: 'min-h-[44px] min-w-[44px] p-2 rounded-xl',
};

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled,
  type = 'button',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap transition-[transform,filter,background-color,opacity] duration-150 disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
