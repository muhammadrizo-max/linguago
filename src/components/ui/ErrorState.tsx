import { AlertCircle } from 'lucide-react';
import { useT } from '../../i18n';
import { Button } from './Button';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  const t = useT();

  return (
    <div
      role="alert"
      className="rounded-2xl bg-tg-surface border border-accent-error/30 px-5 py-8 text-center flex flex-col items-center gap-3"
    >
      <div className="w-12 h-12 rounded-2xl bg-accent-error/15 flex items-center justify-center text-accent-error">
        <AlertCircle className="w-6 h-6" />
      </div>
      <h3 className="text-base font-semibold text-tg-text">{t.errorTitle}</h3>
      <p className="text-sm text-tg-hint max-w-sm">
        {message || t.errorGeneric}
      </p>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry} className="mt-1">
          {t.retry}
        </Button>
      ) : null}
    </div>
  );
}
