import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';
import {
  fetchLearningLanguages,
  fetchProfile,
  updateLanguage,
} from '../api/auth';
import {
  createTestSession,
  fetchIeltsSectionItems,
  fetchIeltsSections,
  fetchLevels,
  fetchPremiumPlans,
  fetchPremiumStatus,
  fetchReminders,
  fetchStats,
  fetchStudentTeacherTests,
  fetchUnits,
  fetchUserWords,
  fetchWeeklyStats,
  fetchWords,
  fetchWordsByUnit,
  fetchWordsFeed,
  finishStudentTeacherTest,
  sendMentorMessage,
  startStudentTeacherTest,
  submitTestAnswer,
  submitTestSession,
  updateReminders,
  updateWordState,
} from '../api/learner';
import { useT } from '../i18n';
import { hapticNotification } from '../lib/telegram';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';
import type {
  Paginated,
  TestAnswerInput,
  TestKind,
  UpdateReminderInput,
  Word,
} from '../types';

export const learnerKeys = {
  profile: ['me-profile'] as const,
  languages: ['languages'] as const,
  levels: ['levels'] as const,
  words: (level: string, q: string) => ['words', level, q] as const,
  wordsFeed: (level: string, seed: string) => ['words-feed', level, seed] as const,
  units: (level: string) => ['units', level] as const,
  wordsByUnit: (level: string, unit: string, seed: string) =>
    ['words-by-unit', level, unit, seed] as const,
  userWords: (state: 'saved' | 'learned') => ['me-words', state] as const,
  stats: ['me-stats'] as const,
  weeklyStats: ['me-stats-weekly'] as const,
  ieltsSections: ['ielts-sections'] as const,
  ieltsItems: (sectionId: string) => ['ielts-items', sectionId] as const,
  reminders: ['me-reminders'] as const,
  premiumPlans: ['premium-plans'] as const,
  premiumStatus: ['me-premium'] as const,
  studentTeacherTests: ['student-teacher-tests'] as const,
};

export function useProfile() {
  return useQuery({
    queryKey: learnerKeys.profile,
    queryFn: fetchProfile,
    staleTime: 30_000,
  });
}

export function useLearningLanguages() {
  return useQuery({
    queryKey: learnerKeys.languages,
    queryFn: fetchLearningLanguages,
    staleTime: 5 * 60_000,
  });
}

export function useLevels() {
  return useQuery({
    queryKey: learnerKeys.levels,
    queryFn: fetchLevels,
    staleTime: 5 * 60_000,
  });
}

export function useWordsInfinite(level: string, q: string, enabled = true) {
  return useInfiniteQuery({
    queryKey: learnerKeys.words(level, q),
    queryFn: ({ pageParam }) =>
      fetchWords({ level, q, page: pageParam, limit: 20 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.items.length, 0);
      if (loaded >= lastPage.total || lastPage.items.length === 0) {
        return undefined;
      }
      return allPages.length + 1;
    },
    enabled: Boolean(level) && enabled,
    staleTime: 30_000,
  });
}

export function useWordsFeedInfinite(
  level: string,
  seed: string,
  enabled = true,
) {
  return useInfiniteQuery({
    queryKey: learnerKeys.wordsFeed(level, seed),
    queryFn: ({ pageParam }) =>
      fetchWordsFeed({ level, seed, page: pageParam, limit: 20 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.items.length, 0);
      if (loaded >= lastPage.total || lastPage.items.length === 0) {
        return undefined;
      }
      return allPages.length + 1;
    },
    enabled: Boolean(level) && Boolean(seed) && enabled,
    staleTime: 30_000,
  });
}

export function useUnits(level: string, enabled = true) {
  return useQuery({
    queryKey: learnerKeys.units(level),
    queryFn: () => fetchUnits(level),
    enabled: Boolean(level) && enabled,
    staleTime: 30_000,
  });
}

export function useWordsByUnitInfinite(
  level: string,
  unit: string,
  seed: string,
  enabled = true,
) {
  return useInfiniteQuery({
    queryKey: learnerKeys.wordsByUnit(level, unit, seed),
    queryFn: ({ pageParam }) =>
      fetchWordsByUnit({ level, unit, seed, page: pageParam, limit: 20 }),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.items.length, 0);
      if (loaded >= lastPage.total || lastPage.items.length === 0) {
        return undefined;
      }
      return allPages.length + 1;
    },
    enabled: Boolean(level) && Boolean(unit) && Boolean(seed) && enabled,
    staleTime: 30_000,
  });
}

