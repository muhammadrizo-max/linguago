import { CheckCircle2, ClipboardCheck, XCircle } from 'lucide-react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { PageHeader } from '../../components/ui/PageHeader';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';
import type { StoredTestResultPayload } from './TestsPage';

export function TestResultPage() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const t = useT();

  useTelegramBackButton(true, () => navigate('/tests'));

  const statePayload = location.state as StoredTestResultPayload | null;
  const cachedPayload = testId
    ? queryClient.getQueryData<StoredTestResultPayload>(['test-result', testId])
    : undefined;

  const data = statePayload ?? cachedPayload;

  if (!data) {
    return (
      <div className="max-w-md mx-auto py-8">
        <EmptyState
          icon={<ClipboardCheck className="w-6 h-6" />}
          title={t.tests.noSessionTitle}
          description={t.tests.noSessionSub}
          action={<Button onClick={() => navigate('/tests')}>{t.tests.newTest}</Button>}
        />
      </div>
    );
  }

  const { session, result, answers } = data;
  const detailsByQuestion = new Map(
    result.details.map((detail) => [detail.question_id, detail]),
  );

  const kindLabel =
    session.kind === 'word_to_translation'
      ? t.tests.kindWordToTranslation
      : session.kind === 'translation_to_word'
        ? t.tests.kindTranslationToWord
        : session.kind === 'example_gap'
          ? t.tests.kindExampleGap
          : '';

  return (
    <div className="flex flex-col gap-4 max-w-2xl">
      <PageHeader
        title={t.tests.resultTitle}
        subtitle={kindLabel ? `${session.level} · ${kindLabel}` : session.level}
      />

      <div className="grid grid-cols-3 gap-3">
        <Card className="text-center py-4">
          <p className="text-xs text-tg-hint">{t.tests.correct}</p>
          <p className="text-2xl font-bold text-accent-success tabular-nums mt-1">
            {result.correct}
          </p>
        </Card>
        <Card className="text-center py-4">
          <p className="text-xs text-tg-hint">{t.tests.wrong}</p>
          <p className="text-2xl font-bold text-accent-error tabular-nums mt-1">
            {result.wrong}
          </p>
        </Card>
        <Card className="text-center py-4">
          <p className="text-xs text-tg-hint">{t.tests.accuracy}</p>
          <p className="text-2xl font-bold text-accent-primary tabular-nums mt-1">
            {Math.round(result.percent)}%
          </p>
        </Card>
      </div>

      <div className="flex gap-2.5">
        <Button fullWidth onClick={() => navigate('/tests')}>
          {t.tests.newTest}
        </Button>
        <Button variant="secondary" fullWidth onClick={() => navigate('/words')}>
          {t.tests.backToWords}
        </Button>
      </div>

      <section className="flex flex-col gap-2.5 pt-2">
        <h2 className="text-sm font-semibold text-tg-text">{t.tests.reviewTitle}</h2>
        {session.questions.map((q, idx) => {
          const detail = detailsByQuestion.get(q.id);
          const isCorrect = Boolean(detail?.is_correct);
          const userOption = q.options.find((opt) => opt.id === answers[q.id]);
          const correctOption = q.options.find(
            (opt) => opt.id === detail?.correct_option_id,
          );

          return (
            <Card key={q.id} className="flex flex-col gap-2">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-tg-hint tabular-nums">
                    {t.tests.questionProgress} {idx + 1}
                  </p>
                  <p className="text-base font-semibold text-tg-text break-words">
                    {q.prompt || q.word}
                  </p>
                </div>
                {isCorrect ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-success shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    {t.tests.correct}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent-error shrink-0">
                    <XCircle className="w-4 h-4" />
                    {t.tests.wrong}
                  </span>
                )}
              </div>

              <div className="text-sm flex flex-col gap-1">
                {userOption ? (
                  <p className={isCorrect ? 'text-accent-success' : 'text-accent-error'}>
                    {userOption.text}
                  </p>
                ) : null}
                {!isCorrect && correctOption ? (
                  <p className="text-accent-success">
                    {t.tests.correct}: {correctOption.text}
                  </p>
                ) : null}
              </div>
            </Card>
          );
        })}
      </section>
    </div>
  );
}
