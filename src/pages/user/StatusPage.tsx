import { Flame } from 'lucide-react';
import { BalanceBar } from '../../components/charts/BalanceBar';
import { WeeklyBarChart } from '../../components/charts/WeeklyBarChart';
import { LeaderboardCard } from '../../components/stats/LeaderboardCard';
import { Card } from '../../components/ui/Card';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import { useStats, useWeeklyStats } from '../../hooks/useLearnerData';
import { useT } from '../../i18n';

export function StatusPage() {
  const t = useT();
  const statsQuery = useStats();
  const weeklyQuery = useWeeklyStats();

  if (statsQuery.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader title={t.status.title} subtitle={t.status.subtitle} />
        <Skeleton className="h-24 w-full rounded-2xl" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-52 w-full rounded-2xl" />
      </div>
    );
  }

  if (statsQuery.isError) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader title={t.status.title} subtitle={t.status.subtitle} />
        <ErrorState
          message={statsQuery.error instanceof Error ? statsQuery.error.message : undefined}
          onRetry={() => void statsQuery.refetch()}
        />
      </div>
    );
  }

  const stats = statsQuery.data;
  if (!stats) return null;

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t.status.title} subtitle={t.status.subtitle} />

      <Card className="p-5 flex items-center justify-between gap-4 border-accent-warning/30 bg-accent-warning/10">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-accent-warning/20 text-accent-warning flex items-center justify-center shrink-0">
            <Flame className="w-6 h-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-tg-text tabular-nums leading-tight">
              {stats.streak_days} {t.status.streakDays}
            </p>
            <p className="text-xs text-tg-hint mt-0.5">{t.status.streakSub}</p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="p-4">
          <p className="text-xs text-tg-hint">{t.status.learnedWords}</p>
          <p className="text-2xl font-bold text-tg-text tabular-nums mt-1">
            {stats.learned_words}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-tg-hint">{t.status.testsTaken}</p>
          <p className="text-2xl font-bold text-tg-text tabular-nums mt-1">
            {stats.tests_taken}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-tg-hint">{t.status.accuracy}</p>
          <p className="text-2xl font-bold text-accent-success tabular-nums mt-1">
            {Math.round(stats.accuracy)}%
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-tg-hint">{t.status.globalRank}</p>
          <p className="text-2xl font-bold text-accent-primary tabular-nums mt-1">
            {stats.global_rank !== null ? `#${stats.global_rank}` : t.status.unranked}
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5 flex flex-col gap-3">
          <h2 className="text-sm font-semibold text-tg-text">
            {t.status.weeklyTitle}
          </h2>
          {weeklyQuery.isLoading ? (
            <Skeleton className="h-40 w-full rounded-xl" />
          ) : weeklyQuery.isError ? (
            <ErrorState
              message={weeklyQuery.error instanceof Error ? weeklyQuery.error.message : undefined}
              onRetry={() => void weeklyQuery.refetch()}
            />
          ) : (
            <WeeklyBarChart
              data={weeklyQuery.data ?? []}
              correctLabel={t.tests.correct}
              wrongLabel={t.tests.wrong}
              emptyLabel={t.status.weeklyEmpty}
            />
          )}
        </Card>

        <Card className="p-5 flex flex-col justify-between gap-4">
          <h2 className="text-sm font-semibold text-tg-text">
            {t.status.balanceTitle}
          </h2>
          <BalanceBar
            correct={stats.correct_answers}
            wrong={stats.wrong_answers}
            correctLabel={t.status.correctAnswers}
            wrongLabel={t.status.wrongAnswers}
          />
        </Card>
      </div>

      <LeaderboardCard />
    </div>
  );
}
