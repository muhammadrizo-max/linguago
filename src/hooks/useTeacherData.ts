import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  addWordToSet,
  createTeacherTest,
  createTeacherWordSet,
  deleteTeacherTest,
  deleteTeacherWordSet,
  deleteWordFromSet,
  fetchStudentProgress,
  fetchTeacherDashboard,
  fetchTeacherReferral,
  fetchTeacherSettings,
  fetchTeacherStudents,
  fetchTeacherTestResults,
  fetchTeacherTests,
  fetchTeacherWordSet,
  fetchTeacherWordSets,
  publishTeacherTest,
  updateTeacherSettings,
  updateTeacherTest,
  updateTeacherWordSet,
} from '../api/teacher';
import { useT } from '../i18n';
import { hapticNotification } from '../lib/telegram';
import { useToastStore } from '../store/toastStore';
import type {
  AddWordToSetInput,
  CreateTeacherTestInput,
  CreateWordSetInput,
  TeacherSettings,
} from '../types';

export const teacherKeys = {
  dashboard: ['teacher-dashboard'] as const,
  wordSets: ['teacher-word-sets'] as const,
  wordSet: (id: string) => ['teacher-word-set', id] as const,
  students: (q: string) => ['teacher-students', q] as const,
  studentProgress: (id: string | number) => ['teacher-student-progress', String(id)] as const,
  referral: ['teacher-referral'] as const,
  tests: ['teacher-tests'] as const,
  testResults: (id: string) => ['teacher-test-results', id] as const,
  settings: ['teacher-settings'] as const,
};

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
      pushToast('error', err instanceof Error ? err.message : t.errorGeneric);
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
      pushToast('error', err instanceof Error ? err.message : t.errorGeneric);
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
      pushToast('error', err instanceof Error ? err.message : t.errorGeneric);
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
      pushToast('error', err instanceof Error ? err.message : t.errorGeneric);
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
      pushToast('error', err instanceof Error ? err.message : t.errorGeneric);
    },
  });
}

export function useTeacherStudents(q: string) {
  return useInfiniteQuery({
    queryKey: teacherKeys.students(q),
    queryFn: ({ pageParam }) => fetchTeacherStudents({ q, page: pageParam }),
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

export function useTeacherTests() {
  return useInfiniteQuery({
    queryKey: teacherKeys.tests,
    queryFn: ({ pageParam }) => fetchTeacherTests(pageParam),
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
      pushToast('error', err instanceof Error ? err.message : t.errorGeneric);
    },
  });
}

export function useUpdateTeacherTest(id: string) {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: (payload: Partial<CreateTeacherTestInput>) => updateTeacherTest(id, payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: teacherKeys.tests });
      hapticNotification('success');
      pushToast('success', t.teacher.testSavedToast);
    },
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', err instanceof Error ? err.message : t.errorGeneric);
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
      pushToast('error', err instanceof Error ? err.message : t.errorGeneric);
    },
  });
}

export function usePublishTeacherTest() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: (id: string) => publishTeacherTest(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: teacherKeys.tests });
      void queryClient.invalidateQueries({ queryKey: teacherKeys.dashboard });
      hapticNotification('success');
      pushToast('success', t.teacher.publishedToast);
    },
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', err instanceof Error ? err.message : t.errorGeneric);
    },
  });
}

export function useTeacherTestResults(testId: string) {
  return useInfiniteQuery({
    queryKey: teacherKeys.testResults(testId),
    queryFn: ({ pageParam }) => fetchTeacherTestResults(testId, pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.items.length, 0);
      if (loaded >= lastPage.total || lastPage.items.length === 0) {
        return undefined;
      }
      return allPages.length + 1;
    },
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

export function useUpdateTeacherSettings() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: (payload: Partial<TeacherSettings>) => updateTeacherSettings(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(teacherKeys.settings, data);
      hapticNotification('success');
      pushToast('success', t.teacher.settingsSaved);
    },
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', err instanceof Error ? err.message : t.errorGeneric);
    },
  });
}
