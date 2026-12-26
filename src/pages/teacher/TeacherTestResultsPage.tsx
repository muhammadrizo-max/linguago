import { BarChart3 } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList, Skeleton } from '../../components/ui/Skeleton';
import {
  useTeacherTestResults,
  useTeacherTestStats,
} from '../../hooks/useTeacherData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';
import type { TeacherTest } from '../../types';

function formatDuration(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) return '—';
  const rounded = Math.round(seconds);
  if (rounded < 60) return `${rounded}s`;
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${mins}m ${secs}s`;
}

function formatDateTime(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

export function TeacherTestResultsPage() {
  const { id = '' } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const t = useT();

  useTelegramBackButton(true, () => navigate('/teacher/tests'));

  const testFromState = (location.state as { test?: TeacherTest } | null)?.test;
  const statsQuery = useTeacherTestStats(id);
  const query = useTeacherTestResults(id);
  const rows = query.data ?? [];
  const stats = statsQuery.data;

  const title = testFromState?.levels?.length
    ? `${testFromState.levels.join(', ')} · ${t.teacher.resultsTitle}`
    : t.teacher.resultsTitle;

  const subtitle = testFromState
    ? `${testFromState.question_count} ${t.teacher.questionsCount} · ${testFromState.time_per_question}s · ${testFromState.sent_count} ${t.teacher.sentCountLabel}`
    : undefined;

  const statsCards: Array<{ label: string; value: string }> = [];
  if (stats) {
    if (stats.sent_count != null) {
      statsCards.push({ label: t.teacher.testStatsSent, value: String(stats.sent_count) });
    }
    if (stats.started_count != null) {
      statsCards.push({
        label: t.teacher.testStatsStarted,
        value: String(stats.started_count),
      });
    }
    if (stats.completed_count != null) {
      statsCards.push({
        label: t.teacher.testStatsCompleted,
        value: String(stats.completed_count),
      });
    }
    if (stats.avg_percent != null) {
      statsCards.push({
        label: t.teacher.avgAccuracy,
        value: `${Math.round(stats.avg_percent)}%`,
      });
    } else if (stats.avg_score != null) {
      statsCards.push({
        label: t.teacher.testStatsAvgScore,
        value: String(Number(stats.avg_score.toFixed(1))),
      });
    }
    if (stats.avg_completion_time != null) {
      statsCards.push({
        label: t.teacher.testStatsAvgTime,
        value: formatDuration(stats.avg_completion_time),
      });
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={title} subtitle={subtitle} />

      <section className="flex flex-col gap-2.5">
        <h2 className="text-sm font-semibold text-tg-text">
          {t.teacher.testStatsTitle}
        </h2>
        {statsQuery.isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-20 rounded-2xl" />
            ))}
          </div>
        ) : statsQuery.isError ? (
          <ErrorState
            message={
              statsQuery.error instanceof Error
                ? statsQuery.error.message
                : undefined
            }
            onRetry={() => void statsQuery.refetch()}
          />
        ) : statsCards.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {statsCards.map((card) => (
              <Card key={card.label} className="p-4">
                <p className="text-xs text-tg-hint">{card.label}</p>
                <p className="text-2xl font-bold text-tg-text tabular-nums mt-1">
                  {card.value}
                </p>
              </Card>
            ))}
          </div>
        ) : null}
      </section>

      <section className="flex flex-col gap-2.5">
        <h2 className="text-sm font-semibold text-tg-text">
          {t.teacher.resultsTitle}
        </h2>

        {query.isLoading ? (
          <CardSkeletonList count={4} />
        ) : query.isError ? (
          <ErrorState
            message={query.error instanceof Error ? query.error.message : undefined}
            onRetry={() => void query.refetch()}
          />
        ) : rows.length === 0 ? (
          <EmptyState
            icon={<BarChart3 className="w-6 h-6" />}
            title={t.teacher.emptyResults}
          />
        ) : (
          <Card className="p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-tg-border bg-tg-secondary/50 text-xs font-medium text-tg-hint">
                    <th className="py-3 pl-4 pr-2 w-10">{t.teacher.colRank}</th>
                    <th className="py-3 px-2">{t.teacher.colStudent}</th>
                    <th className="py-3 px-2 text-right whitespace-nowrap">
                      {t.teacher.colScore}
                    </th>
                    <th className="py-3 px-2 text-right whitespace-nowrap">
                      {t.teacher.colTime}
                    </th>
                    <th className="py-3 pl-2 pr-4 text-right whitespace-nowrap">
                      {t.teacher.colDate}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-tg-border">
                  {rows.map((row, idx) => {
                    const cleanUsername = row.username?.trim().replace(/^@/, '') ?? '';
                    const displayName =
                      row.full_name?.trim() ||
                      (cleanUsername ? `@${cleanUsername}` : 'Foydalanuvchi');
                    const showSubUsername = Boolean(
                      row.full_name?.trim() && cleanUsername,
                    );
                    const ratio = row.total > 0 ? row.score / row.total : 0;

                    return (
                      <tr
                        key={`${row.student_id}-${idx}`}
                        className="hover:bg-tg-secondary/30"
                      >
                        <td className="py-3 pl-4 pr-2 tabular-nums font-bold text-tg-hint">
                          {idx + 1}
                        </td>
                        <td className="py-3 px-2 min-w-[140px]">
                          <p className="font-semibold text-tg-text truncate max-w-[200px]">
                            {displayName}
                          </p>
                          {showSubUsername ? (
                            <p className="text-xs text-tg-hint truncate max-w-[200px]">
                              @{cleanUsername}
                            </p>
                          ) : null}
                        </td>
                        <td
                          className={`py-3 px-2 text-right tabular-nums font-bold whitespace-nowrap ${
                            ratio >= 0.7
                              ? 'text-accent-success'
                              : ratio >= 0.4
                                ? 'text-accent-warning'
                                : 'text-accent-error'
                          }`}
                        >
                          {row.score}/{row.total}
                        </td>
                        <td className="py-3 px-2 text-right tabular-nums text-tg-hint whitespace-nowrap">
                          {formatDuration(row.completion_time)}
                        </td>
                        <td className="py-3 pl-2 pr-4 text-right tabular-nums text-xs text-tg-hint whitespace-nowrap">
                          {formatDateTime(row.completed_at)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </section>
    </div>
  );
}
