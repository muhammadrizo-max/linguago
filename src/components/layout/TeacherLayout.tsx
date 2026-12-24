import {
  ArrowLeft,
  BookMarked,
  ClipboardList,
  LayoutDashboard,
  Menu,
  Users,
} from 'lucide-react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useT } from '../../i18n';
import { ErrorBoundary } from '../ui/ErrorBoundary';

export function TeacherLayout() {
  const t = useT();

  const navItems = [
    { to: '/teacher', label: t.nav.teacherDashboard, icon: LayoutDashboard, end: true },
    { to: '/teacher/word-sets', label: t.nav.teacherWords, icon: BookMarked, end: false },
    { to: '/teacher/students', label: t.nav.teacherStudents, icon: Users, end: false },
    { to: '/teacher/tests', label: t.nav.teacherTests, icon: ClipboardList, end: false },
    { to: '/teacher/more', label: t.nav.teacherMore, icon: Menu, end: false },
  ];

  return (
    <div className="min-h-dvh flex flex-col bg-tg-bg text-tg-text">
      <header className="sticky top-0 z-30 safe-top bg-tg-bg/90 backdrop-blur-md border-b border-tg-border">
        <div className="max-w-5xl mx-auto px-4 h-12 flex items-center justify-between gap-4">
          <Link
            to="/teacher"
            className="text-base font-bold tracking-tight text-tg-text whitespace-nowrap shrink-0"
          >
            {t.teacher.dashboardTitle}
          </Link>

          <nav
            aria-label="Teacher navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-tg-hint"
          >
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 transition-colors py-1 border-b-2 ${
                    isActive
                      ? 'text-tg-text border-accent-purple'
                      : 'border-transparent hover:text-tg-text'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <Link
            to="/words"
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg bg-tg-surface border border-tg-border text-xs font-semibold text-tg-text hover:brightness-110 transition whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
            <span>{t.learnerPanelBtn}</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 pt-4 pb-[calc(84px+env(safe-area-inset-bottom,0px))] md:pb-10">
        <ErrorBoundary scopeLabel="teacher">
          <Outlet />
        </ErrorBoundary>
      </main>

      <nav
        aria-label="Teacher bottom navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 safe-bottom bg-tg-secondary/95 backdrop-blur-md border-t border-tg-border"
      >
        <div className="grid grid-cols-5 h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `min-h-[44px] flex flex-col items-center justify-center gap-1 px-1 transition-colors ${
                    isActive ? 'text-accent-purple' : 'text-tg-hint hover:text-tg-text'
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
