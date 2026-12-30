import { useQuery } from '@tanstack/react-query';
import { Trophy } from 'lucide-react';
import { fetchLeaderboard } from '../../api/leaderboard';
import { useT } from '../../i18n';
import { Card } from '../ui/Card';
import { ErrorState } from '../ui/ErrorState';

export function LeaderboardCard() {
  const t = useT();
  const query = useQuery({
    queryKey: ['leaderboard'],
    queryFn: fetchLeaderboard,
    staleTime: 60_000,
  });

  const rows = query.data?.rows ?? [];

  return (
    <Card className="p-5 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-tg-text flex items-center gap-2">
          <Trophy className="w-4 h-4 text-accent-warning" />
          <span>{t.status.leaderboardTitle}</span>
        </h2>
        <span className="text-xs text-tg-hint">{t.status.leaderboardSub}</span>
      </div>

      {query.isLoading ? (
        <p className="text-sm text-tg-hint">{t.loading}</p>
      ) : query.isError ? (
        <ErrorState
          message={query.error instanceof Error ? query.error.message : undefined}
          onRetry={() => void query.refetch()}
        />
      ) : rows.length === 0 ? (
        <p className="text-sm text-tg-hint">{t.status.leaderboardEmpty}</p>
      ) : (
        <ol className="flex flex-col gap-1.5 max-h-[420px] overflow-y-auto no-scrollbar">
          {rows.map((r) => (
            <li
              key={r.place}
              className={`flex items-center gap-3 rounded-xl px-3 py-2 border ${
                r.is_me
                  ? 'border-accent-primary/50 bg-accent-primary/10'
                  : 'border-tg-border bg-tg-surface'
              }`}
            >
              <span
                className={`w-7 text-center text-sm font-bold tabular-nums ${
                  r.place <= 3 ? 'text-accent-warning' : 'text-tg-hint'
                }`}
              >
                {r.place}
              </span>
              <span className="flex-1 min-w-0 truncate text-sm text-tg-text">
                {r.name}
                {r.is_me ? ` ${t.status.leaderboardYou}` : ''}
              </span>
              <span className="text-xs font-semibold tabular-nums text-tg-hint">
                {r.learned}
              </span>
            </li>
          ))}
        </ol>
      )}

      {query.data?.rewards_active ? (
        <div className="rounded-xl bg-accent-warning/10 border border-accent-warning/30 p-3 text-xs text-tg-text leading-relaxed">
          {t.status.leaderboardRewardsRule}
        </div>
      ) : null}
    </Card>
  );
}
