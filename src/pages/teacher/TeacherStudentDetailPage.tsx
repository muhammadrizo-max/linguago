import { useNavigate, useParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import { useStudentProgress } from '../../hooks/useTeacherData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';

export function TeacherStudentDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const t = useT();

  useTelegramBackButton(true, () => navigate('/teacher/students'));

  const query = useStudentProgress(id);

  if (query.isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader title={t.teacher.studentProgressTitle} />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-44 rounded-2xl" />
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="flex flex-col gap-4">
        <PageHeader title={t.teacher.studentProgressTitle} />
        <ErrorState
          message={query.error instanceof Error ? query.error.message : undefined}
          onRetry={() => void query.refetch()}
        />
      </div>
    );
  }

  const data = query.data;
  if (!data) return null;

  const fullName = [data.student.first_name, data.student.last_name]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={fullName}
        subtitle={
          data.student.username ? `@${data.student.username}` : t.teacher.studentProgressTitle
        }
      />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="p-4">
          <p className="text-xs text-tg-hint">{t.status.streakDays}</p>
          <p className="text-2xl font-bold text-accent-warning tabular-nums mt-1">
            {data.streak_days}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-tg-hint">{t.status.learnedWords}</p>
          <p className="text-2xl font-bold text-tg-text tabular-nums mt-1">
            {data.learned_words}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-tg-hint">{t.status.testsTaken}</p>
          <p className="text-2xl font-bold text-accent-primary tabular-nums mt-1">
            {data.tests_taken}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-tg-hint">{t.status.accuracy}</p>
          <p className="text-2xl font-bold text-accent-success tabular-nums mt-1">
            {Math.round(data.accuracy)}%
          </p>
        </Card>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-tg-text">
          {t.teacher.recentTests}
        </h2>
        {data.recent_tests.length === 0 ? (
          <EmptyState title={t.teacher.emptyRecentTests} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.recent_tests.map((test) => (
              <Card key={`${test.test_id}-${test.completed_at}`} className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-tg-text truncate">
                    {test.title}
                  </p>
                  <p className="text-xs text-tg-hint mt-0.5 tabular-nums">
                    {test.level} · {new Date(test.completed_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right shrink-0 tabular-nums">
                  <p className="text-base font-bold text-accent-success">
                    {Math.round(test.percent)}%
                  </p>
                  <p className="text-xs text-tg-hint">
                    {test.correct}/{test.correct + test.wrong}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
