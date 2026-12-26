import { Trophy, Wallet } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList, Skeleton } from '../../components/ui/Skeleton';
import { useTeacherDashboard } from '../../hooks/useTeacherData';
import { useT } from '../../i18n';

function formatMoney(amount: number): string {
  return new Intl.NumberFormat('uz-UZ').format(amount);
}

export function TeacherDashboardPage() {
  const t = useT();
  const dashboardQuery = useTeacherDashboard();
  const data = dashboardQuery.data;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t.teacher.dashboardTitle}
        subtitle={t.teacher.dashboardSubtitle}
      />

      {dashboardQuery.isLoading ? (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={`fin-${i}`} className="h-24 rounded-2xl" />
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={`stat-${i}`} className="h-24 rounded-2xl" />
            ))}
          </div>
          <CardSkeletonList count={4} />
        </div>
      ) : dashboardQuery.isError ? (
        <ErrorState
          message={
            dashboardQuery.error instanceof Error
              ? dashboardQuery.error.message
              : undefined
          }
          onRetry={() => void dashboardQuery.refetch()}
        />
      ) : data ? (
        <>
          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Wallet className="w-4 h-4 text-accent-success shrink-0" />
              <h2 className="text-sm font-semibold text-tg-text">
                {t.teacher.financeTitle}
              </h2>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Card className="p-4 border-accent-success/30">
                <p className="text-xs text-tg-hint">{t.teacher.financeBalance}</p>
                <p className="text-xl font-bold text-accent-success tabular-nums mt-1 break-words">
                  {formatMoney(data.finance.balance)}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-tg-hint">{t.teacher.financeEarned}</p>
                <p className="text-xl font-bold text-tg-text tabular-nums mt-1 break-words">
                  {formatMoney(data.finance.total_earned)}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-tg-hint">{t.teacher.financePaid}</p>
                <p className="text-xl font-bold text-accent-primary tabular-nums mt-1 break-words">
                  {formatMoney(data.finance.total_paid)}
                </p>
              </Card>
              <Card className="p-4">
                <p className="text-xs text-tg-hint">{t.teacher.financeCommission}</p>
                <p className="text-xl font-bold text-accent-warning tabular-nums mt-1">
                  {data.finance.commission_percent}%
                </p>
              </Card>
            </div>
          </section>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            <Card className="p-4">
              <p className="text-xs text-tg-hint">{t.teacher.studentsTotal}</p>
              <p className="text-2xl font-bold text-tg-text tabular-nums mt-1">
                {data.total}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-tg-hint">{t.teacher.premiumCount}</p>
              <p className="text-2xl font-bold text-accent-warning tabular-nums mt-1">
                {data.premium}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-tg-hint">{t.teacher.freeCount}</p>
              <p className="text-2xl font-bold text-tg-text tabular-nums mt-1">
                {data.free}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-tg-hint">{t.teacher.activeToday}</p>
              <p className="text-2xl font-bold text-accent-primary tabular-nums mt-1">
                {data.today}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-tg-hint">{t.teacher.weekGrowth}</p>
              <p className="text-2xl font-bold text-accent-success tabular-nums mt-1">
                +{data.week_new}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-tg-hint">{t.teacher.monthGrowth}</p>
              <p className="text-2xl font-bold text-accent-success tabular-nums mt-1">
                +{data.month_new}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-tg-hint">{t.teacher.testsPublished}</p>
              <p className="text-2xl font-bold text-accent-purple tabular-nums mt-1">
                {data.tests_published}
              </p>
            </Card>
            <Card className="p-4">
              <p className="text-xs text-tg-hint">{t.teacher.avgAccuracy}</p>
              <p className="text-2xl font-bold text-accent-primary tabular-nums mt-1">
                {Math.round(data.avg_accuracy)}%
              </p>
            </Card>
          </div>

          <section className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-accent-warning shrink-0" />
              <h2 className="text-sm font-semibold text-tg-text">
                {t.teacher.topStudentsTitle}
              </h2>
            </div>

            {data.top_students.length === 0 ? (
              <EmptyState
                icon={<Trophy className="w-6 h-6" />}
                title={t.teacher.topStudentsEmpty}
              />
            ) : (
              <div className="flex flex-col gap-2">
                {data.top_students.map((student, index) => {
                  const cleanUsername = student.username?.trim().replace(/^@/, '') ?? '';
                  const displayName =
                    student.full_name?.trim() ||
                    (cleanUsername ? `@${cleanUsername}` : 'Foydalanuvchi');
                  const showSubUsername = Boolean(
                    student.full_name?.trim() && cleanUsername,
                  );

                  return (
                    <Card
                      key={student.user_id}
                      className="min-h-[60px] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                            index === 0
                              ? 'bg-accent-warning/20 text-accent-warning'
                              : index === 1
                                ? 'bg-tg-secondary text-tg-text'
                                : index === 2
                                  ? 'bg-accent-primary/15 text-accent-primary'
                                  : 'bg-tg-secondary/60 text-tg-hint'
                          }`}
                        >
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-tg-text truncate">
                            {displayName}
                          </p>
                          {showSubUsername ? (
                            <p className="text-xs text-tg-hint truncate">
                              @{cleanUsername}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      <div className="text-right shrink-0 tabular-nums">
                        <p className="text-sm font-bold text-tg-text">
                          {student.tests_done}
                        </p>
                        <p className="text-[11px] text-tg-hint">
                          {t.teacher.testsDoneLabel}
                        </p>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
