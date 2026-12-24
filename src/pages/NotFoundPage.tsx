import { Compass } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { useT } from '../i18n';

export function NotFoundPage() {
  const t = useT();
  const navigate = useNavigate();

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <EmptyState
          icon={<Compass className="w-6 h-6" />}
          title={t.notFoundTitle}
          description={t.notFoundSub}
          action={
            <Button onClick={() => navigate('/words')}>{t.goHome}</Button>
          }
        />
      </div>
    </div>
  );
}
