import { useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { useT } from '../../i18n';
import type { Word } from '../../types';
import { PronounceButton } from './PronounceButton';

interface SwipeStageProps {
  word: Word;
  index: number;
  total: number;
  onDecision: (decision: 'learned' | 'review') => void;
}

const THRESHOLD = 100;

export function SwipeStage({ word, index, total, onDecision }: SwipeStageProps) {
  const t = useT();
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const startX = useRef(0);
  const movedRef = useRef(0);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    startX.current = e.clientX;
    movedRef.current = 0;
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const delta = e.clientX - startX.current;
    movedRef.current = Math.abs(delta);
    setDx(delta);
  };

  const onUp = () => {
    if (!dragging) return;
    setDragging(false);
    if (dx > THRESHOLD) onDecision('learned');
    else if (dx < -THRESHOLD) onDecision('review');
    setDx(0);
  };

  const tilt = Math.max(-18, Math.min(18, dx / 12));
  const hint = dx > 40 ? 'learned' : dx < -40 ? 'review' : null;

  return (
    <div className="flex flex-col items-center gap-5 w-full">
      <div className="flex items-center justify-between w-full text-xs">
        <span className="px-3 py-1 rounded-full bg-tg-surface border border-tg-border font-semibold text-tg-hint tabular-nums">
          {index + 1} / {total}
        </span>
      </div>

      <div className="relative w-full max-w-[440px] min-h-[320px] select-none">
        <div className="absolute inset-0 rounded-2xl bg-tg-surface/50 border border-tg-border translate-y-4 scale-[0.93] pointer-events-none" />
        <div className="absolute inset-0 rounded-2xl bg-tg-surface/80 border border-tg-border translate-y-2 scale-[0.97] pointer-events-none" />

        <div
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onClick={() => {
            if (movedRef.current < 6) setRevealed((v) => !v);
          }}
          style={{
            transform: `translateX(${dx}px) rotate(${tilt}deg)`,
            transition: dragging ? 'none' : 'transform 0.35s cubic-bezier(0.22,1,0.36,1)',
            touchAction: 'pan-y',
          }}
          className="absolute inset-0 rounded-2xl bg-tg-surface border border-tg-border shadow-2xl p-6 sm:p-8 flex flex-col justify-between cursor-grab active:cursor-grabbing"
        >
          {hint ? (
            <span
              className={`absolute top-4 px-3 py-1 rounded-lg text-xs font-bold border ${
                hint === 'learned'
                  ? 'left-4 text-accent-success border-accent-success/50 bg-accent-success/10'
                  : 'right-4 text-red-400 border-red-400/50 bg-red-500/10'
              }`}
            >
              {hint === 'learned' ? t.words.learnedBtn : t.words.reviewBtn}
            </span>
          ) : null}

          <div
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute bottom-4 right-4"
          >
            <PronounceButton word={word.word} />
          </div>

          <div className="flex flex-col items-center text-center gap-2 pt-6">
            <h2 className="text-3xl font-bold text-tg-text break-words">{word.word}</h2>
            {word.transcription ? (
              <p className="text-sm font-mono text-tg-hint">{word.transcription}</p>
            ) : null}
          </div>

          <div className="flex flex-col items-center gap-3 text-center">
            {revealed ? (
              <>
                <p className="text-xl font-bold text-accent-success break-words">
                  {word.translation_uz}
                </p>
                {word.example ? (
                  <p className="text-sm text-tg-text leading-relaxed">{word.example}</p>
                ) : null}
              </>
            ) : (
              <p className="text-xs text-tg-hint">{t.words.tapToFlip}</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 w-full max-w-[440px]">
        <button
          type="button"
          onClick={() => onDecision('review')}
          className="min-h-[52px] rounded-2xl bg-tg-surface border border-tg-border text-red-400 font-semibold text-sm flex items-center justify-center gap-2 transition active:scale-95 hover:bg-red-500/10"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{t.words.reviewBtn}</span>
        </button>
        <button
          type="button"
          onClick={() => onDecision('learned')}
          className="min-h-[52px] rounded-2xl bg-tg-surface border border-tg-border text-accent-success font-semibold text-sm flex items-center justify-center gap-2 transition active:scale-95 hover:bg-accent-success/10"
        >
          <Check className="w-4 h-4" />
          <span>{t.words.learnedBtn}</span>
        </button>
      </div>

      <p className="text-center text-xs text-tg-hint">{t.words.swipeHint}</p>
    </div>
  );
}
