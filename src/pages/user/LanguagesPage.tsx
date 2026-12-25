import { Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import {
  useLearningLanguages,
  useUpdateLearningLanguage,
} from '../../hooks/useLearnerData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';
import { hapticNotification } from '../../lib/telegram';
import { useAuthStore } from '../../store/authStore';
import { useToastStore } from '../../store/toastStore';
import { useUiStore } from '../../store/uiStore';
import type { AppLanguage } from '../../types';

export function LanguagesPage() {
  const t = useT();
  const navigate = useNavigate();
  const pushToast = useToastStore((s) => s.push);

  const uiLang = useUiStore((s) => s.language);
  const setUiLang = useUiStore((s) => s.setLanguage);

  const activeLearningLang = useAuthStore((s) => s.user?.language ?? '');
  const languagesQuery = useLearningLanguages();
  const updateLearningLang = useUpdateLearningLanguage();

  useTelegramBackButton(true, () => navigate('/more'));

  const uiOptions: { code: AppLanguage; label: string; native: string }[] = [
    { code: 'uz', label: t.languages.uz, native: "O'zbekcha (Lotin)" },
    { code: 'ru', label: t.languages.ru, native: 'Русский' },
    { code: 'en', label: t.languages.en, native: 'English' },
  ];

  const handleSelectUiLang = (code: AppLanguage) => {
    setUiLang(code);
    hapticNotification('success');
    pushToast(
      'success',
      code === 'uz'
        ? "Til o'zgartirildi."
        : code === 'ru'
          ? 'Язык изменён.'
          : 'Language updated.',
    );
  };

  const handleSelectLearningLang = (code: string) => {
    // Only send codes explicitly returned by GET /languages; never send "uz"
    if (code === 'uz') return;
    const valid = (languagesQuery.data ?? []).some((item) => item.code === code);
    if (!valid) return;
    updateLearningLang.mutate(code);
  };

  return (
    <div className="flex flex-col gap-6 max-w-xl">
      <PageHeader title={t.languages.title} subtitle={t.languages.subtitle} />

      <section className="flex flex-col gap-2.5">
        <h2 className="text-sm font-semibold text-tg-text">
          {t.languages.interfaceSection}
        </h2>
        {uiOptions.map((opt) => {
          const selected = opt.code === uiLang;
          return (
            <button
              key={opt.code}
              type="button"
              onClick={() => handleSelectUiLang(opt.code)}
              className="text-left"
            >
              <Card
                className={`min-h-[60px] flex items-center justify-between gap-3 transition ${
                  selected
                    ? 'border-[var(--tg-button)] bg-accent-primary/10'
                    : 'hover:brightness-110'
                }`}
              >
                <div>
                  <p className="text-base font-semibold text-tg-text">{opt.label}</p>
                  <p className="text-xs text-tg-hint">{opt.native}</p>
                </div>
                {selected ? (
                  <Check className="w-5 h-5 text-[var(--tg-button)] shrink-0" />
                ) : null}
              </Card>
            </button>
          );
        })}
      </section>

      <section className="flex flex-col gap-2.5">
        <h2 className="text-sm font-semibold text-tg-text">
          {t.languages.learningSection}
        </h2>
        {languagesQuery.isLoading ? (
          <div className="flex flex-col gap-2.5">
            <Skeleton className="h-[60px] rounded-2xl" />
            <Skeleton className="h-[60px] rounded-2xl" />
          </div>
        ) : languagesQuery.isError ? (
          <ErrorState
            message={
              languagesQuery.error instanceof Error
                ? languagesQuery.error.message
                : undefined
            }
            onRetry={() => void languagesQuery.refetch()}
          />
        ) : (languagesQuery.data ?? []).length === 0 ? (
          <EmptyState title={t.languages.emptyLearning} />
        ) : (
          (languagesQuery.data ?? []).map((lang) => {
            const selected = lang.code === activeLearningLang;
            return (
              <button
                key={lang.code}
                type="button"
                disabled={updateLearningLang.isPending}
                onClick={() => handleSelectLearningLang(lang.code)}
                className="text-left"
              >
                <Card
                  className={`min-h-[60px] flex items-center justify-between gap-3 transition ${
                    selected
                      ? 'border-[var(--tg-button)] bg-accent-primary/10'
                      : 'hover:brightness-110'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {lang.flag ? (
                      <span className="text-xl shrink-0" aria-hidden="true">
                        {lang.flag}
                      </span>
                    ) : null}
                    <p className="text-base font-semibold text-tg-text truncate">
                      {lang.name}
                    </p>
                  </div>
                  {selected ? (
                    <Check className="w-5 h-5 text-[var(--tg-button)] shrink-0" />
                  ) : null}
                </Card>
              </button>
            );
          })
        )}
      </section>
    </div>
  );
}
