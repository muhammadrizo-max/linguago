import { useMemo } from 'react';
import { BookOpen, Lock } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ApiClientError } from '../../api/client';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList } from '../../components/ui/Skeleton';
import { useIeltsSectionItems } from '../../hooks/useLearnerData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';
import type { IeltsItem } from '../../types';

export function IeltsSectionPage() {
  const { sectionId = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const t = useT();

  useTelegramBackButton(true, () => navigate('/ielts'));

  const query = useIeltsSectionItems(sectionId);
  const items = useMemo<IeltsItem[]>(() => {
    if (!query.data) return [];
    return query.data.pages.flatMap((page) => page.items);
  }, [query.data]);

  const routeState = location.state as
    | { title?: string; icon?: string; itemsCount?: number }
    | null;
  const headerTitle = routeState?.title
    ? routeState.icon
      ? `${routeState.icon} ${routeState.title}`
      : routeState.title
    : t.ielts.title;
  const isPremiumRequired =
    query.error instanceof ApiClientError &&
    query.error.code === 'premium_required';

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={headerTitle} />

      {query.isLoading ? (
        <CardSkeletonList count={4} />
      ) : query.isError ? (
        isPremiumRequired ? (
          <Card className="p-6 text-center flex flex-col items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-accent-warning/15 text-accent-warning flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-base font-semibold text-tg-text">
              {t.ielts.lockedMessage}
            </h2>
            {query.error.message ? (
              <p className="text-sm text-tg-hint">{query.error.message}</p>
            ) : null}
            <Button onClick={() => navigate('/premium')} className="mt-1">
              {t.words.lockedCta}
            </Button>
          </Card>
        ) : (
          <ErrorState
            message={query.error instanceof Error ? query.error.message : undefined}
            onRetry={() => void query.refetch()}
          />
        )
      ) : items.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="w-6 h-6" />}
          title={t.ielts.emptyItems}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {items.map((item) => (
              <Card key={item.id} className="flex flex-col gap-2">
                <h3 className="text-base font-bold text-tg-text break-words">
                  {item.title}
                </h3>
                <p className="text-sm text-tg-hint whitespace-pre-wrap break-words leading-relaxed">
                  {item.content}
                </p>
              </Card>
            ))}
          </div>

          {query.hasNextPage ? (
            <Button
              variant="secondary"
              fullWidth
              disabled={query.isFetchingNextPage}
              onClick={() => void query.fetchNextPage()}
            >
              {query.isFetchingNextPage ? t.loading : t.loadMore}
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
}
