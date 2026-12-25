import {
  Bell,
  Bookmark,
  ChevronRight,
  Globe,
  GraduationCap,
  LayoutDashboard,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { useT } from '../../i18n';
import { useAuthStore } from '../../store/authStore';
import { getUserDisplayName } from '../../types';

export function MorePage() {
  const t = useT();
  const user = useAuthStore((s) => s.user);

  const items = [
    {
      to: '/saved',
      title: t.more.saved,
      subtitle: t.more.savedSub,
      icon: Bookmark,
      accent: 'text-accent-primary bg-accent-primary/15',
    },
    {
      to: '/ielts',
      title: t.more.ielts,
      subtitle: t.more.ieltsSub,
      icon: GraduationCap,
      accent: 'text-accent-purple bg-accent-purple/15',
    },
    {
      to: '/reminders',
      title: t.more.reminders,
      subtitle: t.more.remindersSub,
      icon: Bell,
      accent: 'text-accent-warning bg-accent-warning/15',
    },
    {
      to: '/languages',
      title: t.more.language,
      subtitle: t.more.languageSub,
      icon: Globe,
      accent: 'text-accent-success bg-accent-success/15',
    },
    {
      to: '/premium',
      title: t.more.premium,
      subtitle: t.more.premiumSub,
      icon: Sparkles,
      accent: 'text-accent-warning bg-accent-warning/15',
    },
  ];

  const displayName = getUserDisplayName(user);

  return (
    <div className="flex flex-col gap-4 max-w-2xl">
      <PageHeader title={t.more.title} subtitle={t.more.subtitle} />

      {user ? (
        <Link to="/profile">
          <Card className="p-4 flex items-center justify-between gap-3.5 hover:brightness-110 transition">
            <div className="flex items-center gap-3.5 min-w-0 flex-1">
              <div className="w-12 h-12 rounded-2xl bg-[var(--tg-button)] text-[var(--tg-button-text)] flex items-center justify-center font-bold text-lg shrink-0">
                {(displayName.charAt(0) || 'F').toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-base font-semibold text-tg-text truncate">
                  {displayName}
                </p>
                <p className="text-xs text-tg-hint mt-0.5 truncate">
                  {user.username ? `@${user.username.replace(/^@/, '')} · ` : ''}
                  {user.role === 'teacher' ? t.more.roleTeacher : t.more.roleUser}
                  {user.is_premium ? ' · Premium' : ''}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-tg-hint shrink-0" />
          </Card>
        </Link>
      ) : null}

      {user?.role === 'teacher' ? (
        <Link to="/teacher">
          <Card className="min-h-[64px] flex items-center justify-between gap-3 border-accent-purple/40 hover:brightness-110 transition">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 text-accent-purple bg-accent-purple/15">
                <LayoutDashboard className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-tg-text truncate">
                  {t.teacherPanelBtn}
                </p>
                <p className="text-xs text-tg-hint truncate">
                  {t.teacher.teacherPanelSub}
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-accent-purple shrink-0" />
          </Card>
        </Link>
      ) : null}

      <div className="flex flex-col gap-2.5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.to} to={item.to}>
              <Card className="min-h-[64px] flex items-center justify-between gap-3 hover:brightness-110 transition">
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
    </div>
  );
}
