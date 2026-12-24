interface BalanceBarProps {
  correct: number;
  wrong: number;
  correctLabel: string;
  wrongLabel: string;
}

export function BalanceBar({
  correct,
  wrong,
  correctLabel,
  wrongLabel,
}: BalanceBarProps) {
  const safeCorrect = Math.max(0, correct);
  const safeWrong = Math.max(0, wrong);
  const total = safeCorrect + safeWrong;
  const correctPct = total > 0 ? Math.round((safeCorrect / total) * 100) : 0;
  const wrongPct = total > 0 ? 100 - correctPct : 0;

  return (
    <div className="flex flex-col gap-3">
      <div
        className="h-3 w-full rounded-full overflow-hidden bg-tg-secondary flex"
        role="img"
        aria-label={`${correctLabel}: ${safeCorrect} (${correctPct}%), ${wrongLabel}: ${safeWrong} (${wrongPct}%)`}
      >
        {total > 0 ? (
          <>
            <div
              className="h-full bg-accent-success"
              style={{ width: `${correctPct}%` }}
            />
            <div
              className="h-full bg-accent-error"
              style={{ width: `${wrongPct}%` }}
            />
          </>
        ) : (
          <div className="h-full w-full bg-tg-border" />
        )}
      </div>

      <div className="flex items-center justify-between text-xs tabular-nums">
        <span className="text-tg-text font-medium">
          {correctLabel}: <span className="text-accent-success font-semibold">{safeCorrect}</span>{' '}
          <span className="text-tg-hint">({correctPct}%)</span>
        </span>
        <span className="text-tg-text font-medium">
          {wrongLabel}: <span className="text-accent-error font-semibold">{safeWrong}</span>{' '}
          <span className="text-tg-hint">({wrongPct}%)</span>
        </span>
      </div>
    </div>
  );
}
