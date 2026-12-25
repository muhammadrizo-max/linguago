import { useState } from 'react';
import { Loader2, Volume2 } from 'lucide-react';
import { ApiClientError, NETWORK_ERROR_MESSAGE } from '../../api/client';
import { useT } from '../../i18n';
import { playWordTts, sanitizeTtsWord } from '../../lib/speech';
import { useToastStore } from '../../store/toastStore';

interface PronounceButtonProps {
  word: string;
  className?: string;
}

export function PronounceButton({ word, className = '' }: PronounceButtonProps) {
  const t = useT();
  const pushToast = useToastStore((s) => s.push);
  const [loading, setLoading] = useState(false);

  if (!sanitizeTtsWord(word)) {
    return null;
  }

  const handleClick = async (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (loading) return;

    setLoading(true);
    try {
      await playWordTts(word);
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message || NETWORK_ERROR_MESSAGE
          : error instanceof Error && error.message.trim()
            ? error.message
            : NETWORK_ERROR_MESSAGE;
      pushToast('error', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      disabled={loading}
      onClick={(e) => void handleClick(e)}
      aria-label={t.words.pronounceAria}
      aria-busy={loading}
      className={`min-h-[44px] min-w-[44px] rounded-xl bg-accent-primary/15 text-accent-primary flex items-center justify-center shrink-0 hover:bg-accent-primary/25 active:scale-95 transition disabled:opacity-70 ${className}`}
    >
      {loading ? (
        <Loader2 className="w-5 h-5 animate-spin" />
      ) : (
        <Volume2 className="w-5 h-5" />
      )}
    </button>
  );
}
