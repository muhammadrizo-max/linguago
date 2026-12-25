import { useEffect } from 'react';
import {
  ArrowLeftRight,
  Check,
  FolderKanban,
  LayoutGrid,
  MoveHorizontal,
  RotateCw,
} from 'lucide-react';
import { useT } from '../../i18n';
import type { WordsViewMode } from '../../types';

interface WordsViewSheetProps {
  open: boolean;
  activeMode: WordsViewMode;
  onSelect: (mode: WordsViewMode) => void;
  onClose: () => void;
}

export function WordsViewSheet({
  open,
  activeMode,
  onSelect,
  onClose,
}: WordsViewSheetProps) {
  const t = useT();

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const options: {
    mode: WordsViewMode;
    title: string;
    subtitle: string;
    icon: typeof LayoutGrid;
  }[] = [
    {
      mode: 'list',
      title: t.words.viewList,
      subtitle: t.words.viewListSub,
      icon: LayoutGrid,
    },
    {
      mode: 'xaxis',
      title: t.words.viewXAxis,
      subtitle: t.words.viewXAxisSub,
      icon: MoveHorizontal,
    },
    {
      mode: 'flip',
      title: t.words.viewFlip,
      subtitle: t.words.viewFlipSub,
      icon: RotateCw,
    },
    {
      mode: 'swipe',
      title: t.words.viewSwipe,
      subtitle: t.words.viewSwipeSub,
      icon: ArrowLeftRight,
    },
    {
      mode: 'units',
      title: t.words.viewUnits,
      subtitle: t.words.viewUnitsSub,
      icon: FolderKanban,
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="words-view-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-md rounded-t-3xl md:rounded-2xl bg-tg-secondary border border-tg-border p-5 pb-[calc(20px+env(safe-area-inset-bottom,0px))] md:pb-5 flex flex-col gap-3"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="w-10 h-1 rounded-full bg-tg-border mx-auto md:hidden"
        />
        <div className="flex items-center justify-between">
          <h2 id="words-view-sheet-title" className="text-lg font-bold text-tg-text">
            {t.words.viewSheetTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-3 text-sm font-medium text-tg-hint hover:text-tg-text rounded-xl"
          >
            {t.close}
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {options.map((opt) => {
            const Icon = opt.icon;
            const selected = activeMode === opt.mode;
            return (
              <button
                key={opt.mode}
                type="button"
                onClick={() => {
                  onSelect(opt.mode);
                  onClose();
                }}
                className={`min-h-[56px] w-full rounded-xl border px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition active:scale-[0.99] ${
                  selected
                    ? 'bg-accent-primary/15 border-accent-primary text-tg-text'
                    : 'bg-tg-surface border-tg-border text-tg-text hover:brightness-110'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      selected
                        ? 'bg-[var(--tg-button)] text-[var(--tg-button-text)]'
                        : 'bg-tg-secondary text-tg-hint'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{opt.title}</p>
                    <p className="text-xs text-tg-hint truncate">{opt.subtitle}</p>
                  </div>
                </div>
                {selected ? (
                  <Check className="w-5 h-5 text-accent-primary shrink-0" />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
