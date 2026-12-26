import { useMemo, useState, type FormEvent } from 'react';
import { BookOpen, History, Pencil, Search, X } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Input } from '../../components/ui/Input';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList } from '../../components/ui/Skeleton';
import { Textarea } from '../../components/ui/Textarea';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import {
  usePatchTeacherWord,
  useTeacherWordEdits,
  useTeacherWords,
} from '../../hooks/useTeacherData';
import { useT } from '../../i18n';
import type { TeacherWord, TeacherWordField } from '../../types';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'IELTS'] as const;

const EDITABLE_FIELDS: Array<{
  field: TeacherWordField;
  label: string;
  multiline?: boolean;
}> = [
  { field: 'translate', label: 'translate' },
  { field: 'example1_en', label: 'example1_en', multiline: true },
  { field: 'example1_uz', label: 'example1_uz', multiline: true },
  { field: 'example2_en', label: 'example2_en', multiline: true },
  { field: 'example2_uz', label: 'example2_uz', multiline: true },
  { field: 'tur', label: 'tur' },
  { field: 'guruh', label: 'guruh' },
  { field: 'daraja', label: 'daraja' },
];

function formatDateTime(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

export function TeacherWordsPage() {
  const t = useT();
  const [activeTab, setActiveTab] = useState<'browse' | 'history'>('browse');
  const [levelFilter, setLevelFilter] = useState<string>('');
  const [searchInput, setSearchInput] = useState('');
  const debouncedQuery = useDebouncedValue(searchInput.trim(), 300);

  const wordsQuery = useTeacherWords(
    levelFilter,
    debouncedQuery,
    activeTab === 'browse',
  );
  const editsQuery = useTeacherWordEdits(activeTab === 'history');
  const patchWord = usePatchTeacherWord();

  const [editingWord, setEditingWord] = useState<TeacherWord | null>(null);
  const [selectedField, setSelectedField] = useState<TeacherWordField>('translate');
  const [editValue, setEditValue] = useState('');
  const [editError, setEditError] = useState<string | null>(null);

  const words = useMemo<TeacherWord[]>(() => {
    if (!wordsQuery.data) return [];
    return wordsQuery.data.pages.flatMap((page) => page.items);
  }, [wordsQuery.data]);

  const edits = editsQuery.data ?? [];

  const openEditor = (word: TeacherWord, initialField: TeacherWordField = 'translate') => {
    setEditingWord(word);
    setSelectedField(initialField);
    setEditValue(word[initialField] ?? '');
    setEditError(null);
  };

  const handleFieldChange = (field: TeacherWordField) => {
    setSelectedField(field);
    setEditError(null);
    if (editingWord) {
      setEditValue(
        field === 'daraja'
          ? (LEVELS.includes(editingWord.daraja as (typeof LEVELS)[number])
              ? editingWord.daraja
              : 'A1')
          : (editingWord[field] ?? ''),
      );
    }
  };

  const handleSaveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingWord) return;
    setEditError(null);

    try {
      await patchWord.mutateAsync({
        id: editingWord.id,
        field: selectedField,
        value: editValue.trim(),
      });
      setEditingWord(null);
    } catch (err) {
      setEditError(
        err instanceof Error && err.message.trim() ? err.message : t.networkError,
      );
    }
  };

  const activeFieldMeta = EDITABLE_FIELDS.find((f) => f.field === selectedField);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={t.teacher.wordsTitle}
        subtitle={t.teacher.wordsSubtitle}
      />

      <div className="grid grid-cols-2 gap-2 max-w-sm">
        <button
          type="button"
          aria-pressed={activeTab === 'browse'}
          onClick={() => setActiveTab('browse')}
          className={`min-h-[44px] rounded-xl text-sm font-semibold border inline-flex items-center justify-center gap-2 transition ${
            activeTab === 'browse'
              ? 'bg-[var(--tg-button)] text-[var(--tg-button-text)] border-transparent'
              : 'bg-tg-surface text-tg-text border-tg-border hover:brightness-110'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>{t.teacher.wordsTabBrowse}</span>
        </button>
        <button
          type="button"
          aria-pressed={activeTab === 'history'}
          onClick={() => setActiveTab('history')}
          className={`min-h-[44px] rounded-xl text-sm font-semibold border inline-flex items-center justify-center gap-2 transition ${
            activeTab === 'history'
              ? 'bg-[var(--tg-button)] text-[var(--tg-button-text)] border-transparent'
              : 'bg-tg-surface text-tg-text border-tg-border hover:brightness-110'
          }`}
        >
          <History className="w-4 h-4" />
          <span>{t.teacher.wordsTabHistory}</span>
        </button>
      </div>

      {activeTab === 'browse' ? (
        <>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-tg-hint absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchInput}
                maxLength={80}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={t.teacher.wordsSearchPlaceholder}
                aria-label={t.teacher.wordsSearchPlaceholder}
                className="min-h-[44px] w-full rounded-xl bg-tg-surface border border-tg-border pl-10 pr-3.5 text-sm text-tg-text placeholder:text-tg-hint/70 focus:border-[var(--tg-button)] focus:outline-none"
              />
            </div>

            <select
              value={levelFilter}
              aria-label={t.teacher.testLevelLabel}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="min-h-[44px] rounded-xl bg-tg-surface border border-tg-border px-3.5 text-sm text-tg-text focus:border-[var(--tg-button)] focus:outline-none sm:w-44"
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
            <CardSkeletonList count={4} />
          ) : wordsQuery.isError ? (
            <ErrorState
              message={
                wordsQuery.error instanceof Error
                  ? wordsQuery.error.message
                  : undefined
              }
              onRetry={() => void wordsQuery.refetch()}
            />
          ) : words.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="w-6 h-6" />}
              title={t.teacher.wordsEmpty}
            />
          ) : (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {words.map((word) => (
                  <Card key={word.id} className="flex flex-col gap-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="text-base font-bold text-tg-text truncate">
                            {word.word || '—'}
                          </h2>
                          {word.daraja ? (
                            <span className="text-[11px] font-semibold text-accent-primary shrink-0">
                              {word.daraja}
                            </span>
                          ) : null}
                        </div>
                        <p className="text-sm text-tg-hint break-words mt-0.5">
                          {word.translate || '—'}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label={t.edit}
                        onClick={() => openEditor(word)}
                        className="min-h-[44px] min-w-[44px] -mt-1 -mr-1 rounded-xl text-accent-primary hover:bg-accent-primary/15 flex items-center justify-center shrink-0 transition"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                    </div>

                    {word.example1_en ? (
                      <div className="text-xs text-tg-hint border-t border-tg-border pt-2 space-y-0.5">
                        <p className="text-tg-text/90 break-words">{word.example1_en}</p>
                        {word.example1_uz ? (
                          <p className="break-words">{word.example1_uz}</p>
                        ) : null}
                      </div>
                    ) : null}

                    {(word.tur || word.guruh) ? (
                      <p className="text-[11px] text-tg-hint">
                        {[word.tur, word.guruh].filter(Boolean).join(' · ')}
                      </p>
                    ) : null}
                  </Card>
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
          )}
        </>
      ) : editsQuery.isLoading ? (
        <CardSkeletonList count={4} />
      ) : editsQuery.isError ? (
        <ErrorState
          message={
            editsQuery.error instanceof Error ? editsQuery.error.message : undefined
          }
          onRetry={() => void editsQuery.refetch()}
        />
      ) : edits.length === 0 ? (
        <EmptyState
          icon={<History className="w-6 h-6" />}
          title={t.teacher.wordEditsEmpty}
        />
      ) : (
        <div className="flex flex-col gap-2.5">
          {edits.map((edit) => (
            <Card key={edit.id} className="flex flex-col gap-2">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-tg-text truncate">
                    {edit.word || `#${edit.word_id}`}
                    <span className="text-xs font-mono text-accent-primary ml-2">
                      {edit.field}
                    </span>
                  </p>
                </div>
                {edit.status ? (
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-tg-hint shrink-0">
                    {edit.status}
                  </span>
                ) : null}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="rounded-lg bg-tg-secondary/60 px-3 py-2">
                  <p className="text-tg-hint line-through break-words">
                    {edit.old_value || '—'}
                  </p>
                </div>
                <div className="rounded-lg bg-accent-success/10 border border-accent-success/20 px-3 py-2">
                  <p className="text-tg-text break-words">{edit.new_value || '—'}</p>
                </div>
              </div>

              <p className="text-[11px] text-tg-hint tabular-nums">
                {formatDateTime(edit.created_at)}
              </p>
            </Card>
          ))}
        </div>
      )}

      {editingWord ? (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="word-edit-modal-title"
          onClick={() => setEditingWord(null)}
        >
          <Card
            className="w-full sm:max-w-md rounded-b-none sm:rounded-2xl p-5 flex flex-col gap-4 max-h-[90dvh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h2
                  id="word-edit-modal-title"
                  className="text-base font-bold text-tg-text truncate"
                >
                  {t.teacher.wordEditTitle}
                </h2>
                <p className="text-xs text-tg-hint truncate">{editingWord.word}</p>
              </div>
              <button
                type="button"
                aria-label={t.close}
                onClick={() => setEditingWord(null)}
                className="min-h-[44px] min-w-[44px] -mr-2 rounded-xl text-tg-hint hover:text-tg-text flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSaveEdit(e)} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="word-edit-field"
                  className="text-xs font-medium text-tg-hint"
                >
                  {t.teacher.wordFieldLabel}
                </label>
                <select
                  id="word-edit-field"
                  value={selectedField}
                  onChange={(e) => handleFieldChange(e.target.value as TeacherWordField)}
                  className="min-h-[44px] rounded-xl bg-tg-secondary border border-tg-border px-3.5 text-sm font-mono text-tg-text focus:border-[var(--tg-button)] focus:outline-none"
                >
                  {EDITABLE_FIELDS.map((item) => (
                    <option key={item.field} value={item.field}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>

              {selectedField === 'daraja' ? (
                <div className="flex flex-col gap-2">
                  <p className="text-xs font-medium text-tg-hint">
                    {t.teacher.wordValueLabel}
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {LEVELS.map((lvl) => {
                      const active = editValue === lvl;
                      return (
                        <button
                          key={lvl}
                          type="button"
                          aria-pressed={active}
                          onClick={() => setEditValue(lvl)}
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
              ) : activeFieldMeta?.multiline ? (
                <Textarea
                  id="word-edit-value"
                  label={t.teacher.wordValueLabel}
                  rows={3}
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                />
              ) : (
                <Input
                  id="word-edit-value"
                  label={t.teacher.wordValueLabel}
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                />
              )}

              {editError ? (
                <p role="alert" className="text-sm text-accent-error">
                  {editError}
                </p>
              ) : null}

              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setEditingWord(null)}
                >
                  {t.cancel}
                </Button>
                <Button type="submit" disabled={patchWord.isPending}>
                  {patchWord.isPending ? t.loading : t.save}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      ) : null}
    </div>
  );
}
