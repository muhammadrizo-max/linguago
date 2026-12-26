import { useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  ChevronRight,
  ClipboardList,
  Clock,
  Loader2,
  Lock,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { ApiClientError, NETWORK_ERROR_MESSAGE } from '../../api/client';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { PageHeader } from '../../components/ui/PageHeader';
import { Skeleton } from '../../components/ui/Skeleton';
import {
  useAnswerTestQuestion,
  useCreateTest,
  useLevels,
  useStudentTeacherTests,
  useSubmitTest,
} from '../../hooks/useLearnerData';
import { useT } from '../../i18n';
import { hapticImpact, hapticNotification } from '../../lib/telegram';
import { useToastStore } from '../../store/toastStore';
import type {
  TestAnswerInput,
  TestKind,
  TestResult,
  TestSession,
} from '../../types';

export interface StoredTestResultPayload {
  session: TestSession;
  result: TestResult;
  answers: Record<string, string>;
}

interface QuestionFeedback {
  chosenOptionId: string;
  isCorrect: boolean;
  correctOptionId: string;
}

const TEST_KIND_OPTIONS: TestKind[] = [
  'word_to_translation',
  'translation_to_word',
  'example_gap',
];

export function TestsPage() {
  const t = useT();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);

  const levelsQuery = useLevels();
  const teacherTestsQuery = useStudentTeacherTests();
  const levels = useMemo(() => levelsQuery.data ?? [], [levelsQuery.data]);
  const teacherTests = teacherTestsQuery.data ?? [];

  const [selectedLevel, setSelectedLevel] = useState<string>('');
  const [selectedKind, setSelectedKind] = useState<TestKind>('word_to_translation');
  const [questionCount, setQuestionCount] = useState<number>(5);
  const [startError, setStartError] = useState<string | null>(null);

  const [session, setSession] = useState<TestSession | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [feedbackByQuestion, setFeedbackByQuestion] = useState<
    Record<string, QuestionFeedback>
  >({});
  const [pendingOptionId, setPendingOptionId] = useState<string | null>(null);

  const createTest = useCreateTest();
  const answerQuestion = useAnswerTestQuestion();
  const submitTest = useSubmitTest();

  const resolvedLevel =
    selectedLevel ||
    levels.find((l) => !l.locked)?.code ||
    levels[0]?.code ||
    '';

  const activeLevelObj = levels.find((l) => l.code === resolvedLevel);

  const getKindLabel = (kind: TestKind): string => {
    switch (kind) {
      case 'word_to_translation':
        return t.tests.kindWordToTranslation;
      case 'translation_to_word':
        return t.tests.kindTranslationToWord;
      case 'example_gap':
        return t.tests.kindExampleGap;
    }
  };

  const resolveErrorMessage = (error: unknown): string => {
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
  };

  const handleStartTest = async () => {
    if (!resolvedLevel) return;
    setStartError(null);
    if (activeLevelObj?.locked) {
      pushToast('info', t.tests.lockedLevelWarning);
      navigate('/premium');
      return;
    }

    try {
      const created = await createTest.mutateAsync({
        level: resolvedLevel,
        questions_count: questionCount,
        kind: selectedKind,
      });
      if (created.questions.length === 0) {
        pushToast('info', t.tests.emptyQuestions);
        return;
      }
      setSession({ ...created, kind: created.kind ?? selectedKind });
      setCurrentIndex(0);
      setAnswers({});
      setFeedbackByQuestion({});
      setPendingOptionId(null);
      hapticImpact('medium');
    } catch (error) {
      hapticNotification('error');
      const message = resolveErrorMessage(error);
      if (error instanceof ApiClientError && error.code === 'not_enough_words') {
        setStartError(message);
      } else if (error instanceof ApiClientError && error.code === 'NETWORK_ERROR') {
        setStartError(NETWORK_ERROR_MESSAGE);
      }
      pushToast('error', message);
    }
  };

  const currentQuestion = session?.questions[currentIndex];
  const currentFeedback = currentQuestion
    ? feedbackByQuestion[currentQuestion.id]
    : undefined;
  const isLastQuestion = session
    ? currentIndex === session.questions.length - 1
    : false;

  const { runningCorrect, runningWrong } = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    for (const item of Object.values(feedbackByQuestion)) {
      if (item.isCorrect) {
        correct += 1;
      } else {
        wrong += 1;
      }
    }
    return { runningCorrect: correct, runningWrong: wrong };
  }, [feedbackByQuestion]);

  const handleSubmitAll = async (answersMap: Record<string, string>) => {
    if (!session) return;

    const answerPayload: TestAnswerInput[] = session.questions.map((q) => ({
      question_id: q.id,
      option_id: answersMap[q.id] ?? '',
    }));

    try {
      const result = await submitTest.mutateAsync({
        testId: session.test_id,
        answers: answerPayload,
      });

      const payload: StoredTestResultPayload = {
        session,
        result,
        answers: answersMap,
      };
      queryClient.setQueryData(['test-result', session.test_id], payload);

      hapticNotification(result.percent >= 60 ? 'success' : 'warning');
      navigate(`/tests/${encodeURIComponent(session.test_id)}/result`, {
        state: payload,
        replace: true,
      });
    } catch (error) {
      hapticNotification('error');
      pushToast('error', resolveErrorMessage(error));
    }
  };

  const handleChooseOption = async (optionId: string) => {
    if (!session || !currentQuestion) return;
    if (currentFeedback || answerQuestion.isPending) return;

    setPendingOptionId(optionId);
    try {
      const feedback = await answerQuestion.mutateAsync({
        testId: session.test_id,
        answer: {
          question_id: currentQuestion.id,
          option_id: optionId,
        },
      });

      setAnswers((prev) => ({
        ...prev,
        [currentQuestion.id]: optionId,
      }));
      setFeedbackByQuestion((prev) => ({
        ...prev,
        [currentQuestion.id]: {
          chosenOptionId: optionId,
          isCorrect: feedback.is_correct,
          correctOptionId: feedback.correct_option_id,
        },
      }));
      hapticNotification(feedback.is_correct ? 'success' : 'error');
    } catch (error) {
      if (
        error instanceof ApiClientError &&
        error.status === 409 &&
        error.code === 'already_answered'
      ) {
        const nextAnswers = { ...answers, [currentQuestion.id]: optionId };
        setAnswers(nextAnswers);
        if (!isLastQuestion) {
          setCurrentIndex((prev) => prev + 1);
        } else {
          await handleSubmitAll(nextAnswers);
        }
        return;
      }

      hapticNotification('error');
      pushToast('error', resolveErrorMessage(error));
    } finally {
      setPendingOptionId(null);
    }
  };

  const handleNextOrSubmit = async () => {
    if (!session || !currentQuestion || !currentFeedback) return;

    if (!isLastQuestion) {
      hapticImpact('light');
      setCurrentIndex((prev) => prev + 1);
      return;
    }

    await handleSubmitAll(answers);
  };

  if (session && currentQuestion) {
    const progressPct = Math.round(
      ((currentIndex + 1) / session.questions.length) * 100,
    );
    const promptText = currentQuestion.prompt || currentQuestion.word;
    const isGapOrLong =
      session.kind === 'example_gap' ||
      promptText.includes('_____') ||
      promptText.length > 36;
    const optionsLocked = Boolean(currentFeedback) || answerQuestion.isPending;

    return (
      <div className="max-w-xl mx-auto flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3 text-xs text-tg-hint tabular-nums">
          <span>
            {session.level} · {currentIndex + 1} / {session.questions.length}
          </span>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1 font-semibold text-accent-success">
              <Check className="w-3.5 h-3.5" />
              {runningCorrect}
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-accent-error">
              <X className="w-3.5 h-3.5" />
              {runningWrong}
            </span>
          </div>
        </div>

        <div className="h-1.5 w-full rounded-full bg-tg-surface overflow-hidden">
          <div
            className="h-full bg-[var(--tg-button)] transition-[width] duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <Card className="p-5 flex flex-col gap-2">
          <h2
            className={`text-tg-text break-words ${
              isGapOrLong
                ? 'text-lg sm:text-xl font-semibold leading-relaxed'
                : 'text-2xl font-bold'
            }`}
          >
            {promptText}
          </h2>
          {currentQuestion.transcription && session.kind !== 'example_gap' ? (
            <p className="text-sm font-mono text-tg-hint">
              {currentQuestion.transcription}
            </p>
          ) : null}
        </Card>

        <div className="flex flex-col gap-2.5">
          {currentQuestion.options.map((opt, idx) => {
            const isPendingOpt = pendingOptionId === opt.id;
            const isChosen = currentFeedback?.chosenOptionId === opt.id;
            const isCorrectOpt = currentFeedback?.correctOptionId === opt.id;

            let optionClasses =
              'bg-tg-surface border-tg-border text-tg-text hover:brightness-110';
            let statusIcon = null;

            if (currentFeedback) {
              if (isChosen && currentFeedback.isCorrect) {
                optionClasses =
                  'bg-accent-success/15 border-accent-success text-tg-text';
                statusIcon = (
                  <Check className="w-4 h-4 text-accent-success shrink-0" />
                );
              } else if (isChosen && !currentFeedback.isCorrect) {
                optionClasses =
                  'bg-accent-error/15 border-accent-error text-tg-text';
                statusIcon = <X className="w-4 h-4 text-accent-error shrink-0" />;
              } else if (!currentFeedback.isCorrect && isCorrectOpt) {
                optionClasses =
                  'bg-accent-success/15 border-accent-success text-tg-text';
                statusIcon = (
                  <Check className="w-4 h-4 text-accent-success shrink-0" />
                );
              } else {
                optionClasses =
                  'bg-tg-surface border-tg-border text-tg-hint opacity-70';
              }
            } else if (isPendingOpt) {
              optionClasses =
                'bg-accent-primary/15 border-accent-primary text-tg-text';
              statusIcon = (
                <Loader2 className="w-4 h-4 text-accent-primary animate-spin shrink-0" />
              );
            }

            return (
              <button
                key={opt.id}
                type="button"
                disabled={optionsLocked}
                onClick={() => void handleChooseOption(opt.id)}
                className={`min-h-[52px] w-full rounded-2xl px-4 py-3 text-left text-sm font-medium border flex items-center justify-between gap-3 transition disabled:cursor-default ${optionClasses}`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <span className="text-xs font-mono text-tg-hint shrink-0">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <span className="break-words">{opt.text}</span>
                </span>
                {statusIcon}
              </button>
            );
          })}
        </div>

        {currentFeedback ? (
          <Button
            fullWidth
            disabled={submitTest.isPending}
            onClick={() => void handleNextOrSubmit()}
            className="mt-1"
          >
            {submitTest.isPending
              ? t.loading
              : isLastQuestion
                ? t.tests.finishTest
                : t.words.nextShort}
          </Button>
        ) : null}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 max-w-2xl">
      <PageHeader title={t.tests.title} subtitle={t.tests.subtitle} />

      {levelsQuery.isLoading ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-28 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-12 w-full rounded-xl" />
        </div>
      ) : levelsQuery.isError ? (
        <ErrorState
          message={resolveErrorMessage(levelsQuery.error)}
          onRetry={() => void levelsQuery.refetch()}
        />
      ) : levels.length === 0 ? (
        <EmptyState title={t.noData} />
      ) : (
        <Card className="p-5 flex flex-col gap-5">
          <div className="flex flex-col gap-2.5">
            <h2 className="text-sm font-semibold text-tg-text">
              {t.tests.selectLevel}
            </h2>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {levels.map((lvl) => {
                const active = lvl.code === resolvedLevel;
                return (
                  <button
                    key={lvl.code}
                    type="button"
                    onClick={() => {
                      hapticImpact('light');
                      setSelectedLevel(lvl.code);
                      setStartError(null);
                    }}
                    className={`min-h-[44px] rounded-xl text-sm font-semibold border inline-flex items-center justify-center gap-1.5 transition ${
                      active
                        ? 'bg-[var(--tg-button)] text-[var(--tg-button-text)] border-transparent'
                        : 'bg-tg-secondary text-tg-text border-tg-border hover:brightness-110'
                    }`}
                  >
                    <span>{lvl.code}</span>
                    {lvl.locked ? <Lock className="w-3.5 h-3.5 opacity-80" /> : null}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <h2 className="text-sm font-semibold text-tg-text">
              {t.tests.testTypeLabel}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {TEST_KIND_OPTIONS.map((kind) => {
                const active = selectedKind === kind;
                return (
                  <button
                    key={kind}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      hapticImpact('light');
                      setSelectedKind(kind);
                      setStartError(null);
                    }}
                    className={`min-h-[48px] px-3 rounded-xl text-sm font-semibold border inline-flex items-center justify-center text-center transition ${
                      active
                        ? 'bg-[var(--tg-button)] text-[var(--tg-button-text)] border-transparent'
                        : 'bg-tg-secondary text-tg-text border-tg-border hover:brightness-110'
                    }`}
                  >
                    {getKindLabel(kind)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-tg-text">
                {t.tests.questionCount}
              </h2>
              <span className="text-sm font-semibold text-accent-primary tabular-nums">
                {questionCount} {t.tests.questionsUnit}
              </span>
            </div>
            <div className="min-h-[44px] flex items-center px-1">
              <input
                type="range"
                min={3}
                max={30}
                step={1}
                value={questionCount}
                aria-label={t.tests.questionCount}
                onChange={(e) => {
                  setQuestionCount(Number(e.target.value));
                  setStartError(null);
                }}
                className="w-full h-2 rounded-full bg-tg-secondary appearance-none cursor-pointer accent-[var(--tg-button)]"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-tg-hint tabular-nums px-1">
              <span>3</span>
              <span>30</span>
            </div>
          </div>

          {startError ? (
            <div
              role="alert"
              className="rounded-xl border border-accent-error/30 bg-accent-error/10 px-3.5 py-3 flex items-start gap-2.5 text-sm text-tg-text"
            >
              <AlertCircle className="w-4 h-4 text-accent-error shrink-0 mt-0.5" />
              <p className="leading-snug">{startError}</p>
            </div>
          ) : null}

          <Button
            fullWidth
            disabled={createTest.isPending}
            onClick={() => void handleStartTest()}
          >
            {createTest.isPending ? t.loading : t.tests.startTest}
          </Button>
        </Card>
      )}

      <section className="flex flex-col gap-3 pt-2">
        <div className="flex items-center gap-2">
          <ClipboardList className="w-4 h-4 text-accent-purple shrink-0" />
          <h2 className="text-sm font-semibold text-tg-text">
            {t.tests.teacherTestsSection}
          </h2>
        </div>

        {teacherTestsQuery.isLoading ? (
          <div className="flex flex-col gap-2.5">
            <Skeleton className="h-20 w-full rounded-2xl" />
            <Skeleton className="h-20 w-full rounded-2xl" />
          </div>
        ) : teacherTestsQuery.isError ? (
          <ErrorState
            message={resolveErrorMessage(teacherTestsQuery.error)}
            onRetry={() => void teacherTestsQuery.refetch()}
          />
        ) : teacherTests.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="w-6 h-6" />}
            title={t.tests.teacherTestsEmpty}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {teacherTests.map((test) => (
              <Link
                key={test.id}
                to={`/tests/teacher/${encodeURIComponent(test.id)}`}
              >
                <Card className="min-h-[68px] flex items-center justify-between gap-3 hover:brightness-110 transition">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-tg-text truncate">
                      {test.levels.length > 0 ? test.levels.join(', ') : t.tests.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-tg-hint mt-1 tabular-nums">
                      <span>
                        {test.question_count} {t.tests.questionsUnit}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {test.time_per_question}s
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-accent-purple shrink-0" />
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
