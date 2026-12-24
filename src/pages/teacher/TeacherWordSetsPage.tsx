import { useMemo, useState, type FormEvent } from 'react';
import { BookMarked, ChevronRight, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Input } from '../../components/ui/Input';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList } from '../../components/ui/Skeleton';
import { Textarea } from '../../components/ui/Textarea';
import { useCreateWordSet, useTeacherWordSets } from '../../hooks/useTeacherData';
import { useT } from '../../i18n';
import { INPUT_LIMITS, sanitizeText } from '../../lib/sanitize';
import { wordSetFormSchema } from '../../schemas/api';
import type { WordSet } from '../../types';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'IELTS'];

export function TeacherWordSetsPage() {
  const t = useT();
  const setsQuery = useTeacherWordSets();
  const createSet = useCreateWordSet();

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [level, setLevel] = useState('A1');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const items = useMemo<WordSet[]>(() => {
    if (!setsQuery.data) return [];
    return setsQuery.data.pages.flatMap((page) => page.items);
  }, [setsQuery.data]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = {
      name: sanitizeText(name, INPUT_LIMITS.WORD_SET_NAME_MAX),
      level,
      description: sanitizeText(description, INPUT_LIMITS.WORD_SET_DESC_MAX) || undefined,
    };

    const parsed = wordSetFormSchema.safeParse(cleaned);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? t.errorGeneric);
      return;
    }

    setFormError(null);
    await createSet.mutateAsync(parsed.data);
    setName('');
    setDescription('');
    setShowForm(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={t.teacher.wordSetsTitle}
        subtitle={t.teacher.wordSetsSubtitle}
        action={
          <Button size="sm" onClick={() => setShowForm((v) => !v)}>
            <Plus className="w-4 h-4" />
            <span>{showForm ? t.cancel : t.teacher.createWordSet}</span>
          </Button>
        }
      />

      {showForm ? (
        <Card className="p-5">
          <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-3">
            <Input
              id="word-set-name"
              label={t.teacher.wordSetName}
              maxLength={INPUT_LIMITS.WORD_SET_NAME_MAX}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="word-set-level" className="text-xs font-medium text-tg-hint">
                {t.teacher.wordSetLevel}
              </label>
              <select
                id="word-set-level"
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="min-h-[44px] rounded-xl bg-tg-secondary border border-tg-border px-3.5 text-sm text-tg-text focus:border-[var(--tg-button)] focus:outline-none"
              >
                {LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>
            <Textarea
              id="word-set-desc"
              rows={2}
              label={t.teacher.wordSetDesc}
              maxLength={INPUT_LIMITS.WORD_SET_DESC_MAX}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            {formError ? <p className="text-xs text-accent-error">{formError}</p> : null}
            <Button type="submit" disabled={createSet.isPending} fullWidth>
              {createSet.isPending ? t.loading : t.create}
            </Button>
          </form>
        </Card>
      ) : null}

      {setsQuery.isLoading ? (
        <CardSkeletonList count={4} />
      ) : setsQuery.isError ? (
        <ErrorState
          message={
            setsQuery.error instanceof Error ? setsQuery.error.message : undefined
          }
          onRetry={() => void setsQuery.refetch()}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<BookMarked className="w-6 h-6" />}
          title={t.teacher.emptyWordSets}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {items.map((set) => (
              <Link
                key={set.id}
                to={`/teacher/word-sets/${encodeURIComponent(set.id)}`}
                state={{ wordSet: set }}
              >
                <Card className="h-full flex items-center justify-between gap-3 hover:brightness-110 transition">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-semibold text-tg-text truncate">
                      {set.name}
                    </h2>
                    <p className="text-xs text-tg-hint mt-0.5 tabular-nums">
                      {set.level}
                      {set.words_count !== undefined
                        ? ` · ${set.words_count} ${t.words.totalCount}`
                        : ''}
                    </p>
                    {set.description ? (
                      <p className="text-xs text-tg-hint mt-1.5 line-clamp-2">
                        {set.description}
                      </p>
                    ) : null}
                  </div>
                  <ChevronRight className="w-5 h-5 text-tg-hint shrink-0" />
                </Card>
              </Link>
            ))}
          </div>

          {setsQuery.hasNextPage ? (
            <Button
              variant="secondary"
              fullWidth
              disabled={setsQuery.isFetchingNextPage}
              onClick={() => void setsQuery.fetchNextPage()}
            >
              {setsQuery.isFetchingNextPage ? t.loading : t.loadMore}
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
}
