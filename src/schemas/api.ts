import { z } from 'zod';

export const userRoleSchema = z.enum(['user', 'teacher', 'admin']);
export const appLanguageSchema = z.enum(['uz', 'ru', 'en']);

export const DEFAULT_USER_FIRST_NAME = 'Foydalanuvchi';

export const userSchema = z.object({
  id: z.number().optional().default(0),
  telegram_id: z.number().optional().default(0),
  first_name: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : DEFAULT_USER_FIRST_NAME)),
  last_name: z
    .string()
    .nullish()
    .transform((v) => (v ? v.trim() : '')),
  username: z
    .string()
    .nullish()
    .transform((v) => (v ? v.trim() : '')),
  role: userRoleSchema.catch('user'),
  language: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : 'uz')),
  is_premium: z.boolean().nullish().transform((v) => Boolean(v)),
});

export const authResponseSchema = z.object({
  access_token: z.string().min(1),
  token_type: z
    .string()
    .optional()
    .transform(() => 'bearer' as const),
  user: userSchema.optional().default({
    id: 0,
    telegram_id: 0,
    first_name: DEFAULT_USER_FIRST_NAME,
    last_name: '',
    username: '',
    role: 'user',
    language: 'uz',
    is_premium: false,
  }),
});

export const userProfileSchema = z.object({
  user_id: z.number().nullish().transform((v) => v ?? null),
  full_name: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : DEFAULT_USER_FIRST_NAME)),
  username: z
    .string()
    .nullish()
    .transform((v) => (v ? v.trim().replace(/^@/, '') : '')),
  role: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : 'user')),
  plan: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : 'free')),
  plan_expires_at: z.string().nullish().transform((v) => v ?? null),
  joined_at: z.string().nullish().transform((v) => v ?? null),
  learned_words: z.number().nullish().transform((v) => v ?? 0),
  tests_taken: z.number().nullish().transform((v) => v ?? 0),
  content_language: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
});

export const learningLanguageSchema = z.object({
  code: z.string().min(1),
  name: z.string().min(1),
  flag: z.string().nullish().transform((v) => v ?? ''),
});

export const learningLanguagesSchema = z.array(learningLanguageSchema);

export const unitSummarySchema = z.object({
  unit: z.string(),
  total: z.number(),
  learned: z.number(),
});

export const unitSummariesSchema = z.array(unitSummarySchema);

export const apiErrorSchema = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
  }),
});

export const levelSchema = z.object({
  code: z.string(),
  name: z.string(),
  locked: z.boolean(),
  requires_premium: z.boolean(),
});

export const levelsSchema = z.array(levelSchema);

export const wordSchema = z.object({
  id: z.string(),
  word: z.string(),
  transcription: z.string().nullish().transform((v) => v ?? ''),
  part_of_speech: z.string().nullish().transform((v) => v ?? ''),
  translation_uz: z.string(),
  example: z.string().nullish().transform((v) => v ?? ''),
  example_translation_uz: z.string().nullish().transform((v) => v ?? null),
  level: z.string(),
  learned: z.boolean().optional(),
  saved: z.boolean().optional(),
});

export const paginatedWordsSchema = z.object({
  items: z.array(wordSchema),
  total: z.number(),
  page: z.number().optional(),
});

export const wordStateSchema = z.object({
  word_id: z.string(),
  learned: z.boolean(),
  saved: z.boolean(),
});

export const testKindSchema = z.enum([
  'word_to_translation',
  'translation_to_word',
  'example_gap',
]);

export const testOptionSchema = z.object({
  id: z.string(),
  text: z.string(),
});

export const testQuestionSchema = z
  .object({
    id: z.string(),
    prompt: z.string().nullish().transform((v) => v ?? ''),
    word: z.string().nullish().transform((v) => v ?? ''),
    transcription: z.string().nullish().transform((v) => v ?? ''),
    options: z.array(testOptionSchema).min(2),
  })
  .transform((q) => ({
    id: q.id,
    prompt: q.prompt || q.word,
    word: q.word || q.prompt,
    transcription: q.transcription,
    options: q.options,
  }));

