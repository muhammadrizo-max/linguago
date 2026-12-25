import { useState } from 'react';
import { Bell, Clock } from 'lucide-react';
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
import type { UpdateReminderInput } from '../../types';

const INTERVAL_HOURS = Array.from({ length: 24 }, (_, idx) => idx + 1);

export function RemindersPage() {
  const t = useT();
  const navigate = useNavigate();
  const remindersQuery = useReminders();
  const saveReminders = useSaveReminders();
  const isInsideTelegram = Boolean(getTelegramInitData());

  const [draft, setDraft] = useState<Partial<UpdateReminderInput>>({});

  useTelegramBackButton(true, () => navigate('/more'));

  const enabled = draft.enabled ?? remindersQuery.data?.enabled ?? false;
  const intervalHours =
    draft.interval_hours ?? remindersQuery.data?.interval_hours ?? 6;
  const dailyTime = remindersQuery.data?.daily_time ?? '—';

  const handleSave = () => {
    saveReminders.mutate(
      {
        enabled,
        interval_hours: Math.max(1, Math.min(24, intervalHours)),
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
              htmlFor="reminder-interval"
              className="text-xs font-medium text-tg-hint inline-flex items-center gap-1.5"
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{t.reminders.intervalLabel}</span>
            </label>
            <select
              id="reminder-interval"
              value={intervalHours}
              onChange={(e) => {
                const val = Number(e.target.value);
                if (!Number.isNaN(val)) {
                  setDraft((prev) => ({ ...prev, interval_hours: val }));
                }
              }}
              className="min-h-[48px] w-full rounded-xl bg-tg-secondary border border-tg-border px-4 text-sm font-medium text-tg-text tabular-nums focus:border-[var(--tg-button)] focus:outline-none"
            >
              {INTERVAL_HOURS.map((h) => (
                <option key={h} value={h}>
                  {h} {t.reminders.hourUnit}
                </option>
              ))}
            </select>
          </div>

          <p className="text-sm text-tg-hint tabular-nums">
            {t.reminders.dailyTimePrefix}:{' '}
            <span className="font-mono font-medium text-tg-text">{dailyTime}</span>
          </p>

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
