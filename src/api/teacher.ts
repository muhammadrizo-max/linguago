import {
  createBroadcastResultSchema,
  paginatedStudentsSchema,
  paginatedTeacherWordsSchema,
  paginatedWordSetsSchema,
  referralStatsSchema,
  studentProgressSchema,
  teacherBroadcastsResponseSchema,
  teacherDashboardSchema,
  teacherSettingsSchema,
  teacherTestResultsSchema,
  teacherTestSchema,
  teacherTestStatsSchema,
  teacherTestsListSchema,
  teacherWordEditsListSchema,
  wordSchema,
  wordSetSchema,
} from '../schemas/api';
import type {
  AddWordToSetInput,
  CreateBroadcastInput,
  CreateBroadcastResult,
  CreateTeacherTestInput,
  CreateWordSetInput,
  Paginated,
  ReferralStats,
  StudentProgress,
  StudentSummary,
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
  Word,
  WordSet,
} from '../types';
import { apiRequest, apiRequestVoid } from './client';
import { API_ENDPOINTS } from './contract';

export function fetchTeacherDashboard(): Promise<TeacherDashboard> {
  return apiRequest(API_ENDPOINTS.TEACHER_DASHBOARD, {
    schema: teacherDashboardSchema,
  });
}

export function fetchTeacherWordSets(page: number): Promise<Paginated<WordSet>> {
  return apiRequest(API_ENDPOINTS.TEACHER_WORD_SETS, {
    query: { page },
    schema: paginatedWordSetsSchema,
  });
}

export function fetchTeacherWordSet(id: string): Promise<WordSet> {
  return apiRequest(API_ENDPOINTS.TEACHER_WORD_SET(id), {
    schema: wordSetSchema,
  });
}

export function createTeacherWordSet(payload: CreateWordSetInput): Promise<WordSet> {
  return apiRequest(API_ENDPOINTS.TEACHER_WORD_SETS, {
    method: 'POST',
    body: payload,
    schema: wordSetSchema,
  });
}

export function updateTeacherWordSet(
  id: string,
  payload: Partial<CreateWordSetInput>,
): Promise<WordSet> {
  return apiRequest(API_ENDPOINTS.TEACHER_WORD_SET(id), {
    method: 'PUT',
    body: payload,
    schema: wordSetSchema,
  });
}

export function deleteTeacherWordSet(id: string): Promise<void> {
  return apiRequestVoid(API_ENDPOINTS.TEACHER_WORD_SET(id), {
    method: 'DELETE',
  });
}

export function addWordToSet(id: string, payload: AddWordToSetInput): Promise<Word> {
  return apiRequest(API_ENDPOINTS.TEACHER_WORD_SET_WORDS(id), {
    method: 'POST',
    body: payload,
    schema: wordSchema,
  });
}

export function deleteWordFromSet(setId: string, wordId: string): Promise<void> {
  return apiRequestVoid(API_ENDPOINTS.TEACHER_WORD_SET_WORD(setId, wordId), {
    method: 'DELETE',
  });
}

export function fetchTeacherStudents(params: {
  q?: string;
  segment: TeacherSegment;
  page: number;
  limit?: number;
}): Promise<Paginated<StudentSummary>> {
  return apiRequest(API_ENDPOINTS.TEACHER_STUDENTS, {
    query: {
      q: params.q ?? '',
      segment: params.segment,
      page: params.page,
      limit: params.limit ?? 20,
    },
    schema: paginatedStudentsSchema,
  });
}

export function fetchStudentProgress(id: string | number): Promise<StudentProgress> {
  return apiRequest(API_ENDPOINTS.TEACHER_STUDENT_PROGRESS(id), {
    schema: studentProgressSchema,
  });
}

export function fetchTeacherReferral(): Promise<ReferralStats> {
  return apiRequest(API_ENDPOINTS.TEACHER_REFERRAL, {
    schema: referralStatsSchema,
  });
}

export function fetchTeacherBroadcasts(): Promise<TeacherBroadcastsResponse> {
  return apiRequest(API_ENDPOINTS.TEACHER_BROADCASTS, {
    schema: teacherBroadcastsResponseSchema,
  });
}

export function createTeacherBroadcast(
  payload: CreateBroadcastInput,
): Promise<CreateBroadcastResult> {
  return apiRequest(API_ENDPOINTS.TEACHER_BROADCASTS, {
    method: 'POST',
    body: payload,
    schema: createBroadcastResultSchema,
  });
}

export function fetchTeacherWords(params: {
  level?: string;
  q?: string;
  page: number;
  limit?: number;
}): Promise<Paginated<TeacherWord>> {
  return apiRequest(API_ENDPOINTS.TEACHER_WORDS, {
    query: {
      level: params.level || undefined,
      q: params.q || undefined,
      page: params.page,
      limit: params.limit ?? 20,
    },
    schema: paginatedTeacherWordsSchema,
  });
}

export function patchTeacherWord(
  id: string,
  payload: { field: TeacherWordField; value: string },
): Promise<void> {
  return apiRequestVoid(API_ENDPOINTS.TEACHER_WORD(id), {
    method: 'PATCH',
    body: payload,
  });
}

export function fetchTeacherWordEdits(): Promise<TeacherWordEdit[]> {
  return apiRequest(API_ENDPOINTS.TEACHER_WORD_EDITS, {
    schema: teacherWordEditsListSchema,
  });
}

export function fetchTeacherTests(): Promise<TeacherTest[]> {
  return apiRequest(API_ENDPOINTS.TEACHER_TESTS, {
    schema: teacherTestsListSchema,
  });
}

export function createTeacherTest(payload: CreateTeacherTestInput): Promise<TeacherTest> {
  return apiRequest(API_ENDPOINTS.TEACHER_TESTS, {
    method: 'POST',
    body: payload,
    schema: teacherTestSchema,
  });
}

export function deleteTeacherTest(id: string): Promise<void> {
  return apiRequestVoid(API_ENDPOINTS.TEACHER_TEST(id), {
    method: 'DELETE',
  });
}

export function fetchTeacherTestStats(testId: string): Promise<TeacherTestStats> {
  return apiRequest(API_ENDPOINTS.TEACHER_TEST_STATS(testId), {
    schema: teacherTestStatsSchema,
  });
}

export function fetchTeacherTestResults(
  testId: string,
): Promise<TeacherTestResultRow[]> {
  return apiRequest(API_ENDPOINTS.TEACHER_TEST_RESULTS(testId), {
    schema: teacherTestResultsSchema,
  });
}

export function fetchTeacherSettings(): Promise<TeacherSettings> {
  return apiRequest(API_ENDPOINTS.TEACHER_SETTINGS, {
    schema: teacherSettingsSchema,
  });
}
