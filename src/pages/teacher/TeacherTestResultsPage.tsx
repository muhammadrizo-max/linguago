import { useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList } from '../../components/ui/Skeleton';
import { useTeacherTestResults } from '../../hooks/useTeacherData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';
import type { TeacherTest, TestAttemptSummary } from '../../types';

export function TeacherTestResultsPage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const t = useT();

  useTelegramBackButton(true, () => navigate('/teacher/tests'));

  const testFromState = (location.state as { test?: TeacherTest } | null)?.test;
  const query = useTeacherTestResults(id);

  const attempts = useMemo<TestAttemptSummary[]>(() => {
    if (!query.data) return [];
    return query.data.pages.flatMap((page) => page.items);
  }, [query.data]);

  return (
    <div className="flex flex-col gap-4 max-w-2xl">
      <PageHeader
        title={testFromState?.title ?? t.teacher.resultsTitle}
        subtitle={
          testFromState
            ? `${testFromState.level} · ${t.teacher.resultsTitle}`
            : undefined
        }
      />

      {query.isLoading ? (
        <CardSkeletonList count={4} />
      ) : query.isError ? (
        <ErrorState
          message={query.error instanceof Error ? query.error.message : undefined}
          onRetry={() => void query.refetch()}
        />
      ) : attempts.length === 0 ? (
        <EmptyState
          icon={<BarChart3 className="w-6 h-6" />}
          title={t.teacher.emptyResults}
        />
      ) : (
        <div className="flex flex-col gap-3">
          {attempts.map((attempt) => (
            <Card key={attempt.id} className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-tg-text truncate">
                  {attempt.student_name}
                </p>
                <p className="text-xs text-tg-hint mt-0.5 tabular-nums">
                  {new Date(attempt.completed_at).toLocaleString()}
                </p>
              </div>
              <div className="text-right shrink-0 tabular-nums">
                <p
                  className={`text-base font-bold ${
                    attempt.percent >= 70
                      ? 'text-accent-success'
                      : attempt.percent >= 40
                        ? 'text-accent-warning'
                        : 'text-accent-error'
                  }`}
                >
                  {Math.round(attempt.percent)}%
                </p>
                <p className="text-xs text-tg-hint">
                  {attempt.correct}/{attempt.correct + attempt.wrong}
                </p>
              </div>
            </Card>
          ))}

          {query.hasNextPage ? (
            <Button
              variant="secondary"
              fullWidth
              disabled={query.isFetchingNextPage}
              onClick={() => void query.fetchNextPage()}
            >
              {query.isFetchingNextPage ? t.loading : t.loadMore}
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
}
