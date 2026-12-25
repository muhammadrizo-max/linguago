import { Calendar, CheckCircle2, ClipboardCheck, Shield, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import { useProfile } from '../../hooks/useLearnerData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';

export function ProfilePage() {
  const t = useT();
  const navigate = useNavigate();
  const profileQuery = useProfile();

  useTelegramBackButton(true, () => navigate('/more'));

  if (profileQuery.isLoading) {
    return (
      <div className="flex flex-col gap-4 max-w-xl">
        <PageHeader title={t.profile.title} subtitle={t.profile.subtitle} />
        <Skeleton className="h-28 rounded-2xl" />
        <Skeleton className="h-44 rounded-2xl" />
      </div>
    );
  }

  if (profileQuery.isError) {
    return (
      <div className="flex flex-col gap-4 max-w-xl">
        <PageHeader title={t.profile.title} subtitle={t.profile.subtitle} />
        <ErrorState
          message={
            profileQuery.error instanceof Error ? profileQuery.error.message : undefined
          }
          onRetry={() => void profileQuery.refetch()}
        />
      </div>
    );
  }

  const profile = profileQuery.data;
  if (!profile) return null;

  const displayName = profile.full_name || 'Foydalanuvchi';
  const username = profile.username ? `@${profile.username.replace(/^@/, '')}` : '';
  const joinedLabel = profile.joined_at
    ? new Date(profile.joined_at).toLocaleDateString()
    : '—';
  const expiryLabel = profile.plan_expires_at
    ? new Date(profile.plan_expires_at).toLocaleDateString()
    : t.profile.noExpiry;

  return (
    <div className="flex flex-col gap-4 max-w-xl">
      <PageHeader title={t.profile.title} subtitle={t.profile.subtitle} />

      <Card className="p-5 flex items-center gap-4">
        <div className="w-14 h-14 rounded-2xl bg-[var(--tg-button)] text-[var(--tg-button-text)] flex items-center justify-center text-xl font-bold shrink-0">
          {(displayName.charAt(0) || 'F').toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold text-tg-text truncate">{displayName}</h2>
          {username ? (
            <p className="text-sm text-tg-hint truncate">{username}</p>
          ) : null}
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs text-tg-hint">
            <CheckCircle2 className="w-4 h-4 text-accent-success" />
            <span>{t.profile.learnedWords}</span>
          </div>
          <p className="text-2xl font-bold text-tg-text tabular-nums mt-1">
            {profile.learned_words}
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center gap-2 text-xs text-tg-hint">
            <ClipboardCheck className="w-4 h-4 text-accent-primary" />
            <span>{t.profile.testsTaken}</span>
          </div>
          <p className="text-2xl font-bold text-tg-text tabular-nums mt-1">
            {profile.tests_taken}
          </p>
        </Card>
      </div>

      <Card className="p-5 flex flex-col divide-y divide-tg-border">
        <div className="flex items-center justify-between gap-3 py-3 first:pt-0">
          <span className="text-sm text-tg-hint">{t.profile.userId}</span>
          <span className="text-sm font-mono font-medium text-tg-text tabular-nums">
            {profile.user_id !== null ? profile.user_id : '—'}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 py-3">
          <span className="text-sm text-tg-hint inline-flex items-center gap-1.5">
            <Shield className="w-4 h-4" />
            <span>{t.profile.role}</span>
          </span>
          <span className="text-sm font-medium text-tg-text capitalize">
            {profile.role}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 py-3">
          <span className="text-sm text-tg-hint inline-flex items-center gap-1.5">
            <Sparkles className="w-4 h-4" />
            <span>{t.profile.plan}</span>
          </span>
          <span className="text-sm font-medium text-tg-text capitalize">
            {profile.plan}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 py-3">
          <span className="text-sm text-tg-hint">{t.profile.planExpires}</span>
          <span className="text-sm font-medium text-tg-text tabular-nums">
            {expiryLabel}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 py-3 last:pb-0">
          <span className="text-sm text-tg-hint inline-flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            <span>{t.profile.joinedAt}</span>
          </span>
          <span className="text-sm font-medium text-tg-text tabular-nums">
            {joinedLabel}
          </span>
        </div>
      </Card>
    </div>
  );
}
