import { Copy, Link2, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import { useTeacherReferral } from '../../hooks/useTeacherData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';
import { copyToClipboard } from '../../lib/clipboard';
import { hapticNotification, openTelegramShareLink } from '../../lib/telegram';
import { useToastStore } from '../../store/toastStore';

export function TeacherReferralPage() {
  const t = useT();
  const navigate = useNavigate();
  const pushToast = useToastStore((s) => s.push);
  const referralQuery = useTeacherReferral();
  const data = referralQuery.data;

  useTelegramBackButton(true, () => navigate('/teacher/more'));

  const handleCopy = async (link: string) => {
    const ok = await copyToClipboard(link);
    if (ok) {
      hapticNotification('success');
      pushToast('success', t.teacher.copiedToast);
    } else {
      hapticNotification('error');
      pushToast('error', t.teacher.copyFailedToast);
    }
  };

  return (
    <div className="flex flex-col gap-4 max-w-2xl">
      <PageHeader
        title={t.teacher.referralTitle}
        subtitle={t.teacher.referralSubtitle}
      />

      {referralQuery.isLoading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-36 rounded-2xl" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        </div>
      ) : referralQuery.isError ? (
        <ErrorState
          message={
            referralQuery.error instanceof Error
              ? referralQuery.error.message
              : undefined
          }
          onRetry={() => void referralQuery.refetch()}
        />
      ) : data ? (
        <>
          {data.link ? (
            <Card className="p-5 flex flex-col gap-3">
              <p className="text-xs font-medium text-tg-hint">
                {t.teacher.referralLink}
              </p>
              <div className="rounded-xl bg-tg-secondary border border-tg-border px-3.5 py-3 text-sm font-mono text-tg-text break-all">
                {data.link}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <Button
                  variant="secondary"
                  onClick={() => void handleCopy(data.link!)}
                >
                  <Copy className="w-4 h-4" />
                  <span>{t.teacher.copyLink}</span>
                </Button>
                <Button onClick={() => openTelegramShareLink(data.link!)}>
                  <Send className="w-4 h-4" />
                  <span>{t.teacher.shareTelegram}</span>
                </Button>
              </div>
            </Card>
          ) : (
            <EmptyState
              icon={<Link2 className="w-6 h-6" />}
              title={t.teacher.referralNotConfigured}
            />
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Card className="p-4 text-center">
              <p className="text-xs text-tg-hint">{t.teacher.clicks}</p>
              <p className="text-2xl font-bold text-tg-text tabular-nums mt-1">
                {data.invited}
              </p>
            </Card>
            <Card className="p-4 text-center">
              <p className="text-xs text-tg-hint">{t.teacher.joins}</p>
              <p className="text-2xl font-bold text-accent-warning tabular-nums mt-1">
                {data.premium}
              </p>
            </Card>
            <Card className="p-4 text-center">
              <p className="text-xs text-tg-hint">{t.teacher.conversions}</p>
              <p className="text-2xl font-bold text-accent-primary tabular-nums mt-1">
                {data.today}
              </p>
            </Card>
            <Card className="p-4 text-center">
              <p className="text-xs text-tg-hint">{t.teacher.weekGrowth}</p>
              <p className="text-2xl font-bold text-accent-success tabular-nums mt-1">
                +{data.week_new}
              </p>
            </Card>
            <Card className="p-4 text-center">
              <p className="text-xs text-tg-hint">{t.teacher.monthGrowth}</p>
              <p className="text-2xl font-bold text-accent-success tabular-nums mt-1">
                +{data.month_new}
              </p>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}
