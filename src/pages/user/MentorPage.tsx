import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MessageSquareText, Send } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { useSendMentorMessage } from '../../hooks/useLearnerData';
import { useT } from '../../i18n';
import { INPUT_LIMITS, sanitizeMultilineText } from '../../lib/sanitize';
import { hapticNotification } from '../../lib/telegram';
import { useToastStore } from '../../store/toastStore';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

export function MentorPage() {
  const t = useT();
  const pushToast = useToastStore((s) => s.push);
  const sendMessage = useSendMentorMessage();

  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sendMessage.isPending]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = sanitizeMultilineText(input, INPUT_LIMITS.MENTOR_MESSAGE_MAX);
    if (!clean || sendMessage.isPending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    try {
      const response = await sendMessage.mutateAsync({
        conversation_id: conversationId,
        message: clean,
      });
      setConversationId(response.conversation_id);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: response.reply,
        },
      ]);
      hapticNotification('success');
    } catch (error) {
      hapticNotification('error');
      const errText =
        error instanceof Error ? error.message : t.mentor.errorReply;
      pushToast('error', errText);
    }
  };

  return (
    <div className="flex flex-col gap-3 min-h-[calc(100dvh-170px)] md:min-h-[calc(100dvh-140px)]">
      <PageHeader title={t.mentor.title} subtitle={t.mentor.subtitle} />

      <div className="flex-1 flex flex-col gap-3 overflow-y-auto pb-2">
        {messages.length === 0 ? (
          <Card className="p-6 text-center flex flex-col items-center gap-2.5 my-auto">
            <div className="w-12 h-12 rounded-2xl bg-accent-primary/15 text-accent-primary flex items-center justify-center">
              <MessageSquareText className="w-6 h-6" />
            </div>
            <h2 className="text-base font-semibold text-tg-text">
              {t.mentor.emptyTitle}
            </h2>
            <p className="text-sm text-tg-hint max-w-sm leading-relaxed">
              {t.mentor.emptySub}
            </p>
          </Card>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] md:max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                  msg.role === 'user'
                    ? 'bg-[var(--tg-button)] text-[var(--tg-button-text)]'
                    : 'bg-tg-surface border border-tg-border text-tg-text'
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))
        )}

        {sendMessage.isPending ? (
          <div className="flex justify-start">
            <div className="rounded-2xl px-4 py-3 text-sm bg-tg-surface border border-tg-border text-tg-hint">
              {t.mentor.typing}
            </div>
          </div>
        ) : null}

        <div ref={endRef} />
      </div>

      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="sticky bottom-[calc(64px+env(safe-area-inset-bottom,0px))] md:bottom-0 bg-tg-bg pt-2 pb-1 flex flex-col gap-1.5"
      >
        <div className="flex items-end gap-2">
          <textarea
            rows={1}
            value={input}
            maxLength={INPUT_LIMITS.MENTOR_MESSAGE_MAX}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void handleSubmit(e);
              }
            }}
            placeholder={t.mentor.placeholder}
            aria-label={t.mentor.placeholder}
            className="flex-1 min-h-[46px] max-h-32 rounded-xl bg-tg-surface border border-tg-border px-3.5 py-2.5 text-sm text-tg-text placeholder:text-tg-hint/70 resize-none focus:border-[var(--tg-button)] focus:outline-none"
          />
          <button
            type="submit"
            disabled={!input.trim() || sendMessage.isPending}
            aria-label={t.mentor.sendAria}
            className="min-h-[46px] min-w-[46px] rounded-xl bg-[var(--tg-button)] text-[var(--tg-button-text)] flex items-center justify-center shrink-0 disabled:opacity-50 disabled:cursor-not-allowed transition active:scale-95"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <div className="flex items-center justify-between text-[11px] text-tg-hint px-1 tabular-nums">
          <span>{t.mentor.charLimit}</span>
          <span>
            {input.length}/{INPUT_LIMITS.MENTOR_MESSAGE_MAX}
          </span>
        </div>
      </form>
    </div>
  );
}