export function useUserWordsInfinite(state: 'saved' | 'learned') {
  return useInfiniteQuery({
    queryKey: learnerKeys.userWords(state),
    queryFn: ({ pageParam }) => fetchUserWords({ state, page: pageParam }),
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

export function useToggleWordState() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: ({
      wordId,
      patch,
    }: {
      wordId: string;
      patch: { learned?: boolean; saved?: boolean };
    }) => updateWordState(wordId, patch),

    onMutate: async ({ wordId, patch }) => {
      await queryClient.cancelQueries({ queryKey: ['words'] });
      await queryClient.cancelQueries({ queryKey: ['words-feed'] });
      await queryClient.cancelQueries({ queryKey: ['words-by-unit'] });
      await queryClient.cancelQueries({ queryKey: ['me-words'] });

      const previousWordQueries = queryClient.getQueriesData<
        InfiniteData<Paginated<Word>>
      >({ queryKey: ['words'] });

      const previousFeedQueries = queryClient.getQueriesData<
        InfiniteData<Paginated<Word>>
      >({ queryKey: ['words-feed'] });

      const previousUnitWordQueries = queryClient.getQueriesData<
        InfiniteData<Paginated<Word>>
      >({ queryKey: ['words-by-unit'] });

      const previousUserWordQueries = queryClient.getQueriesData<
        InfiniteData<Paginated<Word>>
      >({ queryKey: ['me-words'] });

      const patchPages = (
        old: InfiniteData<Paginated<Word>> | undefined,
      ): InfiniteData<Paginated<Word>> | undefined => {
        if (!old) return old;
        return {
          ...old,
          pages: old.pages.map((page) => ({
            ...page,
            items: page.items.map((item) =>
              item.id === wordId ? { ...item, ...patch } : item,
            ),
          })),
        };
      };

      queryClient.setQueriesData<InfiniteData<Paginated<Word>>>(
        { queryKey: ['words'] },
        patchPages,
      );
      queryClient.setQueriesData<InfiniteData<Paginated<Word>>>(
        { queryKey: ['words-feed'] },
        patchPages,
      );
      queryClient.setQueriesData<InfiniteData<Paginated<Word>>>(
        { queryKey: ['words-by-unit'] },
        patchPages,
      );
      queryClient.setQueriesData<InfiniteData<Paginated<Word>>>(
        { queryKey: ['me-words'] },
        patchPages,
      );

      return {
        previousWordQueries,
        previousFeedQueries,
        previousUnitWordQueries,
        previousUserWordQueries,
      };
    },

    onError: (err, _vars, context) => {
      hapticNotification('error');
      if (context?.previousWordQueries) {
        for (const [key, data] of context.previousWordQueries) {
          queryClient.setQueryData(key, data);
        }
      }
      if (context?.previousFeedQueries) {
        for (const [key, data] of context.previousFeedQueries) {
          queryClient.setQueryData(key, data);
        }
      }
      if (context?.previousUnitWordQueries) {
        for (const [key, data] of context.previousUnitWordQueries) {
          queryClient.setQueryData(key, data);
        }
      }
      if (context?.previousUserWordQueries) {
        for (const [key, data] of context.previousUserWordQueries) {
          queryClient.setQueryData(key, data);
        }
      }
      pushToast('error', err instanceof Error ? err.message : t.words.stateUpdatedError);
    },

    onSuccess: (_data, vars) => {
      if (vars.patch.learned !== undefined) {
        hapticNotification('success');
      }
      void queryClient.invalidateQueries({ queryKey: learnerKeys.stats });
      void queryClient.invalidateQueries({ queryKey: ['me-words'] });
      void queryClient.invalidateQueries({ queryKey: ['units'] });
    },
  });
}

export function useCreateTest() {
  return useMutation({
    mutationFn: (params: {
      level: string;
      questions_count: number;
      kind: TestKind;
    }) => createTestSession(params),
  });
}

export function useAnswerTestQuestion() {
  return useMutation({
    mutationFn: ({
      testId,
      answer,
    }: {
      testId: string;
      answer: TestAnswerInput;
    }) => submitTestAnswer(testId, answer),
  });
}

