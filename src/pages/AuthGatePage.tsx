import { useState, type FormEvent } from 'react';
import { Lock, RefreshCw, ShieldAlert } from 'lucide-react';
import { isDevLoginEnabled } from '../api/client';
import { useT } from '../i18n';
import type { AuthStatus } from '../store/authStore';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';

interface AuthGatePageProps {
  status: AuthStatus;
  errorMessage: string | null;
  onRetry: () => void;
  onDevLogin: (telegramId: number) => void;
}

export function AuthGatePage({
  status,
  errorMessage,
  onRetry,
  onDevLogin,
}: AuthGatePageProps) {
  const t = useT();
  const [telegramIdInput, setTelegramIdInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const devEnabled = isDevLoginEnabled();

  const handleDevSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = telegramIdInput.trim();
    const parsed = Number(trimmed);
    if (!trimmed || !Number.isInteger(parsed) || parsed <= 0) {
      setValidationError(t.devLoginInvalid);
      return;
    }
    setValidationError(null);
    onDevLogin(parsed);
  };

  if (status === 'initializing') {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center bg-tg-bg p-6 gap-4">
        <div
          aria-hidden="true"
          className="w-10 h-10 rounded-full border-2 border-tg-border border-t-[var(--tg-button)] animate-spin"
        />
        <p className="text-sm text-tg-hint">{t.loading}</p>
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex items-center justify-center bg-tg-bg p-5 safe-top safe-bottom">
      <div className="w-full max-w-sm flex flex-col gap-4">
        <Card className="p-6 text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-accent-primary/15 text-accent-primary flex items-center justify-center">
            {status === 'expired' || status === 'error' ? (
              <ShieldAlert className="w-6 h-6" />
            ) : (
              <Lock className="w-6 h-6" />
            )}
          </div>

          <h1 className="text-xl font-bold text-tg-text text-balance">
            {status === 'expired'
              ? t.sessionExpired
              : status === 'error'
                ? t.errorTitle
                : t.openInTelegram}
          </h1>

          <p className="text-sm text-tg-hint leading-relaxed">
            {status === 'expired'
              ? t.sessionExpiredSub
              : status === 'error'
                ? errorMessage === 'CONFIG_MISSING'
                  ? t.configMissing
                  : errorMessage || t.errorGeneric
                : t.openInTelegramSub}
          </p>

          {status === 'expired' || status === 'error' ? (
            <Button onClick={onRetry} fullWidth className="mt-2">
              <RefreshCw className="w-4 h-4" />
              <span>{t.retry}</span>
            </Button>
          ) : null}
        </Card>

        {devEnabled ? (
          <Card className="p-5 flex flex-col gap-3">
            <h2 className="text-sm font-semibold text-tg-text">{t.devLoginTitle}</h2>
            <form onSubmit={handleDevSubmit} className="flex flex-col gap-3">
              <Input
                id="dev-telegram-id"
                type="text"
                inputMode="numeric"
                label={t.devLoginLabel}
                placeholder={t.devLoginPlaceholder}
                value={telegramIdInput}
                onChange={(e) => {
                  setTelegramIdInput(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                error={validationError ?? undefined}
              />
              <Button type="submit" fullWidth>
                {t.devLoginButton}
              </Button>
            </form>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
