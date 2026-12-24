import { useMemo, useState } from 'react';
import { BookOpen, GraduationCap, Lock, Search } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList, Skeleton } from '../../components/ui/Skeleton';
import { WordCard } from '../../components/words/WordCard';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import {
  useLevels,
  useToggleWordState,
  useWordsInfinite,
} from '../../hooks/useLearnerData';
import { useT } from '../../i18n';
import { hapticImpact } from '../../lib/telegram';
import { useAuthStore } from '../../store/authStore';
import type { Level, Word } from '../../types';

export function WordsPage() {
  const { level: routeLevel } = useParams();
  const navigate = useNavigate();
  const t = useT();
  const user = useAuthStore((s) => s.user);
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 300);

  const levelsQuery = useLevels();
  const levels = useMemo<Level[]>(() => levelsQuery.data ?? [], [levelsQuery.data]);

  const activeLevelObj = useMemo<Level | undefined>(() => {
    if (levels.length === 0) return undefined;
    if (routeLevel) {
      const matched = levels.find(
        (lvl) => lvl.code.toLowerCase() === routeLevel.toLowerCase(),
      );
      if (matched) return matched;
    }
    return levels.find((lvl) => !lvl.locked) ?? levels[0];
  }, [levels, routeLevel]);

  const activeLevelCode = activeLevelObj?.code ?? '';
  const isLocked = Boolean(activeLevelObj?.locked);

  const wordsQuery = useWordsInfinite(
    activeLevelCode,
    debouncedSearch,
    Boolean(activeLevelCode) && !isLocked,
  );

  const toggleWordState = useToggleWordState();

  const words = useMemo<Word[]>(() => {
    if (!wordsQuery.data) return [];
    return wordsQuery.data.pages.flatMap((page) => page.items);
  }, [wordsQuery.data]);

  const totalCount = wordsQuery.data?.pages[0]?.total ?? 0;

  const handleSelectLevel = (lvl: Level) => {
    hapticImpact('light');
    navigate(`/words/${encodeURIComponent(lvl.code)}`);
  };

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
      <PageHeader
        title={t.words.title}
        subtitle={t.words.subtitle}
        action={
          user?.role === 'teacher' ? (
            <Link to="/teacher" className="hidden sm:inline-flex">
              <Button variant="secondary" size="sm">
                <GraduationCap className="w-4 h-4 text-accent-purple" />
                <span>{t.teacherPanelBtn}</span>
              </Button>
            </Link>
          ) : null
        }
      />

      {user?.role === 'teacher' ? (
        <Link to="/teacher" className="sm:hidden">
          <Button variant="secondary" fullWidth>
            <GraduationCap className="w-4 h-4 text-accent-purple" />
            <span>{t.teacherPanelBtn}</span>
          </Button>
        </Link>
      ) : null}

      {levelsQuery.isLoading ? (
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-11 w-16 shrink-0 rounded-xl" />
          ))}
        </div>
      ) : levelsQuery.isError ? (
        <ErrorState
          message={levelsQuery.error instanceof Error ? levelsQuery.error.message : undefined}
          onRetry={() => void levelsQuery.refetch()}
        />
      ) : (
        <div
          className="flex gap-2 overflow-x-auto no-scrollbar pb-1"
          role="tablist"
          aria-label={t.words.title}
        >
          {levels.map((lvl) => {
            const active = lvl.code === activeLevelCode;
            return (
              <button
                key={lvl.code}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectLevel(lvl)}
                className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border transition active:scale-95 ${
                  active
                    ? 'bg-[var(--tg-button)] text-[var(--tg-button-text)] border-transparent'
                    : 'bg-tg-surface text-tg-text border-tg-border hover:brightness-110'
                }`}
              >
                <span>{lvl.code}</span>
                {lvl.locked ? <Lock className="w-3.5 h-3.5 opacity-80" /> : null}
              </button>
            );
          })}
        </div>
      )}

      {!isLocked && activeLevelCode ? (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-tg-hint absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchInput}
              maxLength={60}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t.words.searchPlaceholder}
              aria-label={t.words.searchPlaceholder}
              className="min-h-[44px] w-full rounded-xl bg-tg-surface border border-tg-border pl-10 pr-3.5 text-sm text-tg-text placeholder:text-tg-hint/70 focus:border-[var(--tg-button)] focus:outline-none"
            />
          </div>
          {!wordsQuery.isLoading && !wordsQuery.isError ? (
            <p className="text-xs text-tg-hint tabular-nums shrink-0">
              {activeLevelObj?.name ?? activeLevelCode} · {totalCount} {t.words.totalCount}
            </p>
          ) : null}
        </div>
      ) : null}

      {isLocked && activeLevelObj ? (
        <Card className="p-6 text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-accent-warning/15 text-accent-warning flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-semibold text-tg-text">{activeLevelObj.name}</h2>
          <p className="text-sm text-tg-hint">{t.words.lockedTitle}</p>
          <Button onClick={() => navigate('/premium')} className="mt-1">
            {t.words.lockedCta}
          </Button>
        </Card>
      ) : null}

      {!isLocked && activeLevelCode ? (
        wordsQuery.isLoading ? (
          <CardSkeletonList count={6} />
        ) : wordsQuery.isError ? (
          <ErrorState
            message={wordsQuery.error instanceof Error ? wordsQuery.error.message : undefined}
            onRetry={() => void wordsQuery.refetch()}
          />
        ) : words.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-6 h-6" />}
            title={debouncedSearch ? t.words.emptySearch : t.words.empty}
          />
        ) : (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {words.map((word) => (
                <WordCard
                  key={word.id}
                  word={word}
                  onToggleLearned={handleToggleLearned}
                  onToggleSaved={handleToggleSaved}
                  pending={
                    toggleWordState.isPending &&
                    toggleWordState.variables?.wordId === word.id
                  }
                />
              ))}
            </div>

            {wordsQuery.hasNextPage ? (
              <Button
                variant="secondary"
                fullWidth
                disabled={wordsQuery.isFetchingNextPage}
                onClick={() => void wordsQuery.fetchNextPage()}
              >
                {wordsQuery.isFetchingNextPage ? t.loading : t.loadMore}
              </Button>
            ) : null}
          </div>
        )
      ) : null}
    </div>
  );
}
