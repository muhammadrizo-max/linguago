import { useMemo } from 'react';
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
import type { IeltsSection } from '../../types';

const IELTS_SECTION_ORDER: { key: string; fallbackIcon: string }[] = [
  { key: 'writing', fallbackIcon: '✍️' },
  { key: 'reading', fallbackIcon: '📖' },
  { key: 'listening', fallbackIcon: '🎧' },
  { key: 'speaking', fallbackIcon: '🗣' },
];

function getCanonicalSectionIndex(section: IeltsSection): number {
  const haystack = `${section.id} ${section.title}`.toLowerCase();
  return IELTS_SECTION_ORDER.findIndex((entry) => haystack.includes(entry.key));
}

function getSectionIcon(section: IeltsSection): string {
  if (section.icon) return section.icon;
  const idx = getCanonicalSectionIndex(section);
  return IELTS_SECTION_ORDER[idx]?.fallbackIcon ?? '📘';
}

export function IeltsPage() {
  const t = useT();
  const navigate = useNavigate();
  const sectionsQuery = useIeltsSections();

  useTelegramBackButton(true, () => navigate('/more'));

  const sections = useMemo<IeltsSection[]>(() => {
    const raw = sectionsQuery.data ?? [];
    const seen = new Set<number>();
    const canonical: { section: IeltsSection; idx: number }[] = [];

    for (const section of raw) {
      const idx = getCanonicalSectionIndex(section);
      if (idx >= 0 && !seen.has(idx)) {
        seen.add(idx);
        canonical.push({ section, idx });
      }
    }

    if (canonical.length > 0) {
      return canonical.sort((a, b) => a.idx - b.idx).map((entry) => entry.section);
    }

    return raw.slice(0, 4);
  }, [sectionsQuery.data]);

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
      ) : sections.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="w-6 h-6" />}
          title={t.ielts.emptySections}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {sections.map((section) => {
            const icon = getSectionIcon(section);
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => {
                  navigate(`/ielts/${encodeURIComponent(section.id)}`, {
                    state: { title: section.title, icon, itemsCount: section.items },
                  });
                }}
                className="text-left"
              >
                <Card className="h-full min-h-[76px] flex items-center justify-between gap-3 hover:brightness-110 transition active:scale-[0.99]">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className="w-11 h-11 rounded-xl bg-tg-secondary border border-tg-border flex items-center justify-center text-xl shrink-0"
                      aria-hidden="true"
                    >
                      {icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-base font-semibold text-tg-text truncate">
                        {section.title}
                      </h2>
                      <p className="text-xs text-tg-hint tabular-nums mt-0.5">
                        {section.items} {t.ielts.itemsUnit}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-tg-hint shrink-0" />
                </Card>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