export const testSessionSchema = z.object({
  test_id: z.string(),
  level: z.string(),
  kind: testKindSchema.optional(),
  questions: z.array(testQuestionSchema),
});

export const testAnswerFeedbackSchema = z.object({
  is_correct: z.boolean(),
  correct_option_id: z.string(),
});

export const testResultDetailSchema = z.object({
  question_id: z.string(),
  is_correct: z.boolean(),
  correct_option_id: z.string(),
});

export const testResultSchema = z.object({
  correct: z.number(),
  wrong: z.number(),
  percent: z.number(),
  details: z.array(testResultDetailSchema),
});

export const statsSchema = z.object({
  streak_days: z.number(),
  learned_words: z.number(),
  tests_taken: z.number(),
  correct_answers: z.number(),
  wrong_answers: z.number(),
  accuracy: z.number(),
  global_rank: z.number().nullable(),
});

export const weeklyStatPointSchema = z.object({
  day: z.string(),
  correct: z.number(),
  wrong: z.number(),
});

export const weeklyStatsSchema = z.array(weeklyStatPointSchema);

export const ieltsSectionSchema = z.object({
  id: z.string(),
  title: z.string(),
  icon: z.string().nullish().transform((v) => (v ? v.trim() : '')),
  items: z.number(),
});

export const ieltsSectionsSchema = z.array(ieltsSectionSchema);

export const ieltsItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(),
});

export const paginatedIeltsItemsSchema = z.object({
  items: z.array(ieltsItemSchema),
  total: z.number(),
  page: z.number().optional(),
});

export const mentorMessageResponseSchema = z.object({
  conversation_id: z.string(),
  reply: z.string(),
});

export const reminderSchema = z.object({
  enabled: z.boolean(),
  interval_hours: z.number().int().min(1).max(24),
  daily_time: z.string(),
});

export const premiumPlanSchema = z.object({
  id: z.string(),
  title: z.string(),
  price: z.string(),
  currency: z.string(),
  duration_days: z.number(),
});

export const premiumPlansSchema = z.array(premiumPlanSchema);

export const premiumStatusSchema = z.object({
  active: z.boolean(),
  expires_at: z.string().nullable(),
});

export const teacherSegmentSchema = z.enum(['all', 'premium', 'free']);

export const teacherFinanceSchema = z.object({
  balance: z.number().nullish().transform((v) => v ?? 0),
  total_earned: z.number().nullish().transform((v) => v ?? 0),
  total_paid: z.number().nullish().transform((v) => v ?? 0),
  commission_percent: z.number().nullish().transform((v) => v ?? 0),
});

export const teacherTopStudentSchema = z.object({
  user_id: z.number(),
  full_name: z
    .string()
    .nullish()
    .transform((v) => (v ? v.trim() : '')),
  username: z
    .string()
    .nullish()
    .transform((v) => (v ? v.trim().replace(/^@/, '') : '')),
  tests_done: z.number().nullish().transform((v) => v ?? 0),
});

export const teacherDashboardSchema = z.object({
  total: z.number().nullish().transform((v) => v ?? 0),
  premium: z.number().nullish().transform((v) => v ?? 0),
  free: z.number().nullish().transform((v) => v ?? 0),
  today: z.number().nullish().transform((v) => v ?? 0),
  week_new: z.number().nullish().transform((v) => v ?? 0),
  month_new: z.number().nullish().transform((v) => v ?? 0),
  tests_published: z.number().nullish().transform((v) => v ?? 0),
  avg_accuracy: z.number().nullish().transform((v) => v ?? 0),
  top_students: z
    .array(teacherTopStudentSchema)
    .nullish()
    .transform((v) => v ?? []),
  finance: teacherFinanceSchema.nullish().transform(
    (v) =>
      v ?? {
        balance: 0,
        total_earned: 0,
        total_paid: 0,
        commission_percent: 0,
      },
  ),
});

export const wordSetSchema = z.object({
  id: z.string(),
  name: z.string(),
  level: z.string(),
  description: z.string().nullable(),
  words_count: z.number().optional(),
  created_at: z.string().optional(),
  words: z.array(wordSchema).optional(),
});

export const paginatedWordSetsSchema = z.object({
  items: z.array(wordSetSchema),
  total: z.number(),
  page: z.number().optional(),
});

