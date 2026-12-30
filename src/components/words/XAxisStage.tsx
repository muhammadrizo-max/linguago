import type { ReactNode } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { useT } from '../../i18n';
import type { Word } from '../../types';
import { PronounceButton } from './PronounceButton';

interface XAxisStageProps {
  word: Word;
  prev?: Word;
  next?: Word;
  index: number;
  total: number;
  unitName?: string;
  revealed: boolean;
  saved: boolean;
  busy: boolean;
  onToggleReveal: () => void;
  onPrev: () => void;
  onSkip: () => void;
  onLearned: () => void;
  onToggleSaved: () => void;
}

const TONE = {
  success: 'hover:bg-accent-success/15 hover:text-accent-success',
  warning: 'hover:bg-accent-warning/15 hover:text-accent-warning',
  danger: 'hover:bg-red-500/15 hover:text-red-400',
} as const;

function ActionButton({
  tone,
  icon,
  label,
  onClick,
  disabled,
}: {
  tone: keyof typeof TONE;
  icon: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`min-h-[44px] px-3 rounded-xl bg-tg-surface border border-tg-border text-tg-hint text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition active:scale-95 disabled:opacity-50 ${TONE[tone]}`}
    >
      {icon}
      <span className="truncate">{label}</span>
    </button>
  );
}

export function XAxisStage({
  word,
  prev,
  next,
  index,
  total,
  unitName,
  revealed,
  saved,
  busy,
  onToggleReveal,
  onPrev,
  onSkip,
  onLearned,
  onToggleSaved,
}: XAxisStageProps) {
  const t = useT();

  return (
    <div className="flex flex-col items-center gap-5 select-none">
      <div className="flex items-center gap-2.5 text-xs">
        <span className="px-3 py-1 rounded-full bg-tg-surface border border-tg-border font-semibold text-tg-hint tabular-nums">
          {index + 1} / {total}
        </span>
        {unitName ? (
          <span className="px-3 py-1 rounded-full bg-accent-primary/15 border border-accent-primary/30 font-semibold text-accent-primary">
            {unitName}
          </span>
        ) : null}
      </div>

      <div className="w-full flex items-center gap-3">
        <button
          type="button"
          onClick={onPrev}
          disabled={index === 0}
          aria-label={t.words.prevCard}
          className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full bg-tg-surface border border-tg-border text-tg-text flex items-center justify-center transition active:scale-90 disabled:opacity-30"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onPrev}
          disabled={!prev}
          aria-label={t.words.prevCard}
          className="hidden md:flex w-[180px] min-h-[220px] rounded-2xl bg-tg-surface/50 border border-tg-border p-5 items-center justify-center opacity-40 hover:opacity-60 transition disabled:pointer-events-none"
        >
          <span className="text-base font-bold text-tg-text truncate">{prev?.word ?? ''}</span>
        </button>

        <div
          role="button"
          tabIndex={0}
          onClick={onToggleReveal}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onToggleReveal();
            }
          }}
          className="relative flex-1 min-h-[320px] max-w-[440px] mx-auto rounded-2xl bg-tg-surface border border-tg-border hover:border-[var(--tg-button)] shadow-2xl p-6 sm:p-8 flex flex-col justify-between cursor-pointer transition-colors"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute top-3 right-3"
          >
            <PronounceButton word={word.word} />
          </div>

          <div className="flex flex-col items-center text-center gap-2 pt-4">
            <h2 className="text-3xl font-bold text-tg-text break-words">{word.word}</h2>
            {word.transcription ? (
              <p className="text-sm font-mono text-tg-hint">{word.transcription}</p>
            ) : null}
            {word.part_of_speech ? (
              <p className="text-xs text-tg-hint">{word.part_of_speech}</p>
            ) : null}
          </div>

          <div
            className="grid transition-[grid-template-rows,opacity] duration-300 ease-out"
            style={{
              gridTemplateRows: revealed ? '1fr' : '0fr',
              opacity: revealed ? 1 : 0,
            }}
          >
            <div className="overflow-hidden">
              <div className="pt-5 flex flex-col items-center gap-3 text-center">
                <p className="text-xl font-bold text-accent-success break-words">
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
              </div>
            </div>
          </div>

          {!revealed ? (
            <p className="text-center text-xs text-tg-hint pt-4">{t.words.tapToFlip}</p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onSkip}
          disabled={!next}
          aria-label={t.words.nextButton}
          className="hidden md:flex w-[180px] min-h-[220px] rounded-2xl bg-tg-surface/50 border border-tg-border p-5 items-center justify-center opacity-40 hover:opacity-60 transition disabled:pointer-events-none"
        >
          <span className="text-base font-bold text-tg-text truncate">{next?.word ?? ''}</span>
        </button>

        <button
          type="button"
          onClick={onSkip}
          disabled={!next}
          aria-label={t.words.nextButton}
          className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 rounded-full bg-tg-surface border border-tg-border text-tg-text flex items-center justify-center transition active:scale-90 disabled:opacity-30"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2.5 w-full max-w-[440px]">
        <ActionButton
          tone="success"
          icon={<Check className="w-4 h-4" />}
          label={t.words.learnedBtn}
          onClick={onLearned}
          disabled={busy}
        />
        <ActionButton
          tone="warning"
          icon={saved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
          label={saved ? t.words.savedWord : t.words.saveWord}
          onClick={onToggleSaved}
          disabled={busy}
        />
        <ActionButton
          tone="danger"
          icon={<RotateCcw className="w-4 h-4" />}
          label={t.words.reviewBtn}
          onClick={onSkip}
        />
      </div>

      <p className="text-center text-xs text-tg-hint">{t.words.xaxisHint}</p>
    </div>
  );
}
