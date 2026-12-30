import { ArrowRight, FolderKanban } from 'lucide-react';
import { useT } from '../../i18n';

export interface UnitSummaryView {
  unit: string;
  learned: number;
  total: number;
}

interface UnitsGridProps {
  units: UnitSummaryView[];
  onOpen: (unit: string) => void;
  onShowAll: () => void;
}

export function UnitsGrid({ units, onOpen, onShowAll }: UnitsGridProps) {
  const t = useT();

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={onShowAll}
        className="self-end min-h-[40px] px-4 rounded-xl bg-tg-surface border border-tg-border text-xs font-semibold text-tg-text transition active:scale-95"
      >
        {t.words.showAllWords}
      </button>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {units.map((u) => {
          const pct = u.total > 0 ? Math.min(100, Math.round((u.learned / u.total) * 100)) : 0;
          return (
            <button
              key={u.unit}
              type="button"
              onClick={() => onOpen(u.unit)}
              className="group text-left rounded-2xl bg-tg-surface border border-tg-border hover:border-[var(--tg-button)] p-5 flex flex-col gap-4 transition active:scale-[0.99]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-accent-primary/15 text-accent-primary flex items-center justify-center shrink-0">
                    <FolderKanban className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-tg-text break-words">{u.unit}</h3>
                </div>
                <span className="text-xs font-mono text-tg-hint tabular-nums shrink-0">
                  {u.learned}/{u.total}
                </span>
              </div>

              <div className="h-2 w-full rounded-full bg-tg-secondary overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-accent-success to-emerald-300 transition-[width] duration-300"
                  style={{ width: `${pct}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-tg-hint">{pct}%</span>
                <span className="flex items-center gap-1.5 font-semibold text-accent-primary">
                  {t.words.startUnit}
                  <ArrowRight className="w-3.5 h-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
