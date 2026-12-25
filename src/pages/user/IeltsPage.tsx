import { ChevronRight, GraduationCap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList } from '../../components/ui/Skeleton';
import { useIeltsSections } from '../../hooks/useLearnerData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';

export function IeltsPage() {
  const t = useT();
  const navigate = useNavigate();
  const sectionsQuery = useIeltsSections();

  useTelegramBackButton(true, () => navigate('/more'));

  return (
    <div className="flex flex-col gap-4">
      <PageHeader title={t.ielts.title} subtitle={t.ielts.subtitle} />

      {sectionsQuery.isLoading ? (
        <CardSkeletonList count={4} />
      ) : sectionsQuery.isError ? (
        <ErrorState
          message={
            sectionsQuery.error instanceof Error ? sectionsQuery.error.message : undefined
          }
          onRetry={() => void sectionsQuery.refetch()}
        />
      ) : (sectionsQuery.data ?? []).length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="w-6 h-6" />}
          title={t.ielts.emptySections}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(sectionsQuery.data ?? []).map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => {
                navigate(`/ielts/${encodeURIComponent(section.id)}`, {
                  state: { title: section.title },
                });
              }}
              className="text-left"
            >
              <Card className="h-full flex items-center justify-between gap-3 hover:brightness-110 transition">
                <div className="min-w-0 flex-1">
                  <h2 className="text-base font-semibold text-tg-text truncate">
                    {section.title}
                  </h2>
                  <p className="text-xs text-tg-hint tabular-nums mt-1">
                    {section.items} {t.ielts.itemsUnit}
                  </p>
                </div>
                <ChevronRight className="w-5 h-5 text-tg-hint shrink-0" />
              </Card>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
