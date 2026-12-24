import {
  paginatedStudentsSchema,
  paginatedTeacherTestsSchema,
  paginatedTestAttemptsSchema,
  paginatedWordSetsSchema,
  referralStatsSchema,
  studentProgressSchema,
  teacherDashboardSchema,
  teacherSettingsSchema,
  teacherTestSchema,
  wordSchema,
  wordSetSchema,
} from '../schemas/api';
import type {
  AddWordToSetInput,
  CreateTeacherTestInput,
  CreateWordSetInput,
  Paginated,
  ReferralStats,
  StudentProgress,
  StudentSummary,
  TeacherDashboard,
  TeacherSettings,
  TeacherTest,
  TestAttemptSummary,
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
  page: number;
}): Promise<Paginated<StudentSummary>> {
  return apiRequest(API_ENDPOINTS.TEACHER_STUDENTS, {
    query: { q: params.q ?? '', page: params.page },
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

export function fetchTeacherTests(page: number): Promise<Paginated<TeacherTest>> {
  return apiRequest(API_ENDPOINTS.TEACHER_TESTS, {
    query: { page },
    schema: paginatedTeacherTestsSchema,
  });
}

export function createTeacherTest(payload: CreateTeacherTestInput): Promise<TeacherTest> {
  return apiRequest(API_ENDPOINTS.TEACHER_TESTS, {
    method: 'POST',
    body: payload,
    schema: teacherTestSchema,
  });
}

export function updateTeacherTest(
  id: string,
  payload: Partial<CreateTeacherTestInput>,
): Promise<TeacherTest> {
  return apiRequest(API_ENDPOINTS.TEACHER_TEST(id), {
    method: 'PUT',
    body: payload,
    schema: teacherTestSchema,
  });
}

export function deleteTeacherTest(id: string): Promise<void> {
  return apiRequestVoid(API_ENDPOINTS.TEACHER_TEST(id), {
    method: 'DELETE',
  });
}

export function publishTeacherTest(id: string): Promise<TeacherTest> {
  return apiRequest(API_ENDPOINTS.TEACHER_TEST_PUBLISH(id), {
    method: 'POST',
    schema: teacherTestSchema,
  });
}

export function fetchTeacherTestResults(
  testId: string,
  page: number,
): Promise<Paginated<TestAttemptSummary>> {
  return apiRequest(API_ENDPOINTS.TEACHER_TEST_RESULTS(testId), {
    query: { page },
    schema: paginatedTestAttemptsSchema,
  });
}

export function fetchTeacherSettings(): Promise<TeacherSettings> {
  return apiRequest(API_ENDPOINTS.TEACHER_SETTINGS, {
    schema: teacherSettingsSchema,
  });
}

export function updateTeacherSettings(
  payload: Partial<TeacherSettings>,
): Promise<TeacherSettings> {
  return apiRequest(API_ENDPOINTS.TEACHER_SETTINGS, {
    method: 'PUT',
    body: payload,
    schema: teacherSettingsSchema,
  });
}
