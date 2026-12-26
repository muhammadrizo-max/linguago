import {
  ieltsSectionsSchema,
  levelsSchema,
  mentorMessageResponseSchema,
  paginatedIeltsItemsSchema,
  paginatedWordsSchema,
  premiumPlansSchema,
  premiumStatusSchema,
  reminderSchema,
  statsSchema,
  studentTeacherTestFinishResultSchema,
  studentTeacherTestSessionSchema,
  studentTeacherTestsListSchema,
  testAnswerFeedbackSchema,
  testResultSchema,
  testSessionSchema,
  unitSummariesSchema,
  weeklyStatsSchema,
  wordStateSchema,
} from '../schemas/api';
import type {
  IeltsItem,
  IeltsSection,
  Level,
  MentorMessageResponse,
  Paginated,
  PremiumPlan,
  PremiumStatus,
  Reminder,
  Stats,
  StudentTeacherTest,
  StudentTeacherTestFinishResult,
  StudentTeacherTestSession,
  TestAnswerFeedback,
  TestAnswerInput,
  TestKind,
  TestResult,
  TestSession,
  UnitSummary,
  UpdateReminderInput,
  WeeklyStatPoint,
  Word,
  WordState,
} from '../types';
import { apiRequest } from './client';
import { API_ENDPOINTS } from './contract';

export function fetchLevels(): Promise<Level[]> {
  return apiRequest(API_ENDPOINTS.LEVELS, { schema: levelsSchema });
}

export function fetchWords(params: {
  level: string;
  q?: string;
  page: number;
  limit?: number;
}): Promise<Paginated<Word>> {
  return apiRequest(API_ENDPOINTS.WORDS, {
    query: {
      level: params.level,
      q: params.q ?? '',
      page: params.page,
      limit: params.limit ?? 20,
    },
    schema: paginatedWordsSchema,
  });
}

export function fetchWordsFeed(params: {
  level: string;
  seed: string;
  page: number;
  limit?: number;
}): Promise<Paginated<Word>> {
  return apiRequest(API_ENDPOINTS.WORDS_FEED, {
    query: {
      level: params.level,
      seed: params.seed,
      page: params.page,
      limit: params.limit ?? 20,
    },
    schema: paginatedWordsSchema,
  });
}

export function fetchUnits(level: string): Promise<UnitSummary[]> {
  return apiRequest(API_ENDPOINTS.UNITS, {
    query: { level },
    schema: unitSummariesSchema,
  });
}

export function fetchWordsByUnit(params: {
  level: string;
  unit: string;
  seed: string;
  page: number;
  limit?: number;
}): Promise<Paginated<Word>> {
  return apiRequest(API_ENDPOINTS.WORDS_BY_UNIT, {
    query: {
      level: params.level,
      unit: params.unit,
      seed: params.seed,
      page: params.page,
      limit: params.limit ?? 20,
    },
    schema: paginatedWordsSchema,
  });
}

export function updateWordState(
  wordId: string,
  payload: { learned?: boolean; saved?: boolean },
): Promise<WordState> {
  return apiRequest(API_ENDPOINTS.ME_WORD_STATE(wordId), {
    method: 'PUT',
    body: payload,
    schema: wordStateSchema,
  });
}

export function fetchUserWords(params: {
  state: 'saved' | 'learned';
  page: number;
}): Promise<Paginated<Word>> {
  return apiRequest(API_ENDPOINTS.ME_WORDS, {
    query: { state: params.state, page: params.page },
    schema: paginatedWordsSchema,
  });
}

export function createTestSession(params: {
  level: string;
  questions_count: number;
  kind: TestKind;
}): Promise<TestSession> {
  return apiRequest(API_ENDPOINTS.TESTS, {
    method: 'POST',
    body: params,
    schema: testSessionSchema,
  });
}

export function submitTestAnswer(
  testId: string,
  answer: TestAnswerInput,
): Promise<TestAnswerFeedback> {
  return apiRequest(API_ENDPOINTS.TEST_ANSWER(testId), {
    method: 'POST',
    body: answer,
    schema: testAnswerFeedbackSchema,
  });
}

export function submitTestSession(
  testId: string,
  answers: TestAnswerInput[],
): Promise<TestResult> {
  return apiRequest(API_ENDPOINTS.TEST_SUBMIT(testId), {
    method: 'POST',
    body: { answers },
    schema: testResultSchema,
  });
}

export function fetchStats(): Promise<Stats> {
  return apiRequest(API_ENDPOINTS.ME_STATS, { schema: statsSchema });
}

export function fetchWeeklyStats(): Promise<WeeklyStatPoint[]> {
  return apiRequest(API_ENDPOINTS.ME_STATS_WEEKLY, { schema: weeklyStatsSchema });
}

export function fetchIeltsSections(): Promise<IeltsSection[]> {
  return apiRequest(API_ENDPOINTS.IELTS_SECTIONS, { schema: ieltsSectionsSchema });
}

export function fetchIeltsSectionItems(
  sectionId: string,
  page: number,
  limit = 20,
): Promise<Paginated<IeltsItem>> {
  return apiRequest(API_ENDPOINTS.IELTS_SECTION_ITEMS(sectionId), {
    query: { page, limit },
    schema: paginatedIeltsItemsSchema,
  });
}

export function sendMentorMessage(payload: {
  conversation_id?: string;
  message: string;
}): Promise<MentorMessageResponse> {
  return apiRequest(API_ENDPOINTS.AI_MENTOR_MESSAGES, {
    method: 'POST',
    body: payload,
    schema: mentorMessageResponseSchema,
  });
}

export function fetchReminders(): Promise<Reminder> {
  return apiRequest(API_ENDPOINTS.ME_REMINDERS, { schema: reminderSchema });
}

export function updateReminders(payload: UpdateReminderInput): Promise<Reminder> {
  return apiRequest(API_ENDPOINTS.ME_REMINDERS, {
    method: 'PUT',
    body: payload,
    schema: reminderSchema,
  });
}

export function fetchPremiumPlans(): Promise<PremiumPlan[]> {
  return apiRequest(API_ENDPOINTS.PREMIUM_PLANS, { schema: premiumPlansSchema });
}

export function fetchPremiumStatus(): Promise<PremiumStatus> {
  return apiRequest(API_ENDPOINTS.ME_PREMIUM, { schema: premiumStatusSchema });
}

export function fetchStudentTeacherTests(): Promise<StudentTeacherTest[]> {
  return apiRequest(API_ENDPOINTS.STUDENT_TEACHER_TESTS, {
    schema: studentTeacherTestsListSchema,
  });
}

export function startStudentTeacherTest(
  id: string,
): Promise<StudentTeacherTestSession> {
  return apiRequest(API_ENDPOINTS.STUDENT_TEACHER_TEST_START(id), {
    method: 'POST',
    schema: studentTeacherTestSessionSchema,
  });
}

export function finishStudentTeacherTest(
  id: string,
  payload: { session_token: string; answers: TestAnswerInput[] },
): Promise<StudentTeacherTestFinishResult> {
  return apiRequest(API_ENDPOINTS.STUDENT_TEACHER_TEST_FINISH(id), {
    method: 'POST',
    body: payload,
    schema: studentTeacherTestFinishResultSchema,
  });
}
