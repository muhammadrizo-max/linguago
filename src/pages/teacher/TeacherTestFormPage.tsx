import { useState, type FormEvent } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { PageHeader } from '../../components/ui/PageHeader';
import { useCreateTeacherTest } from '../../hooks/useTeacherData';
import { useTelegramBackButton } from '../../hooks/useTelegramBackButton';
import { useTelegramMainButton } from '../../hooks/useTelegramMainButton';
import { useT } from '../../i18n';
import { INPUT_LIMITS, sanitizeText } from '../../lib/sanitize';
import { getTelegramInitData } from '../../lib/telegram';
import { teacherTestFormSchema } from '../../schemas/api';
import type { DraftQuestion } from '../../types';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'IELTS'];

function createEmptyQuestion(): DraftQuestion {
  return {
    word: '',
    options: ['', '', '', ''],
    correct_index: 0,
  };
}

export function TeacherTestFormPage() {
  const t = useT();
  const navigate = useNavigate();
  const createTest = useCreateTeacherTest();
  const isInsideTelegram = Boolean(getTelegramInitData());

  useTelegramBackButton(true, () => navigate('/teacher/tests'));

  const [title, setTitle] = useState('');
  const [level, setLevel] = useState('A1');
  const [questions, setQuestions] = useState<DraftQuestion[]>([createEmptyQuestion()]);
  const [error, setError] = useState<string | null>(null);

  const submitForm = async () => {
    const cleaned = {
      title: sanitizeText(title, INPUT_LIMITS.TEST_TITLE_MAX),
      level,
      questions: questions.map((q) => ({
        word: sanitizeText(q.word, INPUT_LIMITS.WORD_MAX),
        options: [
          sanitizeText(q.options[0], INPUT_LIMITS.OPTION_MAX),
          sanitizeText(q.options[1], INPUT_LIMITS.OPTION_MAX),
          sanitizeText(q.options[2], INPUT_LIMITS.OPTION_MAX),
          sanitizeText(q.options[3], INPUT_LIMITS.OPTION_MAX),
        ] as [string, string, string, string],
        correct_index: q.correct_index,
      })),
    };

    const parsed = teacherTestFormSchema.safeParse(cleaned);
    if (!parsed.success) {
      const hasMinQuestionsIssue = parsed.error.issues.some(
        (i) => i.path.length === 1 && i.path[0] === 'questions',
      );
      const hasOptionIssue = parsed.error.issues.some(
        (i) => i.path[0] === 'questions' && i.path.length > 1,
      );
      setError(
        hasMinQuestionsIssue
          ? t.teacher.validationMinQuestion
          : hasOptionIssue
            ? t.teacher.validationFourOptions
            : parsed.error.issues[0]?.message ?? t.errorGeneric,
      );
      return;
    }

    setError(null);
    await createTest.mutateAsync(parsed.data);
    navigate('/teacher/tests', { replace: true });
  };

  useTelegramMainButton({
    text: t.save,
    visible: isInsideTelegram,
    loading: createTest.isPending,
    onClick: () => void submitForm(),
  });

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void submitForm();
  };

  const updateQuestionWord = (index: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q, idx) => (idx === index ? { ...q, word: value } : q)),
    );
  };

  const updateOption = (qIndex: number, optIndex: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q, idx) => {
        if (idx !== qIndex) return q;
        const next: [string, string, string, string] = [...q.options];
        next[optIndex] = value;
        return { ...q, options: next };
      }),
    );
  };

  const updateCorrectIndex = (qIndex: number, optIndex: number) => {
    setQuestions((prev) =>
      prev.map((q, idx) =>
        idx === qIndex ? { ...q, correct_index: optIndex } : q,
      ),
    );
  };

  const addQuestion = () => {
    setQuestions((prev) => [...prev, createEmptyQuestion()]);
  };

  const removeQuestion = (qIndex: number) => {
    setQuestions((prev) => prev.filter((_, idx) => idx !== qIndex));
  };

  return (
    <form onSubmit={handleFormSubmit} className="flex flex-col gap-4 max-w-2xl">
      <PageHeader title={t.teacher.createTest} />

      <Card className="p-5 flex flex-col gap-3">
        <Input
          id="test-title"
          label={t.teacher.testTitleLabel}
          maxLength={INPUT_LIMITS.TEST_TITLE_MAX}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="test-level" className="text-xs font-medium text-tg-hint">
            {t.teacher.testLevelLabel}
          </label>
          <select
            id="test-level"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
            className="min-h-[44px] rounded-xl bg-tg-secondary border border-tg-border px-3.5 text-sm text-tg-text focus:border-[var(--tg-button)] focus:outline-none"
          >
            {LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>
      </Card>

      <div className="flex flex-col gap-3">
        {questions.map((q, qIdx) => (
          <Card key={qIdx} className="p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-tg-text">
                {t.teacher.questionLabel} {qIdx + 1}
              </h2>
              {questions.length > 1 ? (
                <button
                  type="button"
                  onClick={() => removeQuestion(qIdx)}
                  aria-label={t.teacher.removeQuestion}
                  className="min-h-[44px] min-w-[44px] -mr-2 rounded-xl text-accent-error hover:bg-accent-error/15 flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              ) : null}
            </div>

            <Input
              id={`q-${qIdx}-word`}
              label={t.teacher.wordLabel}
              maxLength={INPUT_LIMITS.WORD_MAX}
              value={q.word}
              onChange={(e) => updateQuestionWord(qIdx, e.target.value)}
              required
            />

            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium text-tg-hint">
                {t.teacher.correctOptionLabel}
              </p>
              {([0, 1, 2, 3] as const).map((optIdx) => (
                <div key={optIdx} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`correct-${qIdx}`}
                    checked={q.correct_index === optIdx}
                    onChange={() => updateCorrectIndex(qIdx, optIdx)}
                    aria-label={`${t.teacher.correctOptionLabel} ${optIdx + 1}`}
                    className="w-5 h-5 accent-[#00E676] shrink-0"
                  />
                  <input
                    type="text"
                    value={q.options[optIdx]}
                    maxLength={INPUT_LIMITS.OPTION_MAX}
                    onChange={(e) => updateOption(qIdx, optIdx, e.target.value)}
                    placeholder={`${t.teacher.optionLabel} ${optIdx + 1}`}
                    aria-label={`${t.teacher.optionLabel} ${optIdx + 1}`}
                    required
                    className="min-h-[44px] flex-1 rounded-xl bg-tg-secondary border border-tg-border px-3.5 text-sm text-tg-text placeholder:text-tg-hint/70 focus:border-[var(--tg-button)] focus:outline-none"
                  />
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      {error ? (
        <p role="alert" className="text-sm text-accent-error">
          {error}
        </p>
      ) : null}

      <Button variant="secondary" fullWidth onClick={addQuestion}>
        <Plus className="w-4 h-4" />
        <span>{t.teacher.addQuestion}</span>
      </Button>

      {!isInsideTelegram ? (
        <Button type="submit" disabled={createTest.isPending} fullWidth>
          {createTest.isPending ? t.loading : t.save}
        </Button>
      ) : null}
    </form>
  );
}