export const studentSummarySchema = z.object({
  user_id: z.number(),
  full_name: z
    .string()
    .nullish()
    .transform((v) => (v ? v.trim() : '')),
  username: z
    .string()
    .nullish()
    .transform((v) => (v ? v.trim().replace(/^@/, '') : '')),
  plan: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : 'free')),
  words_learned: z.number().nullish().transform((v) => v ?? 0),
  tests_done: z.number().nullish().transform((v) => v ?? 0),
  referred_at: z.string().nullish().transform((v) => v ?? null),
});

export const paginatedStudentsSchema = z.object({
  items: z.array(studentSummarySchema),
  total: z.number().nullish().transform((v) => v ?? 0),
  page: z.number().optional(),
});

export const studentProgressProfileSchema = z.object({
  id: z.number(),
  telegram_id: z.number(),
  first_name: z.string(),
  last_name: z.string().nullable(),
  username: z.string().nullable(),
  learned_words: z.number(),
  accuracy: z.number(),
  streak_days: z.number(),
  last_active_at: z.string().nullable(),
});

export const recentStudentTestSchema = z.object({
  test_id: z.string(),
  title: z.string(),
  level: z.string(),
  correct: z.number(),
  wrong: z.number(),
  percent: z.number(),
  completed_at: z.string(),
});

export const studentProgressSchema = z.object({
  student: studentProgressProfileSchema,
  streak_days: z.number(),
  learned_words: z.number(),
  tests_taken: z.number(),
  accuracy: z.number(),
  recent_tests: z.array(recentStudentTestSchema),
});

export const referralStatsSchema = z.object({
  link: z
    .string()
    .nullish()
    .transform((v) => (v && v.trim() ? v.trim() : null)),
  invited: z.number().nullish().transform((v) => v ?? 0),
  premium: z.number().nullish().transform((v) => v ?? 0),
  today: z.number().nullish().transform((v) => v ?? 0),
  week_new: z.number().nullish().transform((v) => v ?? 0),
  month_new: z.number().nullish().transform((v) => v ?? 0),
});

export const teacherBroadcastSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  text: z.string().nullish().transform((v) => v ?? ''),
  recipients: teacherSegmentSchema.catch('all'),
  status: z.string().nullish().transform((v) => v ?? 'queued'),
  sent_count: z.number().nullish().transform((v) => v ?? null),
  created_at: z.string().nullish().transform((v) => v ?? null),
});

export const teacherBroadcastsResponseSchema = z
  .union([
    z.array(teacherBroadcastSchema),
    z.object({
      items: z.array(teacherBroadcastSchema).nullish().transform((v) => v ?? []),
      today_count: z.number().nullish().transform((v) => v ?? null),
      used_today: z.number().nullish().transform((v) => v ?? null),
      sent_today: z.number().nullish().transform((v) => v ?? null),
      daily_limit: z.number().nullish().transform((v) => v ?? null),
      limit: z.number().nullish().transform((v) => v ?? null),
    }),
  ])
  .transform((data) => {
    if (Array.isArray(data)) {
      return { items: data, today_count: null, daily_limit: null };
    }
    return {
      items: data.items,
      today_count: data.today_count ?? data.used_today ?? data.sent_today ?? null,
      daily_limit: data.daily_limit ?? data.limit ?? null,
    };
  });

export const createBroadcastResultSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  recipients: teacherSegmentSchema.catch('all'),
  status: z.string().nullish().transform((v) => v ?? 'queued'),
});

export const teacherWordFieldSchema = z.enum([
  'translate',
  'example1_en',
  'example1_uz',
  'example2_en',
  'example2_uz',
  'tur',
  'guruh',
  'daraja',
]);

