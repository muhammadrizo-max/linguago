export type UserRole = 'user' | 'teacher' | 'admin';
export type AppLanguage = 'uz' | 'ru' | 'en';
export type WordsViewMode = 'list' | 'xaxis' | 'flip' | 'swipe' | 'units';
export type WordStudyMode = 'list' | 'xaxis' | 'flip' | 'swipe';

export interface User {
  id: number;
  telegram_id: number;
  first_name: string;
  last_name: string;
  username: string;
  role: UserRole;
  language: string;
  is_premium: boolean;
}

export interface UserProfile {
  user_id: number | null;
  full_name: string;
  username: string;
  role: string;
  plan: string;
  plan_expires_at: string | null;
  joined_at: string | null;
  learned_words: number;
  tests_taken: number;
  content_language: string | null;
}

export interface LearningLanguage {
  code: string;
  name: string;
  flag: string;
}

export interface UnitSummary {
  unit: string;
  total: number;
  learned: number;
}

export interface AuthResponse {
  access_token: string;
  token_type: 'bearer';
  user: User;
}

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
  };
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page?: number;
}

export interface Level {
  code: string;
  name: string;
  locked: boolean;
  requires_premium: boolean;
}

export interface Word {
  id: string;
  word: string;
  transcription: string;
  part_of_speech: string;
  translation_uz: string;
  example: string;
  example_translation_uz: string | null;
  level: string;
  learned?: boolean;
  saved?: boolean;
}

export interface WordState {
  word_id: string;
  learned: boolean;
  saved: boolean;
}

export type TestKind =
  | 'word_to_translation'
  | 'translation_to_word'
  | 'example_gap';

export interface TestOption {
  id: string;
  text: string;
}

export interface TestQuestion {
  id: string;
  prompt: string;
  word: string;
  transcription: string;
  options: TestOption[];
}

export interface TestSession {
  test_id: string;
  level: string;
  kind?: TestKind;
  questions: TestQuestion[];
}

export interface TestAnswerInput {
  question_id: string;
  option_id: string;
}

export interface TestAnswerFeedback {
  is_correct: boolean;
  correct_option_id: string;
}

export interface TestResultDetail {
  question_id: string;
  is_correct: boolean;
  correct_option_id: string;
}

export interface TestResult {
  correct: number;
  wrong: number;
  percent: number;
  details: TestResultDetail[];
}

export interface Stats {
  streak_days: number;
  learned_words: number;
  tests_taken: number;
  correct_answers: number;
  wrong_answers: number;
  accuracy: number;
  global_rank: number | null;
}

export interface WeeklyStatPoint {
  day: string;
  correct: number;
  wrong: number;
}

export interface IeltsSection {
  id: string;
  title: string;
  icon: string;
  items: number;
}

export interface IeltsItem {
  id: string;
  title: string;
  content: string;
}

export interface MentorMessageResponse {
  conversation_id: string;
  reply: string;
}

export interface Reminder {
  enabled: boolean;
  interval_hours: number;
  daily_time: string;
}

export interface UpdateReminderInput {
  enabled: boolean;
  interval_hours: number;
}

export interface PremiumPlan {
  id: string;
  title: string;
  price: string;
  currency: string;
  duration_days: number;
}

export interface PremiumStatus {
  active: boolean;
  expires_at: string | null;
}

export type TeacherSegment = 'all' | 'premium' | 'free';

export interface TeacherFinance {
  balance: number;
  total_earned: number;
  total_paid: number;
  commission_percent: number;
}

export interface TeacherTopStudent {
  user_id: number;
  full_name: string;
  username: string;
  tests_done: number;
}

export interface TeacherDashboard {
  total: number;
  premium: number;
  free: number;
  today: number;
  week_new: number;
  month_new: number;
  tests_published: number;
  avg_accuracy: number;
  top_students: TeacherTopStudent[];
  finance: TeacherFinance;
}

export interface WordSet {
  id: string;
  name: string;
  level: string;
  description: string | null;
  words_count?: number;
  created_at?: string;
  words?: Word[];
}

export interface CreateWordSetInput {
  name: string;
  level: string;
  description?: string;
}

export interface AddWordToSetInput {
  word: string;
  translation_uz: string;
  example?: string;
}

