import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { ApiClientError, NETWORK_ERROR_MESSAGE } from '../../api/client';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Skeleton } from '../../components/ui/Skeleton';
import {
  useFinishStudentTeacherTest,
  useStartStudentTeacherTest,
} from '../../hooks/useLearnerData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useT } from '../../i18n';
import { hapticImpact, hapticNotification } from '../../lib/telegram';
import { useToastStore } from '../../store/toastStore';
import type {
  StudentTeacherTestFinishResult,
  StudentTeacherTestSession,
  TestAnswerInput,
} from '../../types';

function resolveErrorMessage(error: unknown): string {
  if (error instanceof ApiClientError) {
    if (error.code === 'NETWORK_ERROR') {
      return NETWORK_ERROR_MESSAGE;
    }
    return error.message || NETWORK_ERROR_MESSAGE;
  }
  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }
  return NETWORK_ERROR_MESSAGE;
}

function formatDuration(seconds: number | null): string {
  if (seconds === null || !Number.isFinite(seconds) || seconds < 0) return '—';
  const rounded = Math.round(seconds);
  if (rounded < 60) return `${rounded}s`;
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${mins}m ${secs}s`;
}

export function StudentTeacherTestPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const t = useT();
  const pushToast = useToastStore((s) => s.push);

  const startMutation = useStartStudentTeacherTest();
  const finishMutation = useFinishStudentTeacherTest();
  const { mutateAsync: startTest } = startMutation;
  const { mutateAsync: finishTestApi } = finishMutation;

  const [session, setSession] = useState<StudentTeacherTestSession | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(true);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isFinishing, setIsFinishing] = useState(false);
  const [finishError, setFinishError] = useState<string | null>(null);
  const [result, setResult] = useState<StudentTeacherTestFinishResult | null>(null);

  const startedForIdRef = useRef<string | null>(null);
  const answersRef = useRef<TestAnswerInput[]>([]);
  const finishedRef = useRef(false);
  const advancingRef = useRef(false);

  const goBack = useCallback(() => {
    navigate('/tests');
  }, [navigate]);

  useTelegramBackButton(true, goBack);

  const finishTest = useCallback(
    async (activeSession: StudentTeacherTestSession) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setIsFinishing(true);
      setFinishError(null);

      try {
        const res = await finishTestApi({
          id,
          session_token: activeSession.session_token,
          answers: answersRef.current,
        });
        setResult(res);
        hapticNotification(res.percent >= 60 ? 'success' : 'warning');
      } catch (err) {
        const message = resolveErrorMessage(err);
        setFinishError(message);
        hapticNotification('error');
        pushToast('error', message);
      } finally {
        setIsFinishing(false);
      }
    },
    [finishTestApi, id, pushToast],
  );

  const advance = useCallback(
    (activeSession: StudentTeacherTestSession, currentIdx: number) => {
      if (advancingRef.current || finishedRef.current) return;
      advancingRef.current = true;

      if (currentIdx + 1 < activeSession.questions.length) {
        setCurrentIndex(currentIdx + 1);
        setTimeLeft(activeSession.time_per_question);
        window.setTimeout(() => {
          advancingRef.current = false;
        }, 0);
      } else {
        void finishTest(activeSession);
      }
    },
    [finishTest],
  );

  useEffect(() => {
    if (!id || startedForIdRef.current === id) return;
    startedForIdRef.current = id;

    startTest(id)
      .then((data) => {
        if (startedForIdRef.current !== id) return;
        answersRef.current = [];
        finishedRef.current = false;
        advancingRef.current = false;
        setSession(data);
        setCurrentIndex(0);
        setTimeLeft(data.time_per_question);
        setStartError(null);
        setIsStarting(false);
        hapticImpact('medium');
      })
      .catch((err) => {
        if (startedForIdRef.current !== id) return;
        const message = resolveErrorMessage(err);
        setStartError(message);
        setIsStarting(false);
        hapticNotification('error');
        pushToast('error', message);
      });
  }, [id, pushToast, startTest]);

  useEffect(() => {
    if (!session || result || isFinishing || finishError) return;
    if (session.questions.length === 0) return;

    const timerId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          window.setTimeout(() => {
            advance(session, currentIndex);
          }, 0);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [advance, currentIndex, finishError, isFinishing, result, session]);

  const handleSelectOption = (optionId: string) => {
    if (!session || isFinishing || result || advancingRef.current) return;
    const question = session.questions[currentIndex];
    if (!question) return;

    hapticImpact('light');
    answersRef.current = [
      ...answersRef.current,
      { question_id: question.id, option_id: optionId },
    ];
    advance(session, currentIndex);
  };

  if (isStarting) {
    return (
      <div className="max-w-xl mx-auto flex flex-col gap-4">
        <Skeleton className="h-8 w-40 rounded-xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-14 w-full rounded-2xl" />
        <Skeleton className="h-14 w-full rounded-2xl" />
        <Skeleton className="h-14 w-full rounded-2xl" />
        <Skeleton className="h-14 w-full rounded-2xl" />
      </div>
    );
  }

  if (startError) {
    return (
      <div className="max-w-xl mx-auto flex flex-col gap-4">
        <ErrorState message={startError} />
        <Button variant="secondary" fullWidth onClick={goBack}>
          {t.tests.teacherTestBack}
        </Button>
      </div>
    );
  }

  if (finishError) {
    return (
      <div className="max-w-xl mx-auto flex flex-col gap-4">
        <Card className="p-6 flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-accent-error/15 text-accent-error flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <p className="text-sm text-tg-text leading-relaxed">{finishError}</p>
        </Card>
        <Button fullWidth onClick={goBack}>
          {t.tests.teacherTestBack}
        </Button>
      </div>
    );
  }

  if (result) {
    const pct = Math.round(result.percent);
    return (
      <div className="max-w-xl mx-auto flex flex-col gap-4">
        <Card className="p-6 flex flex-col items-center text-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-accent-success/15 text-accent-success flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" />
          </div>

          <div>
            <h1 className="text-xl font-bold text-tg-text">{t.tests.resultTitle}</h1>
            <p className="text-4xl font-bold text-accent-primary tabular-nums mt-2">
              {pct}%
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 w-full pt-3 border-t border-tg-border tabular-nums">
            <div className="rounded-xl bg-tg-secondary p-3">
              <p className="text-xs text-tg-hint">{t.tests.teacherTestScore}</p>
              <p className="text-xl font-bold text-tg-text mt-1">
                {result.score} / {result.total}
              </p>
            </div>
            <div className="rounded-xl bg-tg-secondary p-3">
              <p className="text-xs text-tg-hint">
                {t.tests.teacherTestCompletionTime}
              </p>
              <p className="text-xl font-bold text-tg-text mt-1">
                {formatDuration(result.completion_time)}
              </p>
            </div>
          </div>
        </Card>

        <Button fullWidth onClick={goBack}>
          {t.tests.teacherTestBack}
        </Button>
      </div>
    );
  }

  if (!session || session.questions.length === 0) {
    return (
      <div className="max-w-xl mx-auto flex flex-col gap-4">
        <EmptyState title={t.tests.teacherTestNoQuestions} />
        <Button variant="secondary" fullWidth onClick={goBack}>
          {t.tests.teacherTestBack}
        </Button>
      </div>
    );
  }

  if (isFinishing) {
    return (
      <div className="max-w-xl mx-auto flex flex-col items-center gap-4 py-12">
        <Skeleton className="h-32 w-full rounded-2xl" />
        <p className="text-sm text-tg-hint">{t.loading}</p>
      </div>
    );
  }

  const currentQuestion = session.questions[currentIndex];
  if (!currentQuestion) {
    return null;
  }
  const promptText = currentQuestion.prompt || currentQuestion.word;
  const timerPct =
    session.time_per_question > 0
      ? Math.max(0, Math.min(100, (timeLeft / session.time_per_question) * 100))
      : 0;
  const isUrgent = timeLeft <= Math.min(5, Math.ceil(session.time_per_question * 0.25));

  return (
    <div className="max-w-xl mx-auto flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 text-sm tabular-nums">
        <span className="text-xs font-medium text-tg-hint">
          {currentIndex + 1} / {session.questions.length}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 font-bold ${
            isUrgent ? 'text-accent-error' : 'text-accent-primary'
          }`}
        >
          <Clock className="w-4 h-4" />
          {timeLeft}s
        </span>
      </div>

      <div className="h-2 w-full rounded-full bg-tg-surface overflow-hidden">
        <div
          className={`h-full transition-[width] duration-1000 linear ${
            isUrgent ? 'bg-accent-error' : 'bg-[var(--tg-button)]'
          }`}
          style={{ width: `${timerPct}%` }}
        />
      </div>

      <Card className="p-5 flex flex-col gap-2">
        <h2
          className={`text-tg-text break-words ${
            promptText.length > 36
              ? 'text-lg sm:text-xl font-semibold leading-relaxed'
              : 'text-2xl font-bold'
          }`}
        >
          {promptText}
        </h2>
      </Card>

      <div className="flex flex-col gap-2.5">
        {currentQuestion.options.map((opt, idx) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => handleSelectOption(opt.id)}
            className="min-h-[52px] w-full rounded-2xl px-4 py-3 text-left text-sm font-medium border bg-tg-surface border-tg-border text-tg-text hover:brightness-110 active:scale-[0.99] flex items-center gap-3 transition"
          >
            <span className="text-xs font-mono text-tg-hint shrink-0">
              {String.fromCharCode(65 + idx)}.
            </span>
            <span className="break-words">{opt.text}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
