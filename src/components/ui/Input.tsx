import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({
  label,
  error,
  id,
  className = '',
  ...props
}: InputProps) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label ? (
        <label htmlFor={id} className="text-xs font-medium text-tg-hint">
          {label}
        </label>
      ) : null}
      <input
        id={id}
        className={`min-h-[44px] w-full rounded-xl bg-tg-secondary border border-tg-border px-3.5 py-2.5 text-sm text-tg-text placeholder:text-tg-hint/70 transition-colors focus:border-[var(--tg-button)] focus:outline-none ${error ? 'border-accent-error' : ''} ${className}`}
        {...props}
      />
      {error ? (
        <span className="text-xs text-accent-error">{error}</span>
      ) : null}
    </div>
  );
}
