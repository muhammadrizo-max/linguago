import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  GraduationCap,
  Menu,
  MessageSquareText,
} from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useT } from '../../i18n';
import { useAuthStore } from '../../store/authStore';
import { getUserDisplayName } from '../../types';
import { ErrorBoundary } from '../ui/ErrorBoundary';

export function UserLayout() {
  const t = useT();
  const user = useAuthStore((s) => s.user);
  const isTeacher = user?.role === 'teacher';

  const navItems = [
    { to: '/words', label: t.nav.words, icon: BookOpen, matchPaths: ['/', '/words'] },
    { to: '/tests', label: t.nav.tests, icon: ClipboardCheck, matchPaths: ['/tests'] },
    { to: '/status', label: t.nav.status, icon: BarChart3, matchPaths: ['/status'] },
    { to: '/mentor', label: t.nav.mentor, icon: MessageSquareText, matchPaths: ['/mentor'] },
    {
      to: '/more',
      label: t.nav.more,
      icon: Menu,
      matchPaths: ['/more', '/profile', '/saved', '/ielts', '/reminders', '/languages', '/premium'],
    },
  ];

  return (
    <div className="min-h-dvh flex flex-col bg-tg-bg text-tg-text">
      <header className="sticky top-0 z-30 safe-top bg-tg-bg/90 backdrop-blur-md border-b border-tg-border">
        <div className="max-w-5xl mx-auto px-4 h-12 flex items-center justify-between gap-4">
          <Link
            to="/words"
            className="text-base font-bold tracking-tight text-tg-text whitespace-nowrap shrink-0"
          >
            {t.appName}
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-tg-hint"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                    isActive
                      ? 'text-tg-text border-[var(--tg-button)]'
                      : 'border-transparent hover:text-tg-text'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {isTeacher ? (
            <Link
              to="/teacher"
              className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg bg-tg-surface border border-tg-border text-xs font-semibold text-tg-text hover:brightness-110 transition whitespace-nowrap shrink-0"
            >
              <GraduationCap className="w-4 h-4 text-accent-primary shrink-0" />
              <span>{t.teacherPanelBtn}</span>
            </Link>
          ) : (
            <div className="text-xs text-tg-hint truncate max-w-[140px]">
              {getUserDisplayName(user)}
            </div>
          )}
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 pt-4 pb-[calc(84px+env(safe-area-inset-bottom,0px))] md:pb-10">
        <ErrorBoundary scopeLabel="user">
          <Outlet />
        </ErrorBoundary>
      </main>

      <nav
        aria-label="Bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 safe-bottom bg-tg-secondary/95 backdrop-blur-md border-t border-tg-border"
      >
        <div className="grid grid-cols-5 h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `min-h-[44px] flex flex-col items-center justify-center gap-1 px-1 transition-colors ${
                    isActive ? 'text-[var(--tg-button)]' : 'text-tg-hint hover:text-tg-text'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="text-[11px] font-medium leading-none truncate max-w-full">
                  {item.label}
                </span>
              </NavLink>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
