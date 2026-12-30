import type {
  AddWordToSetInput,
  AuthResponse,
  CreateBroadcastInput,
  CreateBroadcastResult,
  CreateTeacherTestInput,
  CreateWordSetInput,
  IeltsItem,
  IeltsSection,
  LearningLanguage,
  Level,
  MentorMessageResponse,
  Paginated,
  PremiumPlan,
  PremiumStatus,
  ReferralStats,
  Reminder,
  Stats,
  StudentProgress,
  StudentSummary,
  StudentTeacherTest,
  StudentTeacherTestFinishResult,
  StudentTeacherTestSession,
  TeacherBroadcastsResponse,
  TeacherDashboard,
  TeacherSegment,
  TeacherSettings,
  TeacherTest,
  TeacherTestResultRow,
  TeacherTestStats,
  TeacherWord,
  TeacherWordEdit,
  TeacherWordField,
  TestAnswerInput,
  TestResult,
  TestSession,
  UnitSummary,
  UpdateReminderInput,
  User,
  UserProfile,
  WeeklyStatPoint,
  Word,
  WordSet,
  WordState,
} from '../types';

/**
 * Single source of truth for all LinguaGo backend API endpoints and types.
 * Base URL comes from VITE_API_BASE_URL.
 * Every endpoint except /auth/* requires `Authorization: Bearer <access_token>`.
 * Error payload shape: `{ error: { code: string, message: string } }`.
 */
export const API_ENDPOINTS = {
  // Auth
  AUTH_TELEGRAM: '/auth/telegram',
  AUTH_DEV: '/auth/dev',

  // Profile
  ME: '/me',
  ME_PROFILE: '/me/profile',
  ME_LANGUAGE: '/me/language',
  LANGUAGES: '/languages',

  // Words, Levels & Units
  LEVELS: '/levels',
  WORDS: '/words',
  WORDS_FEED: '/words/feed',
  UNITS: '/units',
  WORDS_BY_UNIT: '/words/by-unit',
  ME_WORDS: '/me/words',
  ME_WORD_STATE: (wordId: string) => `/me/words/${encodeURIComponent(wordId)}/state`,
  TTS: '/tts',

  // Tests
  TESTS: '/tests',
  TEST_ANSWER: (testId: string) => `/tests/${encodeURIComponent(testId)}/answer`,
  TEST_SUBMIT: (testId: string) => `/tests/${encodeURIComponent(testId)}/submit`,

  // Student teacher-tests
  STUDENT_TEACHER_TESTS: '/student/teacher-tests',
  STUDENT_TEACHER_TEST_START: (id: string) =>
    `/student/teacher-tests/${encodeURIComponent(id)}/start`,
  STUDENT_TEACHER_TEST_FINISH: (id: string) =>
    `/student/teacher-tests/${encodeURIComponent(id)}/finish`,

  // Status
  ME_STATS: '/me/stats',
  ME_STATS_WEEKLY: '/me/stats/weekly',
  ME_LEADERBOARD: '/me/leaderboard',

  // IELTS
  IELTS_SECTIONS: '/ielts/sections',
  IELTS_SECTION_ITEMS: (sectionId: string) =>
    `/ielts/sections/${encodeURIComponent(sectionId)}/items`,

  // AI Mentor
  AI_MENTOR_MESSAGES: '/ai/mentor/messages',

  // Reminders
  ME_REMINDERS: '/me/reminders',

  // Premium
  PREMIUM_PLANS: '/premium/plans',
  ME_PREMIUM: '/me/premium',

  // Teacher (role === "teacher")
  TEACHER_DASHBOARD: '/teacher/dashboard',
  TEACHER_WORD_SETS: '/teacher/word-sets',
  TEACHER_WORD_SET: (id: string) => `/teacher/word-sets/${encodeURIComponent(id)}`,
  TEACHER_WORD_SET_WORDS: (id: string) => `/teacher/word-sets/${encodeURIComponent(id)}/words`,
  TEACHER_WORD_SET_WORD: (id: string, wordId: string) =>
    `/teacher/word-sets/${encodeURIComponent(id)}/words/${encodeURIComponent(wordId)}`,
  TEACHER_WORDS: '/teacher/words',
  TEACHER_WORD: (id: string) => `/teacher/words/${encodeURIComponent(id)}`,
  TEACHER_WORD_EDITS: '/teacher/word-edits',
  TEACHER_BROADCASTS: '/teacher/broadcasts',
  TEACHER_STUDENTS: '/teacher/students',
  TEACHER_STUDENT_PROGRESS: (id: string | number) =>
    `/teacher/students/${encodeURIComponent(String(id))}/progress`,
  TEACHER_REFERRAL: '/teacher/referral',
  TEACHER_TESTS: '/teacher/tests',
  TEACHER_TEST: (id: string) => `/teacher/tests/${encodeURIComponent(id)}`,
  TEACHER_TEST_PUBLISH: (id: string) => `/teacher/tests/${encodeURIComponent(id)}/publish`,
  TEACHER_TEST_STATS: (id: string) => `/teacher/tests/${encodeURIComponent(id)}/stats`,
  TEACHER_TEST_RESULTS: (id: string) => `/teacher/tests/${encodeURIComponent(id)}/results`,
  TEACHER_SETTINGS: '/teacher/settings',
} as const;

