import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmSheet } from '../../components/ui/ConfirmSheet';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Input } from '../../components/ui/Input';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList } from '../../components/ui/Skeleton';
import {
  useAddWordToSet,
  useDeleteWordFromSet,
  useDeleteWordSet,
  useTeacherWordSet,
} from '../../hooks/useTeacherData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';
import { INPUT_LIMITS, sanitizeText } from '../../lib/sanitize';
import { addWordFormSchema } from '../../schemas/api';
import type { Word, WordSet } from '../../types';

export function TeacherWordSetDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const t = useT();

  useTelegramBackButton(true, () => navigate('/teacher/word-sets'));

  const setQuery = useTeacherWordSet(id);
  const addWord = useAddWordToSet(id);
  const deleteWord = useDeleteWordFromSet(id);
  const deleteSet = useDeleteWordSet();

  const [word, setWord] = useState('');
  const [translation, setTranslation] = useState('');
  const [example, setExample] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDeleteSet, setConfirmDeleteSet] = useState(false);
  const [wordToDelete, setWordToDelete] = useState<Word | null>(null);

  const fallbackSet = (location.state as { wordSet?: WordSet } | null)?.wordSet;
  const wordSet = setQuery.data ?? fallbackSet;
  const words = wordSet?.words ?? [];

  const handleAddWord = async (e: FormEvent) => {
    e.preventDefault();
    const cleaned = {
      word: sanitizeText(word, INPUT_LIMITS.WORD_MAX),
      translation_uz: sanitizeText(translation, INPUT_LIMITS.TRANSLATION_MAX),
      example: sanitizeText(example, INPUT_LIMITS.EXAMPLE_MAX) || undefined,
    };

    const parsed = addWordFormSchema.safeParse(cleaned);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? t.errorGeneric);
      return;
    }

    setFormError(null);
    await addWord.mutateAsync(parsed.data);
    setWord('');
    setTranslation('');
    setExample('');
  };

  const handleConfirmDeleteSet = async () => {
    await deleteSet.mutateAsync(id);
    setConfirmDeleteSet(false);
    navigate('/teacher/word-sets', { replace: true });
  };

  const handleConfirmDeleteWord = async () => {
    if (!wordToDelete) return;
    await deleteWord.mutateAsync(wordToDelete.id);
    setWordToDelete(null);
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={wordSet?.name ?? t.teacher.wordSetsTitle}
        subtitle={wordSet ? `${wordSet.level}${wordSet.description ? ` · ${wordSet.description}` : ''}` : undefined}
        action={
          <Button
            variant="danger"
            size="sm"
            onClick={() => setConfirmDeleteSet(true)}
            aria-label={t.delete}
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">{t.delete}</span>
          </Button>
        }
      />

      <Card className="p-5">
        <h2 className="text-sm font-semibold text-tg-text mb-3">
          {t.teacher.addWordTitle}
        </h2>
        <form onSubmit={(e) => void handleAddWord(e)} className="flex flex-col gap-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              id="set-word-input"
              label={t.teacher.wordLabel}
              maxLength={INPUT_LIMITS.WORD_MAX}
              value={word}
              onChange={(e) => setWord(e.target.value)}
              required
            />
            <Input
              id="set-translation-input"
              label={t.teacher.translationLabel}
              maxLength={INPUT_LIMITS.TRANSLATION_MAX}
              value={translation}
              onChange={(e) => setTranslation(e.target.value)}
              required
            />
          </div>
          <Input
            id="set-example-input"
            label={t.teacher.exampleLabel}
            maxLength={INPUT_LIMITS.EXAMPLE_MAX}
            value={example}
            onChange={(e) => setExample(e.target.value)}
          />
          {formError ? <p className="text-xs text-accent-error">{formError}</p> : null}
          <Button type="submit" disabled={addWord.isPending}>
            <Plus className="w-4 h-4" />
            <span>{addWord.isPending ? t.loading : t.add}</span>
          </Button>
        </form>
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-tg-text">
          {t.teacher.wordsInSet} ({words.length})
        </h2>

        {setQuery.isLoading && !wordSet ? (
          <CardSkeletonList count={3} />
        ) : setQuery.isError && !wordSet ? (
          <ErrorState
            message={setQuery.error instanceof Error ? setQuery.error.message : undefined}
            onRetry={() => void setQuery.refetch()}
          />
        ) : words.length === 0 ? (
          <EmptyState title={t.teacher.emptySetWords} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {words.map((item) => (
              <Card key={item.id} className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-base font-bold text-tg-text break-words">
                    {item.word}
                  </p>
                  <p className="text-sm text-accent-success mt-0.5 break-words">
                    {item.translation_uz}
                  </p>
                  {item.example ? (
                    <p className="text-xs text-tg-hint mt-1.5 leading-relaxed">
                      {item.example}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => setWordToDelete(item)}
                  aria-label={t.delete}
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-accent-error/10 text-accent-error flex items-center justify-center shrink-0 hover:bg-accent-error/20 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </Card>
            ))}
          </div>
        )}
      </section>

      <ConfirmSheet
        open={confirmDeleteSet}
        title={t.delete}
        description={t.teacher.deleteWordSetConfirm}
        confirmLabel={t.delete}
        loading={deleteSet.isPending}
        onConfirm={() => void handleConfirmDeleteSet()}
        onClose={() => setConfirmDeleteSet(false)}
      />

      <ConfirmSheet
        open={Boolean(wordToDelete)}
        title={t.delete}
        description={t.teacher.deleteWordConfirm}
        confirmLabel={t.delete}
        loading={deleteWord.isPending}
        onConfirm={() => void handleConfirmDeleteWord()}
        onClose={() => setWordToDelete(null)}
      />
    </div>
  );
}
