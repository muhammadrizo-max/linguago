import { useState, type FormEvent } from 'react';
import { Info } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { PageHeader } from '../../components/ui/PageHeader';
import { useCreateTeacherTest } from '../../hooks/useTeacherData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useTelegramMainButton } from '../../hooks/useTelegramMainButton';
import { useT } from '../../i18n';
import { getTelegramInitData } from '../../lib/telegram';
import { teacherTestFormSchema } from '../../schemas/api';
import type { TeacherTestOrderType } from '../../types';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'IELTS'] as const;

export function TeacherTestFormPage() {
  const t = useT();
  const navigate = useNavigate();
  const createTest = useCreateTeacherTest();
  const isInsideTelegram = Boolean(getTelegramInitData());

  useTelegramBackButton(true, () => navigate('/teacher/tests'));

  const [selectedLevels, setSelectedLevels] = useState<string[]>(['A1']);
  const [questionCount, setQuestionCount] = useState(10);
  const [orderType, setOrderType] = useState<TeacherTestOrderType>('random');
  const [timePerQuestion, setTimePerQuestion] = useState(20);
  const [error, setError] = useState<string | null>(null);

  const toggleLevel = (lvl: string) => {
    setError(null);
    setSelectedLevels((prev) =>
      prev.includes(lvl) ? prev.filter((item) => item !== lvl) : [...prev, lvl],
    );
  };

  const submitForm = async () => {
    const parsed = teacherTestFormSchema.safeParse({
      levels: selectedLevels,
      question_count: questionCount,
      order_type: orderType,
      time_per_question: timePerQuestion,
    });

    if (!parsed.success) {
      const hasLevelsError = parsed.error.issues.some((i) => i.path[0] === 'levels');
      setError(
        hasLevelsError
          ? t.teacher.selectLevelsError
          : parsed.error.issues[0]?.message ?? t.errorGeneric,
      );
      return;
    }

    setError(null);
    try {
      await createTest.mutateAsync(parsed.data);
      navigate('/teacher/tests', { replace: true });
    } catch (err) {
      setError(err instanceof Error && err.message ? err.message : t.networkError);
    }
  };

  useTelegramMainButton({
    text: t.create,
    visible: isInsideTelegram,
    loading: createTest.isPending,
    onClick: () => void submitForm(),
  });

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitForm();
  };

  return (
    <form onSubmit={handleFormSubmit} className="flex flex-col gap-4 max-w-2xl">
      <PageHeader title={t.teacher.createTest} />

      <Card className="p-5 flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-tg-hint">{t.teacher.testLevelLabel}</p>
          <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
            {LEVELS.map((lvl) => {
              const active = selectedLevels.includes(lvl);
              return (
                <button
                  key={lvl}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleLevel(lvl)}
                  className={`min-h-[44px] rounded-xl text-sm font-semibold border transition ${
                    active
                      ? 'bg-[var(--tg-button)] text-[var(--tg-button-text)] border-transparent'
                      : 'bg-tg-secondary text-tg-text border-tg-border hover:brightness-110'
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="teacher-question-count"
              className="text-xs font-medium text-tg-hint"
            >
              {t.tests.questionCount}
            </label>
            <span className="text-sm font-semibold text-tg-text tabular-nums">
              {questionCount} {t.tests.questionsUnit}
            </span>
          </div>
          <input
            id="teacher-question-count"
            type="range"
            min={3}
            max={50}
            step={1}
            value={questionCount}
            onChange={(e) => setQuestionCount(Number(e.target.value))}
            className="w-full h-2 rounded-lg appearance-none bg-tg-secondary accent-[var(--tg-button)] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-tg-hint tabular-nums">
            <span>3</span>
            <span>50</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium text-tg-hint">{t.teacher.orderLabel}</p>
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { value: 'random', label: t.teacher.orderRandom },
                { value: 'sequential', label: t.teacher.orderSequential },
              ] as const
            ).map((opt) => {
              const active = orderType === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setOrderType(opt.value)}
                  className={`min-h-[44px] rounded-xl px-3 text-sm font-medium border transition ${
                    active
                      ? 'bg-[var(--tg-button)] text-[var(--tg-button-text)] border-transparent'
                      : 'bg-tg-secondary text-tg-text border-tg-border hover:brightness-110'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="teacher-time-per-question"
              className="text-xs font-medium text-tg-hint"
            >
              {t.teacher.timePerQuestionLabel}
            </label>
            <span className="text-sm font-semibold text-tg-text tabular-nums">
              {timePerQuestion} {t.teacher.secondsUnit}
            </span>
          </div>
          <input
            id="teacher-time-per-question"
            type="range"
            min={5}
            max={120}
            step={1}
            value={timePerQuestion}
            onChange={(e) => setTimePerQuestion(Number(e.target.value))}
            className="w-full h-2 rounded-lg appearance-none bg-tg-secondary accent-[var(--tg-button)] cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-tg-hint tabular-nums">
            <span>5s</span>
            <span>120s</span>
          </div>
        </div>
      </Card>

      {error ? (
        <p role="alert" className="text-sm text-accent-error">
          {error}
        </p>
      ) : null}

      {!isInsideTelegram ? (
        <Button type="submit" disabled={createTest.isPending} fullWidth>
          {createTest.isPending ? t.loading : t.create}
        </Button>
      ) : null}

      <p className="flex items-center justify-center gap-1.5 text-xs text-tg-hint text-center">
        <Info className="w-3.5 h-3.5 shrink-0" />
        <span>{t.teacher.botDeliveryNote}</span>
      </p>
    </form>
  );
}
