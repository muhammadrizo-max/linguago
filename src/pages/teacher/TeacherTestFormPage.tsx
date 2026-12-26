import { useMemo, useState, type FormEvent } from 'react';
import { Check, Info, Search, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { useCreateTeacherTest, useTeacherWords } from '../../hooks/useTeacherData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useTelegramMainButton } from '../../hooks/useTelegramMainButton';
import { useT } from '../../i18n';
import { getTelegramInitData } from '../../lib/telegram';
import { teacherTestFormSchema } from '../../schemas/api';
import type { TeacherSegment, TeacherTestOrderType, TeacherWord } from '../../types';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'IELTS'] as const;
const SEGMENTS: TeacherSegment[] = ['all', 'premium', 'free'];

export function TeacherTestFormPage() {
  const t = useT();
  const navigate = useNavigate();
  const createTest = useCreateTeacherTest();
  const isInsideTelegram = Boolean(getTelegramInitData());

  useTelegramBackButton(true, () => navigate('/teacher/tests'));

  const [selectedLevels, setSelectedLevels] = useState<string[]>(['A1']);
  const [questionCount, setQuestionCount] = useState(10);
  const [orderType, setOrderType] = useState<TeacherTestOrderType>('random');
  const [timePerQuestion, setTimePerQuestion] = useState(20);
  const [recipients, setRecipients] = useState<TeacherSegment>('all');
  const [selectedWords, setSelectedWords] = useState<TeacherWord[]>([]);
  const [pickerLevel, setPickerLevel] = useState<string>('');
  const [pickerSearch, setPickerSearch] = useState('');
  const debouncedPickerSearch = useDebouncedValue(pickerSearch.trim(), 300);
  const [error, setError] = useState<string | null>(null);

  const wordsQuery = useTeacherWords(pickerLevel, debouncedPickerSearch, true);
  const pickerWords = useMemo<TeacherWord[]>(() => {
    if (!wordsQuery.data) return [];
    return wordsQuery.data.pages.flatMap((page) => page.items);
  }, [wordsQuery.data]);

  const selectedIds = useMemo(
    () => new Set(selectedWords.map((w) => w.id)),
    [selectedWords],
  );

  const toggleLevel = (lvl: string) => {
    setError(null);
    setSelectedLevels((prev) =>
      prev.includes(lvl) ? prev.filter((item) => item !== lvl) : [...prev, lvl],
    );
  };

  const toggleWord = (word: TeacherWord) => {
    setSelectedWords((prev) =>
      prev.some((item) => item.id === word.id)
        ? prev.filter((item) => item.id !== word.id)
        : [...prev, word],
    );
  };

  const getSegmentLabel = (seg: TeacherSegment): string => {
    switch (seg) {
      case 'all':
        return t.teacher.segmentAll;
      case 'premium':
        return t.teacher.segmentPremium;
      case 'free':
        return t.teacher.segmentFree;
    }
  };

  const submitForm = async () => {
    const parsed = teacherTestFormSchema.safeParse({
      levels: selectedLevels,
      question_count: questionCount,
      order_type: orderType,
      time_per_question: timePerQuestion,
      recipients,
      word_ids: selectedWords.map((w) => w.id),
    });

    if (!parsed.success) {
      const hasLevelsError = parsed.error.issues.some((i) => i.path[0] === 'levels');
      setError(
        hasLevelsError
          ? t.teacher.selectLevelsError
          : parsed.error.issues[0]?.message ?? t.errorGeneric,
      );
      return;
    }

    setError(null);
    try {
      await createTest.mutateAsync(parsed.data);
      navigate('/teacher/tests', { replace: true });
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : t.networkError);
    }
  };

  useTelegramMainButton({
    text: t.create,
    visible: isInsideTelegram,
    loading: createTest.isPending,
    onClick: () => void submitForm(),
  });

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitForm();
  };

  return (
    <form onSubmit={handleFormSubmit} className="flex flex-col gap-4 max-w-2xl">
      <PageHeader title={t.teacher.createTest} />

      <Card className="p-5 flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-tg-hint">{t.teacher.testLevelLabel}</p>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
            {LEVELS.map((lvl) => {
              const active = selectedLevels.includes(lvl);
              return (
                <button
                  key={lvl}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleLevel(lvl)}
                  className={`min-h-[44px] rounded-xl text-sm font-semibold border transition ${
                    active
                      ? 'bg-[var(--tg-button)] text-[var(--tg-button-text)] border-transparent'
                      : 'bg-tg-secondary text-tg-text border-tg-border hover:brightness-110'
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-tg-hint">
            {t.teacher.testRecipientsLabel}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {SEGMENTS.map((seg) => {
              const active = recipients === seg;
              return (
                <button
                  key={seg}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRecipients(seg)}
                  className={`min-h-[44px] rounded-xl text-sm font-semibold border transition ${
                    active
                      ? 'bg-[var(--tg-button)] text-[var(--tg-button-text)] border-transparent'
                      : 'bg-tg-secondary text-tg-text border-tg-border hover:brightness-110'
                  }`}
                >
                  {getSegmentLabel(seg)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="teacher-question-count"
              className="text-xs font-medium text-tg-hint"
            >
              {t.tests.questionCount}
            </label>
            <span className="text-sm font-semibold text-tg-text tabular-nums">
              {questionCount} {t.tests.questionsUnit}
            </span>
          </div>
          <input
            id="teacher-question-count"
            type="range"
            min={3}
            max={50}
            step={1}
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="w-full h-2 rounded-lg appearance-none bg-tg-secondary accent-[var(--tg-button)] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-tg-hint tabular-nums">
            <span>3</span>
            <span>50</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-tg-hint">{t.teacher.orderLabel}</p>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { value: 'random', label: t.teacher.orderRandom },
                { value: 'sequential', label: t.teacher.orderSequential },
              ] as const
            ).map((opt) => {
              const active = orderType === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setOrderType(opt.value)}
                  className={`min-h-[44px] rounded-xl px-3 text-sm font-medium border transition ${
                    active
                      ? 'bg-[var(--tg-button)] text-[var(--tg-button-text)] border-transparent'
                      : 'bg-tg-secondary text-tg-text border-tg-border hover:brightness-110'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="teacher-time-per-question"
              className="text-xs font-medium text-tg-hint"
            >
              {t.teacher.timePerQuestionLabel}
            </label>
            <span className="text-sm font-semibold text-tg-text tabular-nums">
              {timePerQuestion} {t.teacher.secondsUnit}
            </span>
          </div>
          <input
            id="teacher-time-per-question"
            type="range"
            min={5}
            max={120}
            step={1}
            value={timePerQuestion}
            onChange={(e) => setTimePerQuestion(Number(e.target.value))}
            className="w-full h-2 rounded-lg appearance-none bg-tg-secondary accent-[var(--tg-button)] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-tg-hint tabular-nums">
            <span>5s</span>
            <span>120s</span>
          </div>
        </div>
      </Card>

      <Card className="p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-tg-text">
            {t.teacher.testWordsPickerTitle}
          </h2>
          <span className="text-xs font-semibold text-accent-primary tabular-nums">
            {selectedWords.length} {t.teacher.testWordsSelected}
          </span>
        </div>

        {selectedWords.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {selectedWords.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => toggleWord(w)}
                className="inline-flex items-center gap-1 min-h-[32px] px-2.5 rounded-lg bg-accent-primary/15 text-accent-primary text-xs font-semibold hover:brightness-110 transition"
              >
                <span className="truncate max-w-[140px]">{w.word}</span>
                <X className="w-3.5 h-3.5 shrink-0" />
              </button>
            ))}
          </div>
        ) : null}

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-tg-hint absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={pickerSearch}
              maxLength={80}
              onChange={(e) => setPickerSearch(e.target.value)}
              placeholder={t.teacher.wordsSearchPlaceholder}
              aria-label={t.teacher.wordsSearchPlaceholder}
              className="min-h-[44px] w-full rounded-xl bg-tg-secondary border border-tg-border pl-9 pr-3 text-sm text-tg-text placeholder:text-tg-hint/70 focus:border-[var(--tg-button)] focus:outline-none"
            />
          </div>
          <select
            value={pickerLevel}
            aria-label={t.teacher.testLevelLabel}
            onChange={(e) => setPickerLevel(e.target.value)}
            className="min-h-[44px] rounded-xl bg-tg-secondary border border-tg-border px-3 text-sm text-tg-text focus:border-[var(--tg-button)] focus:outline-none sm:w-36"
          >
            <option value="">{t.teacher.wordsAllLevels}</option>
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>

        {wordsQuery.isLoading ? (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-12 rounded-xl" />
            <Skeleton className="h-12 rounded-xl" />
          </div>
        ) : wordsQuery.isError ? (
          <p className="text-xs text-accent-error">
            {wordsQuery.error instanceof Error
              ? wordsQuery.error.message
              : t.networkError}
          </p>
        ) : pickerWords.length === 0 ? (
          <p className="text-xs text-tg-hint text-center py-3">
            {t.teacher.wordsEmpty}
          </p>
        ) : (
          <div className="max-h-60 overflow-y-auto flex flex-col gap-1.5 pr-1">
            {pickerWords.map((word) => {
              const checked = selectedIds.has(word.id);
              return (
                <button
                  key={word.id}
                  type="button"
                  aria-pressed={checked}
                  onClick={() => toggleWord(word)}
                  className={`min-h-[44px] w-full rounded-xl px-3 py-2 text-left border flex items-center justify-between gap-2 transition ${
                    checked
                      ? 'bg-accent-primary/15 border-accent-primary/50 text-tg-text'
                      : 'bg-tg-secondary border-tg-border text-tg-text hover:brightness-110'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">
                      {word.word}
                      {word.daraja ? (
                        <span className="ml-2 text-[11px] font-medium text-tg-hint">
                          {word.daraja}
                        </span>
                      ) : null}
                    </p>
                    <p className="text-xs text-tg-hint truncate">
                      {word.translate || '—'}
                    </p>
                  </div>
                  {checked ? (
                    <Check className="w-4 h-4 text-accent-primary shrink-0" />
                  ) : null}
                </button>
              );
            })}

            {wordsQuery.hasNextPage ? (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                disabled={wordsQuery.isFetchingNextPage}
                onClick={() => void wordsQuery.fetchNextPage()}
              >
                {wordsQuery.isFetchingNextPage ? t.loading : t.loadMore}
              </Button>
            ) : null}
          </div>
        )}
      </Card>

      {error ? (
        <p role="alert" className="text-sm text-accent-error">
          {error}
        </p>
      ) : null}

      {!isInsideTelegram ? (
        <Button type="submit" disabled={createTest.isPending} fullWidth>
          {createTest.isPending ? t.loading : t.create}
        </Button>
      ) : null}

      <p className="flex items-center justify-center gap-1.5 text-xs text-tg-hint text-center">
        <Info className="w-3.5 h-3.5 shrink-0" />
        <span>{t.teacher.botDeliveryNote}</span>
      </p>
    </form>
  );
}
