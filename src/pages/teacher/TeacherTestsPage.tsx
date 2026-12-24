import { useMemo, useState } from 'react';
import { BarChart3, ClipboardList, Plus, Send, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmSheet } from '../../components/ui/ConfirmSheet';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList } from '../../components/ui/Skeleton';
import {
  useDeleteTeacherTest,
  usePublishTeacherTest,
  useTeacherTests,
} from '../../hooks/useTeacherData';
import { useT } from '../../i18n';
import type { TeacherTest } from '../../types';

export function TeacherTestsPage() {
  const t = useT();
  const testsQuery = useTeacherTests();
  const publishTest = usePublishTeacherTest();
  const deleteTest = useDeleteTeacherTest();
  const [testToDelete, setTestToDelete] = useState<TeacherTest | null>(null);

  const tests = useMemo<TeacherTest[]>(() => {
    if (!testsQuery.data) return [];
    return testsQuery.data.pages.flatMap((page) => page.items);
  }, [testsQuery.data]);

  const handleConfirmDelete = async () => {
    if (!testToDelete) return;
    await deleteTest.mutateAsync(testToDelete.id);
    setTestToDelete(null);
  };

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
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {tests.map((test) => (
              <Card key={test.id} className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="text-base font-semibold text-tg-text truncate">
                      {test.title}
                    </h2>
                    <p className="text-xs text-tg-hint mt-0.5 tabular-nums">
                      {test.level} · {test.questions_count} {t.teacher.questionsCount} ·{' '}
                      <span
                        className={
                          test.status === 'published'
                            ? 'text-accent-success font-medium'
                            : 'text-accent-warning font-medium'
                        }
                      >
                        {test.status === 'published'
                          ? t.teacher.statusPublished
                          : t.teacher.statusDraft}
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    aria-label={t.delete}
                    onClick={() => setTestToDelete(test)}
                    className="min-h-[44px] min-w-[44px] -mt-1 -mr-1 rounded-xl text-accent-error hover:bg-accent-error/15 flex items-center justify-center shrink-0 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  {test.status === 'draft' ? (
                    <Button
                      size="sm"
                      variant="success"
                      className="flex-1"
                      disabled={publishTest.isPending}
                      onClick={() => publishTest.mutate(test.id)}
                    >
                      <Send className="w-4 h-4" />
                      <span>{t.teacher.publish}</span>
                    </Button>
                  ) : null}

                  <Link
                    to={`/teacher/tests/${encodeURIComponent(test.id)}`}
                    state={{ test }}
                    className="flex-1"
                  >
                    <Button size="sm" variant="secondary" fullWidth>
                      <BarChart3 className="w-4 h-4" />
                      <span>{t.teacher.viewResults}</span>
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>

          {testsQuery.hasNextPage ? (
            <Button
              variant="secondary"
              fullWidth
              disabled={testsQuery.isFetchingNextPage}
              onClick={() => void testsQuery.fetchNextPage()}
            >
              {testsQuery.isFetchingNextPage ? t.loading : t.loadMore}
            </Button>
          ) : null}
        </div>
      )}

      <ConfirmSheet
        open={Boolean(testToDelete)}
        title={t.delete}
        description={t.teacher.deleteTestConfirm}
        confirmLabel={t.delete}
        loading={deleteTest.isPending}
        onConfirm={() => void handleConfirmDelete()}
        onClose={() => setTestToDelete(null)}
      />
    </div>
  );
}
