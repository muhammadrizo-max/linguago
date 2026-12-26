import { useMemo, useState, type FormEvent } from 'react';
import { AlertCircle, Megaphone, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ApiClientError, NETWORK_ERROR_MESSAGE } from '../../api/client';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { CardSkeletonList, Skeleton } from '../../components/ui/Skeleton';
import { Textarea } from '../../components/ui/Textarea';
import {
  useCreateTeacherBroadcast,
  useTeacherBroadcasts,
} from '../../hooks/useTeacherData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';
import type { TeacherSegment } from '../../types';

const SEGMENTS: TeacherSegment[] = ['all', 'premium', 'free'];
const MAX_TEXT = 1000;

function isSameLocalDay(iso: string | null): boolean {
  if (!iso) return false;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

function formatDateTime(value: string | null): string {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
}

export function TeacherBroadcastsPage() {
  const t = useT();
  const navigate = useNavigate();
  const broadcastsQuery = useTeacherBroadcasts();
  const createBroadcast = useCreateTeacherBroadcast();

  useTelegramBackButton(true, () => navigate('/teacher/more'));

  const [text, setText] = useState('');
  const [recipients, setRecipients] = useState<TeacherSegment>('all');
  const [formError, setFormError] = useState<string | null>(null);

  const items = useMemo(
    () => broadcastsQuery.data?.items ?? [],
    [broadcastsQuery.data],
  );

  const todayCount = useMemo(() => {
    if (broadcastsQuery.data?.today_count != null) {
      return broadcastsQuery.data.today_count;
    }
    return items.filter((b) => isSameLocalDay(b.created_at)).length;
  }, [broadcastsQuery.data, items]);

  const dailyLimit = broadcastsQuery.data?.daily_limit ?? null;

  const getSegmentLabel = (seg: TeacherSegment): string => {
    switch (seg) {
      case 'all':
        return t.teacher.segmentAll;
      case 'premium':
        return t.teacher.segmentPremium;
      case 'free':
        return t.teacher.segmentFree;
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed || trimmed.length > MAX_TEXT) {
      setFormError(t.teacher.broadcastValidationText);
      return;
    }

    setFormError(null);
    try {
      await createBroadcast.mutateAsync({ text: trimmed, recipients });
      setText('');
    } catch (err) {
      if (err instanceof ApiClientError) {
        setFormError(err.message || NETWORK_ERROR_MESSAGE);
      } else if (err instanceof Error && err.message.trim()) {
        setFormError(err.message);
      } else {
        setFormError(NETWORK_ERROR_MESSAGE);
      }
    }
  };

  return (
    <div className="flex flex-col gap-5 max-w-2xl">
      <PageHeader
        title={t.teacher.broadcastTitle}
        subtitle={t.teacher.broadcastSubtitle}
      />

      <Card className="p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-accent-primary/15 text-accent-primary flex items-center justify-center shrink-0">
            <Megaphone className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-tg-text truncate">
            {t.teacher.broadcastTodayCount}
          </p>
        </div>
        {broadcastsQuery.isLoading ? (
          <Skeleton className="h-7 w-14 rounded-lg" />
        ) : (
          <p className="text-xl font-bold text-tg-text tabular-nums shrink-0">
            {dailyLimit != null ? `${todayCount} / ${dailyLimit}` : todayCount}
          </p>
        )}
      </Card>

      <Card className="p-5">
        <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium text-tg-hint">
              {t.teacher.broadcastRecipientsLabel}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {SEGMENTS.map((seg) => {
                const active = recipients === seg;
                return (
                  <button
                    key={seg}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setRecipients(seg);
                      setFormError(null);
                    }}
                    className={`min-h-[44px] rounded-xl text-sm font-semibold border transition ${
                      active
                        ? 'bg-[var(--tg-button)] text-[var(--tg-button-text)] border-transparent'
                        : 'bg-tg-secondary text-tg-text border-tg-border hover:brightness-110'
                    }`}
                  >
                    {getSegmentLabel(seg)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Textarea
              id="broadcast-text"
              label={t.teacher.broadcastTextLabel}
              placeholder={t.teacher.broadcastTextPlaceholder}
              rows={5}
              maxLength={MAX_TEXT}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setFormError(null);
              }}
              required
            />
            <p className="text-[11px] text-tg-hint text-right tabular-nums">
              {text.length} / {MAX_TEXT}
            </p>
          </div>

          {formError ? (
            <div
              role="alert"
              className="rounded-xl border border-accent-error/30 bg-accent-error/10 px-3.5 py-3 flex items-start gap-2.5 text-sm text-tg-text"
            >
              <AlertCircle className="w-4 h-4 text-accent-error shrink-0 mt-0.5" />
              <p className="leading-snug">{formError}</p>
            </div>
          ) : null}

          <Button type="submit" fullWidth disabled={createBroadcast.isPending}>
            <Send className="w-4 h-4" />
            <span>
              {createBroadcast.isPending ? t.loading : t.teacher.broadcastSendBtn}
            </span>
          </Button>
        </form>
      </Card>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-tg-text">
          {t.teacher.broadcastHistoryTitle}
        </h2>

        {broadcastsQuery.isLoading ? (
          <CardSkeletonList count={3} />
        ) : broadcastsQuery.isError ? (
          <ErrorState
            message={
              broadcastsQuery.error instanceof Error
                ? broadcastsQuery.error.message
                : undefined
            }
            onRetry={() => void broadcastsQuery.refetch()}
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Megaphone className="w-6 h-6" />}
            title={t.teacher.broadcastEmpty}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {items.map((item) => (
              <Card key={item.id} className="flex flex-col gap-2">
                <p className="text-sm text-tg-text whitespace-pre-wrap break-words">
                  {item.text}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-tg-border text-xs text-tg-hint tabular-nums">
                  <span className="font-medium text-tg-text">
                    {getSegmentLabel(item.recipients)}
                    {item.sent_count != null ? ` · ${item.sent_count}` : ''}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="uppercase tracking-wide font-semibold text-accent-primary">
                      {item.status}
                    </span>
                    <span>{formatDateTime(item.created_at)}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
