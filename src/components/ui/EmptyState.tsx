import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="rounded-2xl bg-tg-surface border border-tg-border px-5 py-10 text-center flex flex-col items-center gap-3">
      {icon ? (
        <div className="w-12 h-12 rounded-2xl bg-tg-secondary border border-tg-border flex items-center justify-center text-tg-hint">
          {icon}
        </div>
      ) : null}
      <h3 className="text-base font-semibold text-tg-text">{title}</h3>
      {description ? (
        <p className="text-sm text-tg-hint max-w-sm leading-relaxed">{description}</p>
      ) : null}
      {action ? <div className="mt-1">{action}</div> : null}
    </div>
  );
}
