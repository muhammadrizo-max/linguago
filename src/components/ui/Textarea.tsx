import type { TextareaHTMLAttributes } from 'react';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({
  label,
  error,
  id,
  className = '',
  ...props
}: TextareaProps) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label ? (
        <label htmlFor={id} className="text-xs font-medium text-tg-hint">
          {label}
        </label>
      ) : null}
      <textarea
        id={id}
        className={`w-full rounded-xl bg-tg-secondary border border-tg-border px-3.5 py-2.5 text-sm text-tg-text placeholder:text-tg-hint/70 transition-colors focus:border-[var(--tg-button)] focus:outline-none resize-none ${error ? 'border-accent-error' : ''} ${className}`}
        {...props}
      />
      {error ? (
        <span className="text-xs text-accent-error">{error}</span>
      ) : null}
    </div>
  );
}
