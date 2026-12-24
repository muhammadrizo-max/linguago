import { useMemo, useState } from 'react';
import { Bookmark, CheckCircle2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList } from '../../components/ui/Skeleton';
import { WordCard } from '../../components/words/WordCard';
import {
  useToggleWordState,
  useUserWordsInfinite,
} from '../../hooks/useLearnerData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';
import type { Word } from '../../types';

export function SavedPage() {
  const t = useT();
  const navigate = useNavigate();
  const [tab, setTab] = useState<'saved' | 'learned'>('saved');

  useTelegramBackButton(true, () => navigate('/more'));

  const query = useUserWordsInfinite(tab);
  const toggleWordState = useToggleWordState();

  const items = useMemo<Word[]>(() => {
    if (!query.data) return [];
    return query.data.pages.flatMap((page) => page.items);
  }, [query.data]);

  const handleToggleLearned = (word: Word) => {
    toggleWordState.mutate({
      wordId: word.id,
      patch: { learned: !word.learned },
    });
  };

  const handleToggleSaved = (word: Word) => {
    toggleWordState.mutate({
      wordId: word.id,
      patch: { saved: !word.saved },
    });
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t.words.savedTitle} subtitle={t.words.savedSubtitle} />

      <div
        role="tablist"
        className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-tg-surface border border-tg-border max-w-sm"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'saved'}
          onClick={() => setTab('saved')}
          className={`min-h-[44px] rounded-lg text-sm font-semibold transition ${
            tab === 'saved'
              ? 'bg-[var(--tg-button)] text-[var(--tg-button-text)]'
              : 'text-tg-hint hover:text-tg-text'
          }`}
        >
          {t.words.savedTab}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'learned'}
          onClick={() => setTab('learned')}
          className={`min-h-[44px] rounded-lg text-sm font-semibold transition ${
            tab === 'learned'
              ? 'bg-[var(--tg-button)] text-[var(--tg-button-text)]'
              : 'text-tg-hint hover:text-tg-text'
          }`}
        >
          {t.words.learnedTab}
        </button>
      </div>

      {query.isLoading ? (
        <CardSkeletonList count={4} />
      ) : query.isError ? (
        <ErrorState
          message={query.error instanceof Error ? query.error.message : undefined}
          onRetry={() => void query.refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={tab === 'saved' ? <Bookmark className="w-6 h-6" /> : <CheckCircle2 className="w-6 h-6" />}
          title={tab === 'saved' ? t.words.emptySaved : t.words.emptyLearned}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {items.map((word) => (
              <WordCard
                key={word.id}
                word={{
                  ...word,
                  saved: word.saved ?? tab === 'saved',
                  learned: word.learned ?? tab === 'learned',
                }}
                onToggleLearned={handleToggleLearned}
                onToggleSaved={handleToggleSaved}
              />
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
