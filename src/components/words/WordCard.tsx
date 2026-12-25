import { Bookmark, BookmarkCheck } from 'lucide-react';
import { useT } from '../../i18n';
import type { Word } from '../../types';
import { Card } from '../ui/Card';
import { PronounceButton } from './PronounceButton';

interface WordCardProps {
  word: Word;
  onToggleSaved: (word: Word) => void;
  onNext?: (word: Word) => void;
  pending?: boolean;
  nextPending?: boolean;
}

export function WordCard({
  word,
  onToggleSaved,
  onNext,
  pending = false,
  nextPending = false,
}: WordCardProps) {
  const t = useT();
  const isSaved = Boolean(word.saved);

  return (
    <Card className="flex flex-col gap-3" data-word-id={word.id}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            <h3 className="text-lg font-bold text-tg-text break-words">{word.word}</h3>
            {word.transcription ? (
              <span className="text-xs font-mono text-tg-hint">{word.transcription}</span>
            ) : null}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-tg-hint mt-0.5">
            <span>{word.level}</span>
            {word.part_of_speech ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{word.part_of_speech}</span>
              </>
            ) : null}
          </div>
        </div>

        <PronounceButton word={word.word} />
      </div>

      <p className="text-base font-semibold text-accent-success leading-snug">
        {word.translation_uz}
      </p>

      {word.example ? (
        <div className="rounded-xl bg-tg-secondary px-3 py-2.5 flex flex-col gap-1">
          <p className="text-sm text-tg-text leading-relaxed">{word.example}</p>
          {word.example_translation_uz ? (
            <p className="text-xs text-tg-hint leading-relaxed">
              {word.example_translation_uz}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="flex items-center gap-2 pt-0.5">
        <button
          type="button"
          disabled={pending}
          onClick={() => onToggleSaved(word)}
          className={`flex-1 min-h-[44px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 border transition active:scale-[0.98] disabled:opacity-60 ${
            isSaved
              ? 'bg-accent-primary/15 border-accent-primary/40 text-accent-primary'
              : 'bg-tg-secondary border-tg-border text-tg-text hover:brightness-110'
          }`}
        >
          {isSaved ? (
            <BookmarkCheck className="w-4 h-4 shrink-0" />
          ) : (
            <Bookmark className="w-4 h-4 shrink-0" />
          )}
          <span className="truncate">{isSaved ? t.words.savedWord : t.words.saveWord}</span>
        </button>

        {onNext ? (
          <button
            type="button"
            disabled={nextPending}
            onClick={() => onNext(word)}
            className="flex-1 min-h-[44px] px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 bg-[var(--tg-button)] text-[var(--tg-button-text)] border border-transparent transition active:scale-[0.98] hover:brightness-110 disabled:opacity-60"
          >
            <span className="truncate">
              {nextPending ? t.loading : t.words.nextButton}
            </span>
          </button>
        ) : null}
      </div>
    </Card>
  );
}
