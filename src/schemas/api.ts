import { z } from 'zod';

export const userRoleSchema = z.enum(['user', 'teacher', 'admin']);
export const appLanguageSchema = z.enum(['uz', 'ru', 'en']);

export const userSchema = z.object({
  id: z.number(),
  telegram_id: z.number(),
  first_name: z.string(),
  last_name: z.string().nullable(),
  username: z.string().nullable(),
  role: userRoleSchema,
  language: appLanguageSchema,
  is_premium: z.boolean(),
});

export const authResponseSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.literal('bearer'),
  user: userSchema,
});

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
  transcription: z.string(),
  part_of_speech: z.string(),
  translation_uz: z.string(),
  example: z.string(),
  example_translation_uz: z.string().nullable(),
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

export const testOptionSchema = z.object({
  id: z.string(),
  text: z.string(),
});

export const testQuestionSchema = z.object({
  id: z.string(),
  word: z.string(),
  transcription: z.string(),
  options: z.array(testOptionSchema).min(2),
});

export const testSessionSchema = z.object({
  test_id: z.string(),
  level: z.string(),
  questions: z.array(testQuestionSchema),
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
  description: z.string(),
  locked: z.boolean(),
});

export const ieltsSectionsSchema = z.array(ieltsSectionSchema);

export const ieltsItemSchema = z.object({
  id: z.string(),
  word: z.string(),
  translation_uz: z.string(),
  example: z.string(),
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
  hour: z.number().int().min(0).max(23),
  minute: z.number().int().min(0).max(59),
  timezone: z.string().min(1),
});

export const premiumPlanSchema = z.object({
  id: z.string(),
  title: z.string(),
  price: z.string(),
  currency: z.string(),
  duration_days: z.number(),
});

export const premiumPlansSchema = z.array(premiumPlanSchema);

export const checkoutResponseSchema = z.object({
  payment_url: z.string().min(1),
});

export const premiumStatusSchema = z.object({
  active: z.boolean(),
  expires_at: z.string().nullable(),
});

export const teacherDashboardSchema = z.object({
  students_total: z.number(),
  active_today: z.number(),
  tests_published: z.number(),
  avg_accuracy: z.number(),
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

export const paginatedStudentsSchema = z.object({
  items: z.array(studentSummarySchema),
  total: z.number(),
  page: z.number().optional(),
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
  student: studentSummarySchema,
  streak_days: z.number(),
  learned_words: z.number(),
  tests_taken: z.number(),
  accuracy: z.number(),
  recent_tests: z.array(recentStudentTestSchema),
});

export const referralStatsSchema = z.object({
  link: z.string(),
  clicks: z.number(),
  joins: z.number(),
  conversions: z.number(),
});

export const draftQuestionSchema = z
  .object({
    word: z.string().trim().min(1).max(60),
    options: z.tuple([
      z.string().trim().min(1).max(200),
      z.string().trim().min(1).max(200),
      z.string().trim().min(1).max(200),
      z.string().trim().min(1).max(200),
    ]),
    correct_index: z.number().int().min(0).max(3),
  })
  .refine(
    (q) => {
      const normalized = q.options.map((opt) => opt.toLowerCase());
      return new Set(normalized).size === 4;
    },
    { message: 'Options must be unique' },
  );

export const teacherTestFormSchema = z.object({
  title: z.string().trim().min(1).max(120),
  level: z.string().trim().min(1).max(20),
  questions: z.array(draftQuestionSchema).min(1),
});

export const teacherTestSchema = z.object({
  id: z.string(),
  title: z.string(),
  level: z.string(),
  status: z.enum(['draft', 'published']),
  questions_count: z.number(),
  attempts_count: z.number().optional(),
  questions: z.array(draftQuestionSchema).optional(),
  created_at: z.string().optional(),
});

export const paginatedTeacherTestsSchema = z.object({
  items: z.array(teacherTestSchema),
  total: z.number(),
  page: z.number().optional(),
});

export const testAttemptSummarySchema = z.object({
  id: z.string(),
  student_id: z.number(),
  student_name: z.string(),
  correct: z.number(),
  wrong: z.number(),
  percent: z.number(),
  completed_at: z.string(),
});

export const paginatedTestAttemptsSchema = z.object({
  items: z.array(testAttemptSummarySchema),
  total: z.number(),
  page: z.number().optional(),
});

export const teacherSettingsSchema = z.object({
  display_name: z.string().trim().min(1).max(100),
  bio: z.string().max(400).nullable(),
  default_level: z.string().trim().min(1).max(20),
  notifications_enabled: z.boolean(),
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