export interface ApiContract {
  'POST /auth/telegram': {
    body: { init_data: string };
    response: AuthResponse;
  };
  'POST /auth/dev': {
    body: { telegram_id: number };
    response: AuthResponse;
  };
  'GET /me': {
    response: User;
  };
  'GET /me/profile': {
    response: UserProfile;
  };
  'GET /languages': {
    response: LearningLanguage[];
  };
  'PUT /me/language': {
    body: { language: string };
    response: User;
  };
  'GET /levels': {
    response: Level[];
  };
  'GET /words': {
    query: { level?: string; q?: string; page?: number; limit?: number };
    response: Paginated<Word>;
  };
  'GET /words/feed': {
    query: { level: string; seed: string; page?: number; limit?: number };
    response: Paginated<Word>;
  };
  'GET /units': {
    query: { level: string };
    response: UnitSummary[];
  };
  'GET /words/by-unit': {
    query: { level: string; unit: string; seed: string; page?: number; limit?: number };
    response: Paginated<Word>;
  };
  'PUT /me/words/:wordId/state': {
    body: { learned?: boolean; saved?: boolean };
    response: WordState;
  };
  'GET /me/words': {
    query: { state: 'saved' | 'learned'; page?: number };
    response: Paginated<Word>;
  };
  'GET /tts': {
    query: { text: string };
    response: Blob;
  };
  'POST /tests': {
    body: { level: string; questions_count: number; kind: string };
    response: TestSession;
  };
  'POST /tests/:testId/answer': {
    body: TestAnswerInput;
    response: { is_correct: boolean; correct_option_id: string };
  };
  'POST /tests/:testId/submit': {
    body: { answers: TestAnswerInput[] };
    response: TestResult;
  };
  'GET /me/stats': {
    response: Stats;
  };
  'GET /me/stats/weekly': {
    response: WeeklyStatPoint[];
  };
  'GET /ielts/sections': {
    response: IeltsSection[];
  };
  'GET /ielts/sections/:sectionId/items': {
    query: { page?: number; limit?: number };
    response: Paginated<IeltsItem>;
  };
  'POST /ai/mentor/messages': {
    body: { conversation_id?: string; message: string };
    response: MentorMessageResponse;
  };
  'GET /me/reminders': {
    response: Reminder;
  };
  'PUT /me/reminders': {
    body: UpdateReminderInput;
    response: Reminder;
  };
  'GET /premium/plans': {
    response: PremiumPlan[];
  };
  'GET /me/premium': {
    response: PremiumStatus;
  };
  'GET /teacher/dashboard': {
    response: TeacherDashboard;
  };
  'GET /teacher/word-sets': {
    query: { page?: number };
    response: Paginated<WordSet>;
  };
  'POST /teacher/word-sets': {
    body: CreateWordSetInput;
    response: WordSet;
  };
  'PUT /teacher/word-sets/:id': {
    body: Partial<CreateWordSetInput>;
    response: WordSet;
  };
  'DELETE /teacher/word-sets/:id': {
    response: void;
  };
  'POST /teacher/word-sets/:id/words': {
    body: AddWordToSetInput;
    response: Word;
  };
  'DELETE /teacher/word-sets/:id/words/:wordId': {
    response: void;
  };
  'GET /teacher/students': {
    query: { q?: string; segment?: TeacherSegment; page?: number; limit?: number };
    response: Paginated<StudentSummary>;
  };
  'GET /teacher/students/:id/progress': {
    response: StudentProgress;
  };
  'GET /teacher/referral': {
    response: ReferralStats;
  };
  'GET /teacher/broadcasts': {
    response: TeacherBroadcastsResponse;
  };
  'POST /teacher/broadcasts': {
    body: CreateBroadcastInput;
    response: CreateBroadcastResult;
  };
  'GET /teacher/words': {
    query: { level?: string; q?: string; page?: number; limit?: number };
    response: Paginated<TeacherWord>;
  };
  'PATCH /teacher/words/:id': {
    body: { field: TeacherWordField; value: string };
    response: void;
  };
  'GET /teacher/word-edits': {
    response: TeacherWordEdit[];
  };
  'GET /teacher/tests': {
    response: TeacherTest[];
  };
  'POST /teacher/tests': {
    body: CreateTeacherTestInput;
    response: TeacherTest;
  };
  'DELETE /teacher/tests/:id': {
    response: void;
  };
  'GET /teacher/tests/:id/stats': {
    response: TeacherTestStats;
  };
  'GET /teacher/tests/:id/results': {
    response: TeacherTestResultRow[];
  };
  'GET /teacher/settings': {
    response: TeacherSettings;
  };
  'GET /student/teacher-tests': {
    response: StudentTeacherTest[];
  };
  'POST /student/teacher-tests/:id/start': {
    response: StudentTeacherTestSession;
  };
  'POST /student/teacher-tests/:id/finish': {
    body: { session_token: string; answers: TestAnswerInput[] };
    response: StudentTeacherTestFinishResult;
  };
}
