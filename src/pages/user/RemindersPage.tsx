import { useState } from 'react';
import { Bell, Clock, Globe } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import { useReminders, useSaveReminders } from '../../hooks/useLearnerData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useTelegramMainButton } from '../../hooks/useTelegramMainButton';
import { useT } from '../../i18n';
import { getTelegramInitData } from '../../lib/telegram';
import type { Reminder } from '../../types';

function detectTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function RemindersPage() {
  const t = useT();
  const navigate = useNavigate();
  const remindersQuery = useReminders();
  const saveReminders = useSaveReminders();
  const isInsideTelegram = Boolean(getTelegramInitData());

  const [draft, setDraft] = useState<Partial<Reminder>>({});

  useTelegramBackButton(true, () => navigate('/more'));

  const enabled = draft.enabled ?? remindersQuery.data?.enabled ?? false;
  const hour = draft.hour ?? remindersQuery.data?.hour ?? 9;
  const minute = draft.minute ?? remindersQuery.data?.minute ?? 0;
  const timezone =
    draft.timezone || remindersQuery.data?.timezone || detectTimezone();

  const handleSave = () => {
    saveReminders.mutate(
      {
        enabled,
        hour: Math.max(0, Math.min(23, hour)),
        minute: Math.max(0, Math.min(59, minute)),
        timezone,
      },
      { onSuccess: () => setDraft({}) },
    );
  };

  useTelegramMainButton({
    text: t.save,
    visible: isInsideTelegram && !remindersQuery.isLoading && !remindersQuery.isError,
    loading: saveReminders.isPending,
    onClick: handleSave,
  });

  const timeValue = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

  return (
    <div className="flex flex-col gap-4 max-w-xl">
      <PageHeader title={t.reminders.title} subtitle={t.reminders.subtitle} />

      {remindersQuery.isLoading ? (
        <Skeleton className="h-56 w-full rounded-2xl" />
      ) : remindersQuery.isError ? (
        <ErrorState
          message={
            remindersQuery.error instanceof Error
              ? remindersQuery.error.message
              : undefined
          }
          onRetry={() => void remindersQuery.refetch()}
        />
      ) : (
        <Card className="p-5 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-accent-primary/15 text-accent-primary flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-tg-text">
                  {t.reminders.enabledLabel}
                </p>
                <p className="text-xs text-tg-hint mt-0.5 leading-snug">
                  {t.reminders.enabledSub}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={enabled}
              aria-label={t.reminders.enabledLabel}
              onClick={() => setDraft((prev) => ({ ...prev, enabled: !enabled }))}
              className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                enabled ? 'bg-[var(--tg-button)]' : 'bg-tg-border'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                  enabled ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="border-t border-tg-border pt-4 flex flex-col gap-2">
            <label
              htmlFor="reminder-time"
              className="text-xs font-medium text-tg-hint inline-flex items-center gap-1.5"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{t.reminders.timeLabel}</span>
            </label>
            <input
              id="reminder-time"
              type="time"
              value={timeValue}
              onChange={(e) => {
                const [h, m] = e.target.value.split(':');
                const parsedH = Number(h);
                const parsedM = Number(m);
                setDraft((prev) => ({
                  ...prev,
                  ...(!Number.isNaN(parsedH) ? { hour: parsedH } : {}),
                  ...(!Number.isNaN(parsedM) ? { minute: parsedM } : {}),
                }));
              }}
              className="min-h-[48px] w-full rounded-xl bg-tg-secondary border border-tg-border px-4 text-base font-mono tabular-nums text-tg-text focus:border-[var(--tg-button)] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between text-xs text-tg-hint pt-1">
            <span className="inline-flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5" />
              <span>{t.reminders.timezoneLabel}</span>
            </span>
            <span className="font-mono text-tg-text">{timezone}</span>
          </div>

          {!isInsideTelegram ? (
            <Button
              fullWidth
              disabled={saveReminders.isPending}
              onClick={handleSave}
            >
              {saveReminders.isPending ? t.loading : t.save}
            </Button>
          ) : null}
        </Card>
      )}
    </div>
  );
}
