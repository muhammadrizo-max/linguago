import { Lock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import { useTeacherSettings } from '../../hooks/useTeacherData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';

export function TeacherSettingsPage() {
  const t = useT();
  const navigate = useNavigate();
  const settingsQuery = useTeacherSettings();

  useTelegramBackButton(true, () => navigate('/teacher/more'));

  const data = settingsQuery.data;

  const rows: Array<{ label: string; value: string }> = [];
  if (data) {
    if (data.display_name) {
      rows.push({ label: t.teacher.displayName, value: data.display_name });
    }
    if (data.username) {
      rows.push({ label: 'Username', value: `@${data.username}` });
    }
    if (data.bio) {
      rows.push({ label: t.teacher.bioLabel, value: data.bio });
    }
    if (data.default_level) {
      rows.push({ label: t.teacher.defaultLevel, value: data.default_level });
    }
    if (data.commission_percent != null) {
      rows.push({
        label: t.teacher.commissionLabel,
        value: `${data.commission_percent}%`,
      });
    }
    if (data.referral_code) {
      rows.push({ label: t.teacher.referralCodeLabel, value: data.referral_code });
    }
    if (data.notifications_enabled != null) {
      rows.push({
        label: t.teacher.notificationsLabel,
        value: data.notifications_enabled
          ? t.teacher.enabledText
          : t.teacher.disabledText,
      });
    }
    for (const extraItem of data.extra) {
      rows.push({ label: extraItem.key, value: extraItem.value });
    }
  }

  return (
    <div className="flex flex-col gap-4 max-w-xl">
      <PageHeader
        title={t.teacher.settingsTitle}
        subtitle={t.teacher.settingsSubtitle}
      />

      {settingsQuery.isLoading ? (
        <Skeleton className="h-56 rounded-2xl" />
      ) : settingsQuery.isError ? (
        <ErrorState
          message={
            settingsQuery.error instanceof Error
              ? settingsQuery.error.message
              : undefined
          }
          onRetry={() => void settingsQuery.refetch()}
        />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<Lock className="w-6 h-6" />}
          title={t.teacher.settingsEmpty}
        />
      ) : (
        <>
          <Card className="p-0 divide-y divide-tg-border overflow-hidden">
            {rows.map((row) => (
              <div
                key={row.label}
                className="px-4 py-3.5 flex items-start justify-between gap-4"
              >
                <span className="text-xs font-medium text-tg-hint shrink-0">
                  {row.label}
                </span>
                <span className="text-sm font-semibold text-tg-text text-right break-words">
                  {row.value}
                </span>
              </div>
            ))}
          </Card>

          <p className="flex items-center gap-1.5 text-xs text-tg-hint">
            <Lock className="w-3.5 h-3.5 shrink-0" />
            <span>{t.teacher.settingsReadOnlyNote}</span>
          </p>
        </>
      )}
    </div>
  );
}
