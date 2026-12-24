import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useT } from '../../i18n';
import { useToastStore, type ToastTone } from '../../store/toastStore';

const TONE_CLASSES: Record<ToastTone, string> = {
  success: 'border-accent-success/40 bg-tg-surface text-tg-text',
  error: 'border-accent-error/40 bg-tg-surface text-tg-text',
  info: 'border-accent-primary/40 bg-tg-surface text-tg-text',
};

function ToastIcon({ tone }: { tone: ToastTone }) {
  if (tone === 'success') {
    return <CheckCircle2 className="w-5 h-5 text-accent-success shrink-0" />;
  }
  if (tone === 'error') {
    return <AlertCircle className="w-5 h-5 text-accent-error shrink-0" />;
  }
  return <Info className="w-5 h-5 text-accent-primary shrink-0" />;
}

export function ToastContainer() {
  const items = useToastStore((s) => s.items);
  const remove = useToastStore((s) => s.remove);
  const t = useT();

  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-[calc(12px+env(safe-area-inset-top,0px))] left-3 right-3 z-[60] flex flex-col gap-2 pointer-events-none md:left-auto md:right-4 md:w-96"
    >
      {items.map((item) => (
        <div
          key={item.id}
          role="status"
          className={`pointer-events-auto rounded-xl border px-3.5 py-2.5 shadow-soft flex items-center gap-2.5 ${TONE_CLASSES[item.tone]}`}
        >
          <ToastIcon tone={item.tone} />
          <p className="text-sm flex-1 leading-snug">{item.message}</p>
          <button
            type="button"
            onClick={() => remove(item.id)}
            aria-label={t.close}
            className="min-h-[44px] min-w-[44px] -mr-2 flex items-center justify-center text-tg-hint hover:text-tg-text rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
