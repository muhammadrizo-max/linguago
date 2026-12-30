import { Bookmark, BookmarkCheck, Check, ChevronLeft } from 'lucide-react';
import { useT } from '../../i18n';
import type { Word } from '../../types';
import { PronounceButton } from './PronounceButton';

interface FlipStageProps {
  word: Word;
  index: number;
  total: number;
  flipped: boolean;
  saved: boolean;
  busy: boolean;
  onFlip: () => void;
  onPrev: () => void;
  onLearned: () => void;
  onToggleSaved: () => void;
}

export function FlipStage({
  word,
  index,
  total,
  flipped,
  saved,
  busy,
  onFlip,
  onPrev,
  onLearned,
  onToggleSaved,
}: FlipStageProps) {
  const t = useT();

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      <div className="flex items-center justify-between w-full text-xs">
        <span className="px-3 py-1 rounded-full bg-tg-surface border border-tg-border font-semibold text-tg-hint tabular-nums">
          {index + 1} / {total}
        </span>
      </div>

      <div className="relative w-full max-w-[440px]">
        <div className="absolute inset-0 rounded-2xl bg-tg-surface/50 border border-tg-border translate-y-4 scale-[0.93] pointer-events-none" />
        <div className="absolute inset-0 rounded-2xl bg-tg-surface/80 border border-tg-border translate-y-2 scale-[0.97] pointer-events-none" />

        <div
          role="button"
          tabIndex={0}
          onClick={onFlip}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onFlip();
            }
          }}
          className="perspective-1000 relative min-h-[320px] w-full cursor-pointer"
        >
          <div
            className={`relative min-h-[320px] w-full preserve-3d transition-transform duration-500 ${
              flipped ? 'rotate-y-180' : ''
            }`}
          >
            <div className="absolute inset-0 backface-hidden rounded-2xl bg-tg-surface border border-tg-border shadow-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-2">
              <div
                onClick={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                className="absolute top-3 right-3"
              >
                <PronounceButton word={word.word} />
              </div>
              <h2 className="text-3xl font-bold text-tg-text break-words">{word.word}</h2>
              {word.transcription ? (
                <p className="text-sm font-mono text-tg-hint">{word.transcription}</p>
              ) : null}
              {word.part_of_speech ? (
                <p className="text-xs text-tg-hint">{word.part_of_speech}</p>
              ) : null}
              <p className="text-xs text-tg-hint mt-4">{t.words.tapToFlip}</p>
            </div>

            <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-2xl bg-tg-surface border border-[var(--tg-button)]/50 shadow-2xl p-6 sm:p-8 flex flex-col items-center justify-center text-center gap-3">
              <p className="text-2xl font-bold text-accent-success break-words">
                {word.translation_uz}
              </p>
              {word.example ? (
                <div className="w-full rounded-xl bg-tg-secondary px-3.5 py-2.5 flex flex-col gap-1">
                  <p className="text-sm text-tg-text leading-relaxed">{word.example}</p>
                  {word.example_translation_uz ? (
                    <p className="text-xs text-tg-hint">{word.example_translation_uz}</p>
                  ) : null}
                </div>
              ) : null}
              <p className="text-xs text-tg-hint mt-2">{t.words.tapToFlipBack}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2.5 w-full max-w-[440px]">
        <button
          type="button"
          onClick={onPrev}
          disabled={index === 0}
          className="min-h-[44px] rounded-xl bg-tg-surface border border-tg-border text-tg-text text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-30"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>{t.words.prevCard}</span>
        </button>
        <button
          type="button"
          onClick={onToggleSaved}
          disabled={busy}
          className={`min-h-[44px] rounded-xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-50 ${
            saved
              ? 'bg-accent-warning/15 border-accent-warning/40 text-accent-warning'
              : 'bg-tg-surface border-tg-border text-tg-text hover:text-accent-warning'
          }`}
        >
          {saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
          <span>{saved ? t.words.savedWord : t.words.saveWord}</span>
        </button>
        <button
          type="button"
          onClick={onLearned}
          disabled={busy}
          className="min-h-[44px] rounded-xl bg-[var(--tg-button)] text-[var(--tg-button-text)] text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-50"
        >
          <Check className="w-4 h-4" />
          <span>{t.words.learnedBtn}</span>
        </button>
      </div>
    </div>
  );
}
