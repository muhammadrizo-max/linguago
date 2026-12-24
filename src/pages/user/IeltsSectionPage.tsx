import { useMemo } from 'react';
import { BookOpen, Volume2 } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList } from '../../components/ui/Skeleton';
import { useIeltsSectionItems } from '../../hooks/useLearnerData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';
import { isSpeechSupported, speakEnglish } from '../../lib/speech';
import type { IeltsItem } from '../../types';

export function IeltsSectionPage() {
  const { sectionId = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const t = useT();
  const speechAvailable = isSpeechSupported();

  useTelegramBackButton(true, () => navigate('/ielts'));

  const query = useIeltsSectionItems(sectionId);
  const items = useMemo<IeltsItem[]>(() => {
    if (!query.data) return [];
    return query.data.pages.flatMap((page) => page.items);
  }, [query.data]);

  const titleFromState = (location.state as { title?: string } | null)?.title;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={titleFromState ?? t.ielts.title} />

      {query.isLoading ? (
        <CardSkeletonList count={4} />
      ) : query.isError ? (
        <ErrorState
          message={query.error instanceof Error ? query.error.message : undefined}
          onRetry={() => void query.refetch()}
        />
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
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-bold text-tg-text break-words">
                    {item.word}
                  </h3>
                  {speechAvailable ? (
                    <button
                      type="button"
                      onClick={() => speakEnglish(item.word)}
                      aria-label={t.words.pronounceAria}
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-accent-primary/15 text-accent-primary flex items-center justify-center shrink-0 hover:bg-accent-primary/25 transition"
                    >
                      <Volume2 className="w-5 h-5" />
                    </button>
                  ) : null}
                </div>
                <p className="text-sm font-semibold text-accent-success">
                  {item.translation_uz}
                </p>
                {item.example ? (
                  <p className="text-sm text-tg-hint rounded-xl bg-tg-secondary px-3 py-2 leading-relaxed">
                    {item.example}
                  </p>
                ) : null}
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
