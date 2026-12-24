import {
  BookMarked,
  ChevronRight,
  ClipboardList,
  Share2,
  Settings,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import { useTeacherDashboard } from '../../hooks/useTeacherData';
import { useT } from '../../i18n';

export function TeacherDashboardPage() {
  const t = useT();
  const dashboardQuery = useTeacherDashboard();

  const quickLinks = [
    {
      to: '/teacher/word-sets',
      title: t.teacher.wordSetsTitle,
      subtitle: t.teacher.wordSetsSubtitle,
      icon: BookMarked,
      accent: 'text-accent-primary bg-accent-primary/15',
    },
    {
      to: '/teacher/students',
      title: t.teacher.studentsTitle,
      subtitle: t.teacher.studentsSubtitle,
      icon: Users,
      accent: 'text-accent-success bg-accent-success/15',
    },
    {
      to: '/teacher/tests',
      title: t.teacher.testsTitle,
      subtitle: t.teacher.testsSubtitle,
      icon: ClipboardList,
      accent: 'text-accent-purple bg-accent-purple/15',
    },
    {
      to: '/teacher/referral',
      title: t.teacher.referralTitle,
      subtitle: t.teacher.referralSubtitle,
      icon: Share2,
      accent: 'text-accent-warning bg-accent-warning/15',
    },
    {
      to: '/teacher/settings',
      title: t.teacher.settingsTitle,
      subtitle: t.teacher.settingsSubtitle,
      icon: Settings,
      accent: 'text-tg-hint bg-tg-secondary',
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t.teacher.dashboardTitle}
        subtitle={t.teacher.dashboardSubtitle}
      />

      {dashboardQuery.isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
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
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card className="p-4">
            <p className="text-xs text-tg-hint">{t.teacher.studentsTotal}</p>
            <p className="text-2xl font-bold text-tg-text tabular-nums mt-1">
              {dashboardQuery.data?.students_total ?? 0}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-tg-hint">{t.teacher.activeToday}</p>
            <p className="text-2xl font-bold text-accent-primary tabular-nums mt-1">
              {dashboardQuery.data?.active_today ?? 0}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-tg-hint">{t.teacher.testsPublished}</p>
            <p className="text-2xl font-bold text-accent-purple tabular-nums mt-1">
              {dashboardQuery.data?.tests_published ?? 0}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-tg-hint">{t.teacher.avgAccuracy}</p>
            <p className="text-2xl font-bold text-accent-success tabular-nums mt-1">
              {Math.round(dashboardQuery.data?.avg_accuracy ?? 0)}%
            </p>
          </Card>
        </div>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-tg-text">{t.teacher.quickLinks}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.to} to={item.to}>
                <Card className="h-full min-h-[68px] flex items-center justify-between gap-3 hover:brightness-110 transition">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${item.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-tg-text truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-tg-hint truncate">{item.subtitle}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-tg-hint shrink-0" />
                </Card>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
