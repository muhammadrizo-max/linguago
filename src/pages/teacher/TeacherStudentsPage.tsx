import { useMemo, useState } from 'react';
import { Search, Users } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList } from '../../components/ui/Skeleton';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import { useTeacherStudents } from '../../hooks/useTeacherData';
import { useT } from '../../i18n';
import type { StudentSummary, TeacherSegment } from '../../types';

const SEGMENTS: TeacherSegment[] = ['all', 'premium', 'free'];

function formatDate(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString();
}

export function TeacherStudentsPage() {
  const t = useT();
  const [searchInput, setSearchInput] = useState('');
  const [segment, setSegment] = useState<TeacherSegment>('all');
  const debouncedQuery = useDebouncedValue(searchInput.trim(), 300);

  const studentsQuery = useTeacherStudents(debouncedQuery, segment);

  const students = useMemo<StudentSummary[]>(() => {
    if (!studentsQuery.data) return [];
    return studentsQuery.data.pages.flatMap((page) => page.items);
  }, [studentsQuery.data]);

  const getSegmentLabel = (seg: TeacherSegment): string => {
    switch (seg) {
      case 'all':
        return t.teacher.segmentAll;
      case 'premium':
        return t.teacher.segmentPremium;
      case 'free':
        return t.teacher.segmentFree;
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={t.teacher.studentsTitle}
        subtitle={t.teacher.studentsSubtitle}
      />

      <div className="grid grid-cols-3 gap-2 max-w-sm">
        {SEGMENTS.map((seg) => {
          const active = segment === seg;
          return (
            <button
              key={seg}
              type="button"
              aria-pressed={active}
              onClick={() => setSegment(seg)}
              className={`min-h-[44px] rounded-xl text-sm font-semibold border transition ${
                active
                  ? 'bg-[var(--tg-button)] text-[var(--tg-button-text)] border-transparent'
                  : 'bg-tg-surface text-tg-text border-tg-border hover:brightness-110'
              }`}
            >
              {getSegmentLabel(seg)}
            </button>
          );
        })}
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-tg-hint absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={searchInput}
          maxLength={60}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder={t.teacher.studentsSearch}
          aria-label={t.teacher.studentsSearch}
          className="min-h-[44px] w-full rounded-xl bg-tg-surface border border-tg-border pl-10 pr-3.5 text-sm text-tg-text placeholder:text-tg-hint/70 focus:border-[var(--tg-button)] focus:outline-none"
        />
      </div>

      {studentsQuery.isLoading ? (
        <CardSkeletonList count={4} />
      ) : studentsQuery.isError ? (
        <ErrorState
          message={
            studentsQuery.error instanceof Error
              ? studentsQuery.error.message
              : undefined
          }
          onRetry={() => void studentsQuery.refetch()}
        />
      ) : students.length === 0 ? (
        <EmptyState
          icon={<Users className="w-6 h-6" />}
          title={t.teacher.emptyStudents}
        />
      ) : (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {students.map((student) => {
              const cleanUsername = student.username?.trim().replace(/^@/, '') ?? '';
              const displayName =
                student.full_name?.trim() ||
                (cleanUsername ? `@${cleanUsername}` : 'Foydalanuvchi');
              const isPremium = student.plan.toLowerCase() === 'premium';

              return (
                <Card key={student.user_id} className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-accent-primary/15 text-accent-primary flex items-center justify-center font-bold shrink-0">
                        {(displayName.replace(/^@/, '').charAt(0) || 'F').toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-tg-text truncate">
                          {displayName}
                        </p>
                        {cleanUsername ? (
                          <p className="text-xs text-tg-hint truncate">
                            @{cleanUsername}
                          </p>
                        ) : null}
                      </div>
                    </div>

                    <span
                      className={`text-[11px] font-semibold uppercase tracking-wide shrink-0 ${
                        isPremium ? 'text-accent-warning' : 'text-tg-hint'
                      }`}
                    >
                      {isPremium ? t.teacher.planPremium : t.teacher.planFree}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-tg-border text-xs tabular-nums">
                    <div>
                      <p className="text-tg-hint">{t.teacher.wordsLearnedLabel}</p>
                      <p className="text-sm font-semibold text-tg-text mt-0.5">
                        {student.words_learned}
                      </p>
                    </div>
                    <div>
                      <p className="text-tg-hint">{t.teacher.testsDoneLabel}</p>
                      <p className="text-sm font-semibold text-tg-text mt-0.5">
                        {student.tests_done}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-tg-hint">{t.teacher.joinedLabel}</p>
                      <p className="text-xs font-medium text-tg-text mt-1 truncate">
                        {formatDate(student.referred_at)}
                      </p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {studentsQuery.hasNextPage ? (
            <Button
              variant="secondary"
              fullWidth
              disabled={studentsQuery.isFetchingNextPage}
              onClick={() => void studentsQuery.fetchNextPage()}
            >
              {studentsQuery.isFetchingNextPage ? t.loading : t.loadMore}
            </Button>
          ) : null}
        </div>
      )}
    </div>
  );
}
