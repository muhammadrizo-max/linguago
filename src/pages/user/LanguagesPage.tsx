import { Check } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { useUpdateLanguage } from '../../hooks/useLearnerData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';
import { useAuthStore } from '../../store/authStore';
import { useUiStore } from '../../store/uiStore';
import type { AppLanguage } from '../../types';

export function LanguagesPage() {
  const t = useT();
  const navigate = useNavigate();
  const userLang = useAuthStore((s) => s.user?.language);
  const uiLang = useUiStore((s) => s.language);
  const activeLang: AppLanguage = userLang ?? uiLang ?? 'uz';
  const updateLanguage = useUpdateLanguage();

  useTelegramBackButton(true, () => navigate('/more'));

  const options: { code: AppLanguage; label: string; native: string }[] = [
    { code: 'uz', label: t.languages.uz, native: "O'zbekcha (Lotin)" },
    { code: 'ru', label: t.languages.ru, native: 'Русский' },
    { code: 'en', label: t.languages.en, native: 'English' },
  ];

  return (
    <div className="flex flex-col gap-4 max-w-xl">
      <PageHeader title={t.languages.title} subtitle={t.languages.subtitle} />

      <div className="flex flex-col gap-2.5">
        {options.map((opt) => {
          const selected = opt.code === activeLang;
          return (
            <button
              key={opt.code}
              type="button"
              disabled={updateLanguage.isPending}
              onClick={() => updateLanguage.mutate(opt.code)}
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
      </div>
    </div>
  );
}