export function useSubmitTest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      testId,
      answers,
    }: {
      testId: string;
      answers: TestAnswerInput[];
    }) => submitTestSession(testId, answers),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: learnerKeys.stats });
      void queryClient.invalidateQueries({ queryKey: learnerKeys.weeklyStats });
      void queryClient.invalidateQueries({ queryKey: learnerKeys.profile });
    },
  });
}

export function useStats() {
  return useQuery({
    queryKey: learnerKeys.stats,
    queryFn: fetchStats,
    staleTime: 30_000,
  });
}

export function useWeeklyStats() {
  return useQuery({
    queryKey: learnerKeys.weeklyStats,
    queryFn: fetchWeeklyStats,
    staleTime: 30_000,
  });
}

export function useIeltsSections() {
  return useQuery({
    queryKey: learnerKeys.ieltsSections,
    queryFn: fetchIeltsSections,
    staleTime: 5 * 60_000,
  });
}

export function useIeltsSectionItems(sectionId: string) {
  return useInfiniteQuery({
    queryKey: learnerKeys.ieltsItems(sectionId),
    queryFn: ({ pageParam }) => fetchIeltsSectionItems(sectionId, pageParam, 20),
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loaded = allPages.reduce((sum, p) => sum + p.items.length, 0);
      if (loaded >= lastPage.total || lastPage.items.length === 0) {
        return undefined;
      }
      return allPages.length + 1;
    },
    enabled: Boolean(sectionId),
    staleTime: 60_000,
  });
}

export function useSendMentorMessage() {
  return useMutation({
    mutationFn: (payload: { conversation_id?: string; message: string }) =>
      sendMentorMessage(payload),
  });
}

export function useReminders() {
  return useQuery({
    queryKey: learnerKeys.reminders,
    queryFn: fetchReminders,
    staleTime: 60_000,
  });
}

export function useSaveReminders() {
  const queryClient = useQueryClient();
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: (payload: UpdateReminderInput) => updateReminders(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(learnerKeys.reminders, data);
      hapticNotification('success');
      pushToast('success', t.reminders.savedToast);
    },
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', err instanceof Error ? err.message : t.networkError);
    },
  });
}

export function useUpdateLearningLanguage() {
  const queryClient = useQueryClient();
  const setUser = useAuthStore((s) => s.setUser);
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: (languageCode: string) => updateLanguage(languageCode),
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      void queryClient.invalidateQueries({
        queryKey: learnerKeys.profile,
        refetchType: 'all',
      });
      void queryClient.invalidateQueries({
        queryKey: learnerKeys.levels,
        refetchType: 'all',
      });
      void queryClient.invalidateQueries({
        queryKey: ['words'],
        refetchType: 'all',
      });
      void queryClient.invalidateQueries({
        queryKey: ['words-feed'],
        refetchType: 'all',
      });
      void queryClient.invalidateQueries({ queryKey: ['words-by-unit'] });
      void queryClient.invalidateQueries({ queryKey: ['units'] });
      hapticNotification('success');
      pushToast('success', t.languages.updatedToast);
    },
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', err instanceof Error ? err.message : t.networkError);
    },
  });
}

export function usePremiumPlans() {
  return useQuery({
    queryKey: learnerKeys.premiumPlans,
    queryFn: fetchPremiumPlans,
    staleTime: 5 * 60_000,
  });
}

export function usePremiumStatus() {
  return useQuery({
    queryKey: learnerKeys.premiumStatus,
    queryFn: fetchPremiumStatus,
    staleTime: 30_000,
  });
}

export function useStudentTeacherTests() {
  return useQuery({
    queryKey: learnerKeys.studentTeacherTests,
    queryFn: fetchStudentTeacherTests,
    staleTime: 30_000,
  });
}

export function useStartStudentTeacherTest() {
  return useMutation({
    mutationFn: (id: string) => startStudentTeacherTest(id),
  });
}

export function useFinishStudentTeacherTest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      session_token,
      answers,
    }: {
      id: string;
      session_token: string;
      answers: TestAnswerInput[];
    }) => finishStudentTeacherTest(id, { session_token, answers }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: learnerKeys.studentTeacherTests });
      void queryClient.invalidateQueries({ queryKey: learnerKeys.stats });
      void queryClient.invalidateQueries({ queryKey: learnerKeys.weeklyStats });
      void queryClient.invalidateQueries({ queryKey: learnerKeys.profile });
    },
  });
}