export interface StudentSummary {
  user_id: number;
  full_name: string;
  username: string;
  plan: string;
  words_learned: number;
  tests_done: number;
  referred_at: string | null;
}

export interface StudentProgressProfile {
  id: number;
  telegram_id: number;
  first_name: string;
  last_name: string | null;
  username: string | null;
  learned_words: number;
  accuracy: number;
  streak_days: number;
  last_active_at: string | null;
}

export interface RecentStudentTest {
  test_id: string;
  title: string;
  level: string;
  correct: number;
  wrong: number;
  percent: number;
  completed_at: string;
}

export interface StudentProgress {
  student: StudentProgressProfile;
  streak_days: number;
  learned_words: number;
  tests_taken: number;
  accuracy: number;
  recent_tests: RecentStudentTest[];
}

export interface ReferralStats {
  link: string | null;
  invited: number;
  premium: number;
  today: number;
  week_new: number;
  month_new: number;
}

export interface TeacherBroadcast {
  id: string;
  text: string;
  recipients: TeacherSegment;
  status: string;
  sent_count?: number | null;
  created_at: string | null;
}

export interface TeacherBroadcastsResponse {
  items: TeacherBroadcast[];
  today_count: number | null;
  daily_limit: number | null;
}

export interface CreateBroadcastInput {
  text: string;
  recipients: TeacherSegment;
}

export interface CreateBroadcastResult {
  id: string;
  recipients: TeacherSegment;
  status: string;
}

export type TeacherWordField =
  | 'translate'
  | 'example1_en'
  | 'example1_uz'
  | 'example2_en'
  | 'example2_uz'
  | 'tur'
  | 'guruh'
  | 'daraja';

export interface TeacherWord {
  id: string;
  word: string;
  translate: string;
  example1_en: string;
  example1_uz: string;
  example2_en: string;
  example2_uz: string;
  tur: string;
  guruh: string;
  daraja: string;
}

export interface TeacherWordEdit {
  id: string;
  word_id: string;
  word: string;
  field: string;
  old_value: string;
  new_value: string;
  status: string | null;
  created_at: string | null;
}

export interface DraftQuestion {
  word: string;
  options: [string, string, string, string];
  correct_index: number;
}

export type TeacherTestOrderType = 'random' | 'sequential';

export interface TeacherTest {
  id: string;
  levels: string[];
  question_count: number;
  order_type: TeacherTestOrderType;
  time_per_question: number;
  sent_count: number;
  recipients?: string;
  word_ids?: string[];
  created_at: string | null;
}

export interface CreateTeacherTestInput {
  levels: string[];
  question_count: number;
  order_type: TeacherTestOrderType;
  time_per_question: number;
  recipients: TeacherSegment;
  word_ids: string[];
}

export interface TeacherTestStats {
  sent_count: number | null;
  started_count: number | null;
  completed_count: number | null;
  avg_score: number | null;
  avg_percent: number | null;
  avg_completion_time: number | null;
}

export interface TeacherTestResultRow {
  student_id: number;
  full_name: string;
  username: string;
  score: number;
  total: number;
  completion_time: number | null;
  completed_at: string | null;
}

export interface TeacherSettings {
  display_name: string;
  username: string;
  bio: string | null;
  default_level: string | null;
  notifications_enabled: boolean | null;
  commission_percent: number | null;
  referral_code: string | null;
  extra: Array<{ key: string; value: string }>;
}

export interface StudentTeacherTest {
  id: string;
  levels: string[];
  question_count: number;
  time_per_question: number;
}

export interface StudentTeacherTestQuestion {
  id: string;
  word: string;
  prompt: string;
  options: TestOption[];
}

export interface StudentTeacherTestSession {
  session_token: string;
  time_per_question: number;
  questions: StudentTeacherTestQuestion[];
}

export interface StudentTeacherTestFinishResult {
  score: number;
  total: number;
  percent: number;
  completion_time: number | null;
}


export function getUserDisplayName(
  user: Pick<User, 'first_name' | 'last_name' | 'username'> | null | undefined,
): string {
  if (!user) return 'Foydalanuvchi';
  const full = [user.first_name?.trim(), user.last_name?.trim()]
    .filter(Boolean)
    .join(' ');
  if (full) return full;
  if (user.username?.trim()) return `@${user.username.trim().replace(/^@/, '')}`;
  return 'Foydalanuvchi';
}
