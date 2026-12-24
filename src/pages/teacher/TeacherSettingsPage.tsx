import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ErrorState } from '../../components/ui/ErrorState';
import { Input } from '../../components/ui/Input';
import { PageHeader } from '../../components/ui/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import { Textarea } from '../../components/ui/Textarea';
import {
  useTeacherSettings,
  useUpdateTeacherSettings,
} from '../../hooks/useTeacherData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useTelegramMainButton } from '../../hooks/useTelegramMainButton';
import { useT } from '../../i18n';
import { INPUT_LIMITS, sanitizeText } from '../../lib/sanitize';
import { getTelegramInitData } from '../../lib/telegram';
import type { TeacherSettings } from '../../types';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'IELTS'];

export function TeacherSettingsPage() {
  const t = useT();
  const navigate = useNavigate();
  const settingsQuery = useTeacherSettings();
  const updateSettings = useUpdateTeacherSettings();
  const isInsideTelegram = Boolean(getTelegramInitData());

  useTelegramBackButton(true, () => navigate('/teacher/more'));

  const [draft, setDraft] = useState<Partial<TeacherSettings>>({});

  const displayName = draft.display_name ?? settingsQuery.data?.display_name ?? '';
  const bio = draft.bio !== undefined ? (draft.bio ?? '') : (settingsQuery.data?.bio ?? '');
  const defaultLevel = draft.default_level ?? settingsQuery.data?.default_level ?? 'A1';
  const notificationsEnabled =
    draft.notifications_enabled ?? settingsQuery.data?.notifications_enabled ?? true;

  const handleSave = () => {
    updateSettings.mutate(
      {
        display_name: sanitizeText(displayName, 100),
        bio: sanitizeText(bio, INPUT_LIMITS.BIO_MAX) || null,
        default_level: defaultLevel,
        notifications_enabled: notificationsEnabled,
      },
      { onSuccess: () => setDraft({}) },
    );
  };

  useTelegramMainButton({
    text: t.save,
    visible: isInsideTelegram && !settingsQuery.isLoading && !settingsQuery.isError,
    loading: updateSettings.isPending,
    onClick: handleSave,
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSave();
  };

  return (
    <div className="flex flex-col gap-4 max-w-xl">
      <PageHeader
        title={t.teacher.settingsTitle}
        subtitle={t.teacher.settingsSubtitle}
      />

      {settingsQuery.isLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : settingsQuery.isError ? (
        <ErrorState
          message={
            settingsQuery.error instanceof Error
              ? settingsQuery.error.message
              : undefined
          }
          onRetry={() => void settingsQuery.refetch()}
        />
      ) : (
        <Card className="p-5">
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <Input
              id="teacher-display-name"
              label={t.teacher.displayName}
              maxLength={100}
              value={displayName}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, display_name: e.target.value }))
              }
              required
            />

            <Textarea
              id="teacher-bio"
              rows={3}
              label={t.teacher.bioLabel}
              maxLength={INPUT_LIMITS.BIO_MAX}
              value={bio}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, bio: e.target.value }))
              }
            />

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="teacher-default-level"
                className="text-xs font-medium text-tg-hint"
              >
                {t.teacher.defaultLevel}
              </label>
              <select
                id="teacher-default-level"
                value={defaultLevel}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, default_level: e.target.value }))
                }
                className="min-h-[44px] rounded-xl bg-tg-secondary border border-tg-border px-3.5 text-sm text-tg-text focus:border-[var(--tg-button)] focus:outline-none"
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between gap-4 border-t border-tg-border pt-4">
              <div>
                <p className="text-sm font-semibold text-tg-text">
                  {t.teacher.notificationsLabel}
                </p>
                <p className="text-xs text-tg-hint mt-0.5">
                  {t.teacher.notificationsSub}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={notificationsEnabled}
                aria-label={t.teacher.notificationsLabel}
                onClick={() =>
                  setDraft((prev) => ({
                    ...prev,
                    notifications_enabled: !notificationsEnabled,
                  }))
                }
                className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                  notificationsEnabled ? 'bg-[var(--tg-button)]' : 'bg-tg-border'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white transition-transform ${
                    notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {!isInsideTelegram ? (
              <Button type="submit" disabled={updateSettings.isPending} fullWidth>
                {updateSettings.isPending ? t.loading : t.save}
              </Button>
            ) : null}
          </form>
        </Card>
      )}
    </div>
  );
}
