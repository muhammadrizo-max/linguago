import { BarChart3, ChevronRight, ClipboardList, Clock, Plus, Send } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList } from '../../components/ui/Skeleton';
import { useTeacherTests } from '../../hooks/useTeacherData';
import { useT } from '../../i18n';

function formatDateTime(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

export function TeacherTestsPage() {
  const t = useT();
  const testsQuery = useTeacherTests();
  const tests = testsQuery.data ?? [];

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={t.teacher.testsTitle}
        subtitle={t.teacher.testsSubtitle}
        action={
          <Link to="/teacher/tests/new">
            <Button size="sm">
              <Plus className="w-4 h-4" />
              <span>{t.teacher.createTest}</span>
            </Button>
          </Link>
        }
      />

      {testsQuery.isLoading ? (
        <CardSkeletonList count={4} />
      ) : testsQuery.isError ? (
        <ErrorState
          message={
            testsQuery.error instanceof Error ? testsQuery.error.message : undefined
          }
          onRetry={() => void testsQuery.refetch()}
        />
      ) : tests.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="w-6 h-6" />}
          title={t.teacher.emptyTests}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {tests.map((test) => {
            const levelsLabel = test.levels.length > 0 ? test.levels.join(', ') : '—';
            const orderLabel =
              test.order_type === 'sequential'
                ? t.teacher.orderSequential
                : t.teacher.orderRandom;

            return (
              <Link
                key={test.id}
                to={`/teacher/tests/${encodeURIComponent(test.id)}`}
                state={{ test }}
              >
                <Card className="h-full flex flex-col gap-3 hover:brightness-110 transition">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-semibold text-tg-text truncate">
                        {levelsLabel}
                      </h2>
                      <p className="text-xs text-tg-hint mt-0.5 tabular-nums">
                        {test.question_count} {t.teacher.questionsCount} · {orderLabel}
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-tg-hint shrink-0 mt-0.5" />
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-tg-hint tabular-nums pt-2 border-t border-tg-border">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {test.time_per_question}s
                    </span>
                    <span className="inline-flex items-center gap-1 text-accent-success font-medium">
                      <Send className="w-3.5 h-3.5" />
                      {test.sent_count} {t.teacher.sentCountLabel}
                    </span>
                    <span className="inline-flex items-center gap-1 ml-auto">
                      <BarChart3 className="w-3.5 h-3.5" />
                      {formatDateTime(test.created_at)}
                    </span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
