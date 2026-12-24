import { ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useT } from '../../i18n';
import { useAuthStore } from '../../store/authStore';
import { Button } from '../ui/Button';
import { TeacherLayout } from './TeacherLayout';

export function TeacherGuard() {
  const user = useAuthStore((s) => s.user);
  const t = useT();
  const navigate = useNavigate();

  if (user?.role !== 'teacher') {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-tg-bg p-5">
        <div className="w-full max-w-sm rounded-2xl bg-tg-surface border border-tg-border p-6 text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-accent-error/15 text-accent-error flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <p className="text-xs font-mono text-tg-hint tabular-nums">403</p>
          <h1 className="text-lg font-bold text-tg-text">{t.forbiddenTitle}</h1>
          <p className="text-sm text-tg-hint">{t.forbiddenSub}</p>
          <Button onClick={() => navigate('/words')} fullWidth className="mt-2">
            {t.goHome}
          </Button>
        </div>
      </div>
    );
  }

  return <TeacherLayout />;
}
