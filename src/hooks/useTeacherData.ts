import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { NETWORK_ERROR_MESSAGE } from '../api/client';
import {
  addWordToSet,
  createTeacherBroadcast,
  createTeacherTest,
  createTeacherWordSet,
  deleteTeacherTest,
  deleteTeacherWordSet,
  deleteWordFromSet,
  fetchStudentProgress,
  fetchTeacherBroadcasts,
  fetchTeacherDashboard,
  fetchTeacherReferral,
  fetchTeacherSettings,
  fetchTeacherStudents,
  fetchTeacherTestResults,
  fetchTeacherTestStats,
  fetchTeacherTests,
  fetchTeacherWordEdits,
  fetchTeacherWordSet,
  fetchTeacherWordSets,
  fetchTeacherWords,
  patchTeacherWord,
  updateTeacherWordSet,
} from '../api/teacher';
import { useT } from '../i18n';
import { hapticNotification } from '../lib/telegram';
import { useToastStore } from '../store/toastStore';
import type {
  AddWordToSetInput,
  CreateBroadcastInput,
  CreateTeacherTestInput,
  CreateWordSetInput,
  TeacherSegment,
  TeacherWordField,
} from '../types';

export const teacherKeys = {
  dashboard: ['teacher-dashboard'] as const,
  wordSets: ['teacher-word-sets'] as const,
  wordSet: (id: string) => ['teacher-word-set', id] as const,
  words: (level: string, q: string) => ['teacher-words', level, q] as const,
  wordEdits: ['teacher-word-edits'] as const,
  broadcasts: ['teacher-broadcasts'] as const,
  students: (q: string, segment: TeacherSegment) =>
    ['teacher-students', q, segment] as const,
  studentProgress: (id: string | number) =>
    ['teacher-student-progress', String(id)] as const,
  referral: ['teacher-referral'] as const,
  tests: ['teacher-tests'] as const,
  testStats: (id: string) => ['teacher-test-stats', id] as const,
  testResults: (id: string) => ['teacher-test-results', id] as const,
  settings: ['teacher-settings'] as const,
};

function getErrorMessage(err: unknown): string {
  if (err instanceof Error && err.message.trim()) {
    return err.message;
  }
  return NETWORK_ERROR_MESSAGE;
}

export function useTeacherDashboard() {
  return useQuery({
    queryKey: teacherKeys.dashboard,
    queryFn: fetchTeacherDashboard,
    staleTime: 30_000,
  });
}

export function useTeacherWordSets() {
  return useInfiniteQuery({
    queryKey: teacherKeys.wordSets,
    queryFn: ({ pageParam }) => fetchTeacherWordSets(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.items.length, 0);
      if (loaded >= lastPage.total || lastPage.items.length === 0) {
        return undefined;
      }
      return allPages.length + 1;
    },
    staleTime: 30_000,
  });
}

export function useTeacherWordSet(id: string) {
  return useQuery({
    queryKey: teacherKeys.wordSet(id),
    queryFn: () => fetchTeacherWordSet(id),
    enabled: Boolean(id),
    staleTime: 30_000,
  });
}

export function useCreateWordSet() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: (payload: CreateWordSetInput) => createTeacherWordSet(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: teacherKeys.wordSets });
      hapticNotification('success');
      pushToast('success', t.teacher.wordSetCreated);
    },
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', getErrorMessage(err));
    },
  });
}

export function useUpdateWordSet() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<CreateWordSetInput> }) =>
      updateTeacherWordSet(id, payload),
    onSuccess: (_data, vars) => {
      void queryClient.invalidateQueries({ queryKey: teacherKeys.wordSets });
      void queryClient.invalidateQueries({ queryKey: teacherKeys.wordSet(vars.id) });
      hapticNotification('success');
      pushToast('success', t.savedLabel);
    },
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', getErrorMessage(err));
    },
  });
}

export function useDeleteWordSet() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: (id: string) => deleteTeacherWordSet(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: teacherKeys.wordSets });
      hapticNotification('success');
      pushToast('success', t.teacher.wordSetDeleted);
    },
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', getErrorMessage(err));
    },
  });
}

export function useAddWordToSet(setId: string) {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: (payload: AddWordToSetInput) => addWordToSet(setId, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: teacherKeys.wordSet(setId) });
      void queryClient.invalidateQueries({ queryKey: teacherKeys.wordSets });
      hapticNotification('success');
      pushToast('success', t.teacher.wordAdded);
    },
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', getErrorMessage(err));
    },
  });
}

