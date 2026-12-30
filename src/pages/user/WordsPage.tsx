import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Check,
  EllipsisVertical,
  FolderKanban,
  GraduationCap,
  Lock,
  RotateCcw,
  Search,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList, Skeleton } from '../../components/ui/Skeleton';
import { FlipStage } from '../../components/words/FlipStage';
import { SwipeStage } from '../../components/words/SwipeStage';
import { UnitsGrid } from '../../components/words/UnitsGrid';
import { WordCard } from '../../components/words/WordCard';
import { WordsViewSheet } from '../../components/words/WordsViewSheet';
import { XAxisStage } from '../../components/words/XAxisStage';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import {
  useLevels,
  useProfile,
  useToggleWordState,
  useUnits,
  useWordsByUnitInfinite,
  useWordsFeedInfinite,
  useWordsInfinite,
} from '../../hooks/useLearnerData';
import { useT } from '../../i18n';
import { hapticImpact } from '../../lib/telegram';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';
import type { Level, Word, WordStudyMode, WordsViewMode } from '../../types';

function createSessionSeed(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function WordsPage() {
  const { level: routeLevel } = useParams();
  const navigate = useNavigate();
  const t = useT();
  const user = useAuthStore((s) => s.user);
  const wordsView = useUiStore((s) => s.wordsView);
  const lastWordStudyMode = useUiStore((s) => s.lastWordStudyMode);
  const setWordsView = useUiStore((s) => s.setWordsView);

  // One stable seed per Words screen session for deterministic feed pagination
  const [sessionSeed] = useState<string>(createSessionSeed);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedValue(searchInput.trim(), 300);
  const [selectedUnit, setSelectedUnit] = useState<string | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [advancingWordId, setAdvancingWordId] = useState<string | null>(null);
  const pendingScrollIndexRef = useRef<number | null>(null);

  const profileQuery = useProfile();
  const levelsQuery = useLevels();
  const levels = useMemo<Level[]>(() => levelsQuery.data ?? [], [levelsQuery.data]);

  const selectedLanguage = (user?.language ?? '').trim().toLowerCase();
  const contentLanguage = (profileQuery.data?.content_language ?? '').trim().toLowerCase();
  const isLanguageFallback = Boolean(
    selectedLanguage && contentLanguage && selectedLanguage !== contentLanguage,
  );
  const levelsEmpty = !levelsQuery.isLoading && !levelsQuery.isError && levels.length === 0;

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

  const inUnitsList = wordsView === 'units' && !selectedUnit;
  const inUnitDetail = wordsView === 'units' && Boolean(selectedUnit);
  const effectiveStudyMode: WordStudyMode = inUnitDetail
    ? lastWordStudyMode
    : wordsView === 'units'
      ? 'xaxis'
      : wordsView;

  const isSearching = Boolean(debouncedSearch) && !inUnitDetail && !inUnitsList;

  const wordsFeedQuery = useWordsFeedInfinite(
    activeLevelCode,
    sessionSeed,
    Boolean(activeLevelCode) && !isLocked && wordsView !== 'units' && !isSearching,
  );

  const wordsSearchQuery = useWordsInfinite(
    activeLevelCode,
    debouncedSearch,
    Boolean(activeLevelCode) && !isLocked && isSearching,
  );

  const unitsQuery = useUnits(
    activeLevelCode,
    Boolean(activeLevelCode) && !isLocked && wordsView === 'units',
  );

  const unitWordsQuery = useWordsByUnitInfinite(
    activeLevelCode,
    selectedUnit ?? '',
    sessionSeed,
    Boolean(activeLevelCode) && !isLocked && inUnitDetail,
  );

  const activeWordsQuery = inUnitDetail
    ? unitWordsQuery
    : isSearching
      ? wordsSearchQuery
      : wordsFeedQuery;

  const toggleWordState = useToggleWordState();

  const words = useMemo<Word[]>(() => {
    if (!activeWordsQuery.data) return [];
    return activeWordsQuery.data.pages.flatMap((page) => page.items);
  }, [activeWordsQuery.data]);

  const totalCount = activeWordsQuery.data?.pages[0]?.total ?? words.length;
  const hasNextPage = Boolean(activeWordsQuery.hasNextPage);
  const isFetchingNextPage = activeWordsQuery.isFetchingNextPage;
  const fetchNextPage = activeWordsQuery.fetchNextPage;

  // Prefetch next page when 5 or fewer cards remain
  useEffect(() => {
    if (
      !inUnitsList &&
      effectiveStudyMode !== 'list' &&
      words.length > 0 &&
      words.length - cardIndex <= 5 &&
      hasNextPage &&
      !isFetchingNextPage
    ) {
      void fetchNextPage();
    }
  }, [
    inUnitsList,
    effectiveStudyMode,
    words.length,
    cardIndex,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  ]);

  // Smoothly scroll to the next list card once it is rendered
  useEffect(() => {
    const idx = pendingScrollIndexRef.current;
    if (idx === null) return;
    const targetWord = words[idx];
    if (!targetWord) return;
    const el = document.querySelector<HTMLElement>(
      `[data-word-id="${CSS.escape(targetWord.id)}"]`,
    );
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    pendingScrollIndexRef.current = null;
  }, [words]);

  const handleSelectLevel = (lvl: Level) => {
    hapticImpact('light');
    setSelectedUnit(null);
    setCardIndex(0);
    setIsFlipped(false);
    pendingScrollIndexRef.current = null;
    navigate(`/words/${encodeURIComponent(lvl.code)}`);
  };

  const handleSelectViewMode = (mode: WordsViewMode) => {
    hapticImpact('light');
    setWordsView(mode);
    setCardIndex(0);
    setIsFlipped(false);
    pendingScrollIndexRef.current = null;
    if (mode !== 'units') {
      setSelectedUnit(null);
    }
  };

  const handleToggleSaved = (word: Word) => {
    toggleWordState.mutate({
      wordId: word.id,
      patch: { saved: !word.saved },
    });
  };

  const goPrev = () => {
    if (cardIndex <= 0) return;
    hapticImpact('light');
    setIsFlipped(false);
    setCardIndex((prev) => Math.max(0, prev - 1));
  };

  const goNextWithoutMarking = () => {
    if (cardIndex >= words.length - 1) {
      if (effectiveStudyMode === 'swipe' && words.length > 0) {
        setCardIndex(words.length);
        setIsFlipped(false);
      }
      return;
    }
    hapticImpact('light');
    setIsFlipped(false);
    setCardIndex((prev) => prev + 1);
  };

  const markLearnedAndAdvanceCard = async (word: Word) => {
    if (advancingWordId) return;
    setAdvancingWordId(word.id);
    try {
      await toggleWordState.mutateAsync({
        wordId: word.id,
        patch: { learned: true },
      });
      setIsFlipped(false);

      if (cardIndex >= words.length - 1 && hasNextPage && !isFetchingNextPage) {
        await fetchNextPage();
      }
      setCardIndex((prev) => prev + 1);
    } catch {
      // Error toast is already handled by useToggleWordState.onError
    } finally {
      setAdvancingWordId(null);
    }
  };

  const markLearnedAndAdvanceList = async (word: Word, index: number) => {
    if (advancingWordId) return;
    setAdvancingWordId(word.id);
    try {
      await toggleWordState.mutateAsync({
        wordId: word.id,
        patch: { learned: true },
      });

      const nextIndex = index + 1;
      const nextWord = words[nextIndex];
      if (nextWord) {
        const el = document.querySelector<HTMLElement>(
          `[data-word-id="${CSS.escape(nextWord.id)}"]`,
        );
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      } else if (hasNextPage && !isFetchingNextPage) {
        pendingScrollIndexRef.current = nextIndex;
        await fetchNextPage();
      }
    } catch {
      // Error toast is already handled by useToggleWordState.onError
    } finally {
      setAdvancingWordId(null);
    }
  };

  const safeIndex = Math.min(cardIndex, Math.max(0, words.length - 1));
  const activeWord = words[safeIndex];
  const deckCompleted =
    words.length > 0 && cardIndex >= words.length && !hasNextPage;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={t.words.title}
        subtitle={t.words.subtitle}
        action={
          <div className="flex items-center gap-2">
            {user?.role === 'teacher' ? (
              <Link to="/teacher" className="hidden sm:inline-flex">
                <Button variant="secondary" size="sm">
                  <GraduationCap className="w-4 h-4 text-accent-purple" />
                  <span>{t.teacherPanelBtn}</span>
                </Button>
              </Link>
            ) : null}
            <Button
              variant="secondary"
              size="icon"
              aria-label={t.words.viewButtonAria}
              onClick={() => setSheetOpen(true)}
            >
              <EllipsisVertical className="w-5 h-5" />
            </Button>
          </div>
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

      {isLanguageFallback && !levelsEmpty ? (
        <div
          role="status"
          className="rounded-2xl border border-accent-warning/30 bg-accent-warning/10 px-4 py-3 flex items-start gap-2.5 text-sm text-tg-text"
        >
          <AlertCircle className="w-4 h-4 text-accent-warning shrink-0 mt-0.5" />
          <p className="leading-snug">{t.words.fallbackLanguageBanner}</p>
        </div>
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
      ) : levelsEmpty ? (
        <Card className="p-5 flex flex-col items-center text-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-accent-warning/15 text-accent-warning flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
          <p className="text-sm text-tg-text leading-relaxed max-w-sm">
            {t.words.fallbackLanguageBanner}
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              void profileQuery.refetch();
              void levelsQuery.refetch();
            }}
          >
            <RotateCcw className="w-4 h-4" />
            <span>{t.retry}</span>
          </Button>
        </Card>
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

      {inUnitDetail && selectedUnit ? (
        <div className="flex items-center justify-between gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setSelectedUnit(null);
              setCardIndex(0);
              setIsFlipped(false);
              pendingScrollIndexRef.current = null;
            }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.words.backToUnits}</span>
          </Button>
          <p className="text-sm font-semibold text-tg-text truncate">{selectedUnit}</p>
        </div>
      ) : null}

      {!isLocked && activeLevelCode && !inUnitsList && !inUnitDetail ? (
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-tg-hint absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchInput}
              maxLength={60}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setCardIndex(0);
                setIsFlipped(false);
                pendingScrollIndexRef.current = null;
              }}
              placeholder={t.words.searchPlaceholder}
              aria-label={t.words.searchPlaceholder}
              className="min-h-[44px] w-full rounded-xl bg-tg-surface border border-tg-border pl-10 pr-3.5 text-sm text-tg-text placeholder:text-tg-hint/70 focus:border-[var(--tg-button)] focus:outline-none"
            />
          </div>
          {!activeWordsQuery.isLoading && !activeWordsQuery.isError ? (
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

      {/* UNITS LIST */}
      {!isLocked && activeLevelCode && inUnitsList ? (
        unitsQuery.isLoading ? (
          <CardSkeletonList count={4} />
        ) : unitsQuery.isError ? (
          <ErrorState
            message={unitsQuery.error instanceof Error ? unitsQuery.error.message : undefined}
            onRetry={() => void unitsQuery.refetch()}
          />
        ) : (unitsQuery.data ?? []).length === 0 ? (
          <EmptyState
            icon={<FolderKanban className="w-6 h-6" />}
            title={t.words.emptyUnits}
          />
        ) : (
          <UnitsGrid
            units={unitsQuery.data ?? []}
            onOpen={(unit) => {
              hapticImpact('light');
              setSelectedUnit(unit);
              setCardIndex(0);
              setIsFlipped(false);
              pendingScrollIndexRef.current = null;
            }}
            onShowAll={() => {
              setWordsView('xaxis');
              setSelectedUnit(null);
            }}
          />
        )
      ) : null}

      {/* WORDS CONTENT (LIST / X-AXIS / 3D FLIP / SWIPE) */}
      {!isLocked && activeLevelCode && !inUnitsList ? (
        activeWordsQuery.isLoading ? (
          <CardSkeletonList count={effectiveStudyMode === 'list' ? 6 : 1} />
        ) : activeWordsQuery.isError ? (
          <ErrorState
            message={
              activeWordsQuery.error instanceof Error
                ? activeWordsQuery.error.message
                : undefined
            }
            onRetry={() => void activeWordsQuery.refetch()}
          />
        ) : words.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-6 h-6" />}
            title={debouncedSearch ? t.words.emptySearch : t.words.empty}
          />
        ) : effectiveStudyMode === 'list' ? (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {words.map((word, index) => (
                <WordCard
                  key={word.id}
                  word={word}
                  onToggleSaved={handleToggleSaved}
                  onNext={(w) => void markLearnedAndAdvanceList(w, index)}
                  pending={
                    toggleWordState.isPending &&
                    toggleWordState.variables?.wordId === word.id &&
                    toggleWordState.variables?.patch.saved !== undefined
                  }
                  nextPending={advancingWordId === word.id}
                />
              ))}
            </div>

            {hasNextPage ? (
              <Button
                variant="secondary"
                fullWidth
                disabled={isFetchingNextPage}
                onClick={() => void fetchNextPage()}
              >
                {isFetchingNextPage ? t.loading : t.loadMore}
              </Button>
            ) : null}
          </div>
        ) : deckCompleted ? (
          <EmptyState
            icon={<Check className="w-6 h-6 text-accent-success" />}
            title={t.words.sessionDone}
            action={
              <Button
                onClick={() => {
                  setCardIndex(0);
                  setIsFlipped(false);
                }}
              >
                <RotateCcw className="w-4 h-4" />
                <span>{t.words.restartDeck}</span>
              </Button>
            }
          />
        ) : activeWord ? (
          <div
            className={`${
              effectiveStudyMode === 'xaxis' ? 'max-w-5xl' : 'max-w-lg'
            } mx-auto w-full flex flex-col gap-4`}
          >
            {/* X-AXIS MODE */}
            {effectiveStudyMode === 'xaxis' ? (
              <XAxisStage
                word={activeWord}
                prev={words[safeIndex - 1]}
                next={words[safeIndex + 1]}
                index={safeIndex}
                total={Math.max(totalCount, words.length)}
                unitName={inUnitDetail ? selectedUnit ?? undefined : undefined}
                revealed={isFlipped}
                saved={Boolean(activeWord.saved)}
                busy={advancingWordId === activeWord.id}
                onToggleReveal={() => {
                  hapticImpact('light');
                  setIsFlipped((v) => !v);
                }}
                onPrev={goPrev}
                onSkip={goNextWithoutMarking}
                onLearned={() => void markLearnedAndAdvanceCard(activeWord)}
                onToggleSaved={() => handleToggleSaved(activeWord)}
              />
            ) : null}

            {/* 3D FLIP MODE */}
            {effectiveStudyMode === 'flip' ? (
              <FlipStage
                word={activeWord}
                index={safeIndex}
                total={Math.max(totalCount, words.length)}
                flipped={isFlipped}
                saved={Boolean(activeWord.saved)}
                busy={advancingWordId === activeWord.id}
                onFlip={() => {
                  hapticImpact('light');
                  setIsFlipped((v) => !v);
                }}
                onPrev={goPrev}
                onLearned={() => void markLearnedAndAdvanceCard(activeWord)}
                onToggleSaved={() => handleToggleSaved(activeWord)}
              />
            ) : null}

            {/* SWIPE MODE */}
            {effectiveStudyMode === 'swipe' ? (
              <SwipeStage
                key={activeWord.id}
                word={activeWord}
                index={safeIndex}
                total={Math.max(totalCount, words.length)}
                onDecision={(d) =>
                  d === 'learned'
                    ? void markLearnedAndAdvanceCard(activeWord)
                    : goNextWithoutMarking()
                }
              />
            ) : null}
          </div>
        ) : null
      ) : null}

      <WordsViewSheet
        open={sheetOpen}
        activeMode={wordsView}
        onSelect={handleSelectViewMode}
        onClose={() => setSheetOpen(false)}
      />
    </div>
  );
}
