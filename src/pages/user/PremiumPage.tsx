import { CheckCircle2, RefreshCw, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList, Skeleton } from '../../components/ui/Skeleton';
import {
  useCreatePremiumCheckout,
  usePremiumPlans,
  usePremiumStatus,
} from '../../hooks/useLearnerData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';
import { openExternalLink } from '../../lib/telegram';
import { useToastStore } from '../../store/toastStore';

export function PremiumPage() {
  const t = useT();
  const navigate = useNavigate();
  const pushToast = useToastStore((s) => s.push);

  useTelegramBackButton(true, () => navigate('/more'));

  const statusQuery = usePremiumStatus();
  const plansQuery = usePremiumPlans();
  const checkoutMutation = useCreatePremiumCheckout();

  const handleCheckout = async (planId: string) => {
    try {
      const res = await checkoutMutation.mutateAsync(planId);
      openExternalLink(res.payment_url);
      pushToast('info', t.premium.checkoutOpened);
    } catch {
      // Handled in mutation onError
    }
  };

  return (
    <div className="flex flex-col gap-4 max-w-3xl">
      <PageHeader title={t.premium.title} subtitle={t.premium.subtitle} />

      {statusQuery.isLoading ? (
        <Skeleton className="h-24 w-full rounded-2xl" />
      ) : statusQuery.isError ? (
        <ErrorState
          message={
            statusQuery.error instanceof Error ? statusQuery.error.message : undefined
          }
          onRetry={() => void statusQuery.refetch()}
        />
      ) : (
        <Card className="p-5 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                statusQuery.data?.active
                  ? 'bg-accent-success/15 text-accent-success'
                  : 'bg-accent-primary/15 text-accent-primary'
              }`}
            >
              {statusQuery.data?.active ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
            </div>
            <div>
              <h2 className="text-base font-bold text-tg-text">
                {statusQuery.data?.active
                  ? t.premium.activeTitle
                  : t.premium.inactiveTitle}
              </h2>
              {statusQuery.data?.expires_at ? (
                <p className="text-xs text-tg-hint mt-0.5 tabular-nums">
                  {t.premium.expiresOn}:{' '}
                  {new Date(statusQuery.data.expires_at).toLocaleDateString()}
                </p>
              ) : null}
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            disabled={statusQuery.isFetching}
            onClick={() => void statusQuery.refetch()}
          >
            <RefreshCw className={`w-4 h-4 ${statusQuery.isFetching ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{t.premium.refreshStatus}</span>
          </Button>
        </Card>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-tg-text">{t.premium.choosePlan}</h2>

        {plansQuery.isLoading ? (
          <CardSkeletonList count={2} />
        ) : plansQuery.isError ? (
          <ErrorState
            message={
              plansQuery.error instanceof Error ? plansQuery.error.message : undefined
            }
            onRetry={() => void plansQuery.refetch()}
          />
        ) : (plansQuery.data ?? []).length === 0 ? (
          <EmptyState title={t.premium.emptyPlans} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {(plansQuery.data ?? []).map((plan) => (
              <Card key={plan.id} className="p-5 flex flex-col justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-tg-text">{plan.title}</h3>
                  <p className="text-xs text-tg-hint mt-1 tabular-nums">
                    {plan.duration_days} {t.premium.days}
                  </p>
                  <p className="text-2xl font-bold text-accent-primary tabular-nums mt-3">
                    {plan.price} {plan.currency}
                  </p>
                </div>

                <Button
                  fullWidth
                  disabled={checkoutMutation.isPending}
                  onClick={() => void handleCheckout(plan.id)}
                >
                  {t.premium.buyButton}
                </Button>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
