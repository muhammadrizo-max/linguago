import { useEffect } from 'react';
import { useT } from '../../i18n';
import { Button } from './Button';

interface ConfirmSheetProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmSheet({
  open,
  title,
  description,
  confirmLabel,
  danger = true,
  loading = false,
  onConfirm,
  onClose,
}: ConfirmSheetProps) {
  const t = useT();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center bg-black/60 backdrop-blur-sm p-0 md:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full md:max-w-md rounded-t-3xl md:rounded-2xl bg-tg-secondary border border-tg-border p-5 pb-[calc(20px+env(safe-area-inset-bottom,0px))] md:pb-5 flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          aria-hidden="true"
          className="w-10 h-1 rounded-full bg-tg-border mx-auto md:hidden"
        />
        <div className="flex flex-col gap-1.5">
          <h3 id="confirm-sheet-title" className="text-lg font-semibold text-tg-text">
            {title}
          </h3>
          <p className="text-sm text-tg-hint leading-relaxed">{description}</p>
        </div>
        <div className="flex items-center gap-2.5 pt-1">
          <Button variant="secondary" fullWidth onClick={onClose} disabled={loading}>
            {t.cancel}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            fullWidth
            onClick={onConfirm}
            disabled={loading}
          >
            {confirmLabel ?? t.confirm}
          </Button>
        </div>
      </div>
    </div>
  );
}
