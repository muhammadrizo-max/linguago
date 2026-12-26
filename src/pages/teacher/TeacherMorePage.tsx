import { ChevronRight, Megaphone, Settings, Share2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { useT } from '../../i18n';

export function TeacherMorePage() {
  const t = useT();

  const items = [
    {
      to: '/teacher/referral',
      title: t.more.referral,
      subtitle: t.more.referralSub,
      icon: Share2,
      accent: 'text-accent-warning bg-accent-warning/15',
    },
    {
      to: '/teacher/broadcasts',
      title: t.more.broadcasts,
      subtitle: t.more.broadcastsSub,
      icon: Megaphone,
      accent: 'text-accent-primary bg-accent-primary/15',
    },
    {
      to: '/teacher/settings',
      title: t.more.settings,
      subtitle: t.more.settingsSub,
      icon: Settings,
      accent: 'text-accent-purple bg-accent-purple/15',
    },
  ];

  return (
    <div className="flex flex-col gap-4 max-w-2xl">
      <PageHeader title={t.more.title} />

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