export const teacherWordSchema = z
  .object({
    id: z.union([z.string(), z.number()]).transform(String),
    word: z.string().nullish().transform((v) => v ?? ''),
    translate: z.string().nullish().transform((v) => v ?? ''),
    translation_uz: z.string().nullish().transform((v) => v ?? ''),
    example1_en: z.string().nullish().transform((v) => v ?? ''),
    example1_uz: z.string().nullish().transform((v) => v ?? ''),
    example2_en: z.string().nullish().transform((v) => v ?? ''),
    example2_uz: z.string().nullish().transform((v) => v ?? ''),
    example: z.string().nullish().transform((v) => v ?? ''),
    tur: z.string().nullish().transform((v) => v ?? ''),
    guruh: z.string().nullish().transform((v) => v ?? ''),
    daraja: z.string().nullish().transform((v) => v ?? ''),
    level: z.string().nullish().transform((v) => v ?? ''),
  })
  .transform((w) => ({
    id: w.id,
    word: w.word,
    translate: w.translate || w.translation_uz,
    example1_en: w.example1_en || w.example,
    example1_uz: w.example1_uz,
    example2_en: w.example2_en,
    example2_uz: w.example2_uz,
    tur: w.tur,
    guruh: w.guruh,
    daraja: w.daraja || w.level,
  }));

export const paginatedTeacherWordsSchema = z
  .union([
    z.array(teacherWordSchema),
    z.object({
      items: z.array(teacherWordSchema).nullish().transform((v) => v ?? []),
      total: z.number().nullish().transform((v) => v ?? null),
      page: z.number().optional(),
    }),
  ])
  .transform((data) => {
    if (Array.isArray(data)) {
      return { items: data, total: data.length, page: 1 };
    }
    return {
      items: data.items,
      total: data.total ?? data.items.length,
      page: data.page,
    };
  });

export const teacherWordEditSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  word_id: z.union([z.string(), z.number()]).nullish().transform((v) => (v != null ? String(v) : '')),
  word: z.string().nullish().transform((v) => v ?? ''),
  field: z.string().nullish().transform((v) => v ?? ''),
  old_value: z.union([z.string(), z.number()]).nullish().transform((v) => (v != null ? String(v) : '')),
  new_value: z.union([z.string(), z.number()]).nullish().transform((v) => (v != null ? String(v) : '')),
  status: z.string().nullish().transform((v) => v ?? null),
  created_at: z.string().nullish().transform((v) => v ?? null),
});

export const teacherWordEditsListSchema = z
  .union([
    z.array(teacherWordEditSchema),
    z.object({
      items: z.array(teacherWordEditSchema).nullish().transform((v) => v ?? []),
    }),
  ])
  .transform((data) => (Array.isArray(data) ? data : data.items));

export const teacherTestOrderTypeSchema = z.enum(['random', 'sequential']);

export const teacherTestFormSchema = z.object({
  levels: z.array(z.string().trim().min(1)).min(1),
  question_count: z.number().int().min(3).max(50),
  order_type: teacherTestOrderTypeSchema,
  time_per_question: z.number().int().min(5).max(120),
  recipients: teacherSegmentSchema,
  word_ids: z.array(z.string()),
});

export const teacherTestSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  levels: z.array(z.string()).nullish().transform((v) => v ?? []),
  question_count: z.number().nullish().transform((v) => v ?? 0),
  order_type: teacherTestOrderTypeSchema.catch('random'),
  time_per_question: z.number().nullish().transform((v) => v ?? 20),
  sent_count: z.number().nullish().transform((v) => v ?? 0),
  recipients: z.string().nullish().transform((v) => v ?? undefined),
  word_ids: z
    .array(z.union([z.string(), z.number()]).transform(String))
    .nullish()
    .transform((v) => v ?? undefined),
  created_at: z.string().nullish().transform((v) => v ?? null),
});

export const teacherTestsListSchema = z.array(teacherTestSchema);

export const teacherTestStatsSchema = z
  .object({
    sent_count: z.number().nullish().transform((v) => v ?? null),
    total_sent: z.number().nullish().transform((v) => v ?? null),
    started_count: z.number().nullish().transform((v) => v ?? null),
    started: z.number().nullish().transform((v) => v ?? null),
    completed_count: z.number().nullish().transform((v) => v ?? null),
    completed: z.number().nullish().transform((v) => v ?? null),
    avg_score: z.number().nullish().transform((v) => v ?? null),
    avg_percent: z.number().nullish().transform((v) => v ?? null),
    avg_accuracy: z.number().nullish().transform((v) => v ?? null),
    avg_completion_time: z.number().nullish().transform((v) => v ?? null),
    avg_time: z.number().nullish().transform((v) => v ?? null),
  })
  .transform((s) => ({
    sent_count: s.sent_count ?? s.total_sent,
    started_count: s.started_count ?? s.started,
    completed_count: s.completed_count ?? s.completed,
    avg_score: s.avg_score,
    avg_percent: s.avg_percent ?? s.avg_accuracy,
    avg_completion_time: s.avg_completion_time ?? s.avg_time,
  }));