export function useDeleteWordFromSet(setId: string) {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: (wordId: string) => deleteWordFromSet(setId, wordId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: teacherKeys.wordSet(setId) });
      void queryClient.invalidateQueries({ queryKey: teacherKeys.wordSets });
      hapticNotification('success');
      pushToast('success', t.teacher.wordDeleted);
    },
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', getErrorMessage(err));
    },
  });
}

export function useTeacherStudents(q: string, segment: TeacherSegment) {
  return useInfiniteQuery({
    queryKey: teacherKeys.students(q, segment),
    queryFn: ({ pageParam }) =>
      fetchTeacherStudents({ q, segment, page: pageParam, limit: 20 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.items.length, 0);
      if (loaded >= lastPage.total || lastPage.items.length === 0) {
        return undefined;
      }
      return allPages.length + 1;
    },
    staleTime: 30_000,
  });
}

export function useStudentProgress(id: string) {
  return useQuery({
    queryKey: teacherKeys.studentProgress(id),
    queryFn: () => fetchStudentProgress(id),
    enabled: Boolean(id),
    staleTime: 30_000,
  });
}

export function useTeacherReferral() {
  return useQuery({
    queryKey: teacherKeys.referral,
    queryFn: fetchTeacherReferral,
    staleTime: 30_000,
  });
}

export function useTeacherBroadcasts() {
  return useQuery({
    queryKey: teacherKeys.broadcasts,
    queryFn: fetchTeacherBroadcasts,
    staleTime: 15_000,
  });
}

export function useCreateTeacherBroadcast() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: (payload: CreateBroadcastInput) => createTeacherBroadcast(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: teacherKeys.broadcasts });
      hapticNotification('success');
      pushToast('success', t.teacher.broadcastQueuedToast);
    },
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', getErrorMessage(err));
    },
  });
}

export function useTeacherWords(level: string, q: string, enabled = true) {
  return useInfiniteQuery({
    queryKey: teacherKeys.words(level, q),
    queryFn: ({ pageParam }) =>
      fetchTeacherWords({ level, q, page: pageParam, limit: 20 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.items.length, 0);
      if (loaded >= lastPage.total || lastPage.items.length === 0) {
        return undefined;
      }
      return allPages.length + 1;
    },
    enabled,
    staleTime: 30_000,
  });
}

export function usePatchTeacherWord() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: ({
      id,
      field,
      value,
    }: {
      id: string;
      field: TeacherWordField;
      value: string;
    }) => patchTeacherWord(id, { field, value }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['teacher-words'] });
      void queryClient.invalidateQueries({ queryKey: teacherKeys.wordEdits });
      hapticNotification('success');
      pushToast('success', t.teacher.wordEditSavedToast);
    },
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', getErrorMessage(err));
    },
  });
}

export function useTeacherWordEdits(enabled = true) {
  return useQuery({
    queryKey: teacherKeys.wordEdits,
    queryFn: fetchTeacherWordEdits,
    enabled,
    staleTime: 15_000,
  });
}

export function useTeacherTests() {
  return useQuery({
    queryKey: teacherKeys.tests,
    queryFn: fetchTeacherTests,
    staleTime: 30_000,
  });
}

export function useCreateTeacherTest() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: (payload: CreateTeacherTestInput) => createTeacherTest(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: teacherKeys.tests });
      void queryClient.invalidateQueries({ queryKey: teacherKeys.dashboard });
      hapticNotification('success');
      pushToast('success', t.teacher.testSavedToast);
    },
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', getErrorMessage(err));
    },
  });
}

export function useDeleteTeacherTest() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: (id: string) => deleteTeacherTest(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: teacherKeys.tests });
      void queryClient.invalidateQueries({ queryKey: teacherKeys.dashboard });
      hapticNotification('success');
      pushToast('success', t.teacher.testDeletedToast);
    },
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', getErrorMessage(err));
    },
  });
}

export function useTeacherTestStats(testId: string) {
  return useQuery({
    queryKey: teacherKeys.testStats(testId),
    queryFn: () => fetchTeacherTestStats(testId),
    enabled: Boolean(testId),
    staleTime: 30_000,
  });
}

export function useTeacherTestResults(testId: string) {
  return useQuery({
    queryKey: teacherKeys.testResults(testId),
    queryFn: () => fetchTeacherTestResults(testId),
    enabled: Boolean(testId),
    staleTime: 30_000,
  });
}

export function useTeacherSettings() {
  return useQuery({
    queryKey: teacherKeys.settings,
    queryFn: fetchTeacherSettings,
    staleTime: 60_000,
  });
}