export const teacherTestResultRowSchema = z.object({
  student_id: z.number(),
  full_name: z
    .string()
    .nullish()
    .transform((v) => (v ? v.trim() : '')),
  username: z
    .string()
    .nullish()
    .transform((v) => (v ? v.trim().replace(/^@/, '') : '')),
  score: z.number().nullish().transform((v) => v ?? 0),
  total: z.number().nullish().transform((v) => v ?? 0),
  completion_time: z.number().nullish().transform((v) => v ?? null),
  completed_at: z.string().nullish().transform((v) => v ?? null),
});

export const teacherTestResultsSchema = z.array(teacherTestResultRowSchema);

const KNOWN_SETTINGS_KEYS = new Set([
  'display_name',
  'full_name',
  'username',
  'bio',
  'default_level',
  'notifications_enabled',
  'commission_percent',
  'referral_code',
]);

export const teacherSettingsSchema = z
  .record(z.string(), z.unknown())
  .transform((raw) => {
    const str = (key: string): string =>
      typeof raw[key] === 'string' ? (raw[key] as string).trim() : '';
    const num = (key: string): number | null =>
      typeof raw[key] === 'number' && Number.isFinite(raw[key])
        ? (raw[key] as number)
        : null;
    const bool = (key: string): boolean | null =>
      typeof raw[key] === 'boolean' ? (raw[key] as boolean) : null;

    const extra: Array<{ key: string; value: string }> = [];
    for (const [k, v] of Object.entries(raw)) {
      if (KNOWN_SETTINGS_KEYS.has(k) || v === null || v === undefined) continue;
      if (typeof v === 'string' || typeof v === 'number' || typeof v === 'boolean') {
        extra.push({ key: k, value: String(v) });
      }
    }

    return {
      display_name: str('display_name') || str('full_name'),
      username: str('username').replace(/^@/, ''),
      bio: str('bio') || null,
      default_level: str('default_level') || null,
      notifications_enabled: bool('notifications_enabled'),
      commission_percent: num('commission_percent'),
      referral_code: str('referral_code') || null,
      extra,
    };
  });

export const studentTeacherTestSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  levels: z.array(z.string()).nullish().transform((v) => v ?? []),
  question_count: z.number().nullish().transform((v) => v ?? 0),
  time_per_question: z.number().nullish().transform((v) => v ?? 20),
});

export const studentTeacherTestsListSchema = z.array(studentTeacherTestSchema);

export const studentTeacherTestQuestionSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  word: z.string().nullish().transform((v) => v ?? ''),
  prompt: z.string().nullish().transform((v) => v ?? ''),
  options: z.array(
    z.object({
      id: z.union([z.string(), z.number()]).transform(String),
      text: z.string(),
    }),
  ),
});

export const studentTeacherTestSessionSchema = z.object({
  session_token: z.string().min(1),
  time_per_question: z.number().positive().catch(20),
  questions: z.array(studentTeacherTestQuestionSchema),
});

export const studentTeacherTestFinishResultSchema = z.object({
  score: z.number().nullish().transform((v) => v ?? 0),
  total: z.number().nullish().transform((v) => v ?? 0),
  percent: z.number().nullish().transform((v) => v ?? 0),
  completion_time: z.number().nullish().transform((v) => v ?? null),
});

export const wordSetFormSchema = z.object({
  name: z.string().trim().min(1).max(100),
  level: z.string().trim().min(1).max(20),
  description: z.string().max(300).optional(),
});

export const addWordFormSchema = z.object({
  word: z.string().trim().min(1).max(60),
  translation_uz: z.string().trim().min(1).max(200),
  example: z.string().trim().max(300).optional(),
});
