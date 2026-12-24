import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';
import { updateLanguage } from '../api/auth';
import {
  createPremiumCheckout,
  createTestSession,
  fetchIeltsSectionItems,
  fetchIeltsSections,
  fetchLevels,
  fetchPremiumPlans,
  fetchPremiumStatus,
  fetchReminders,
  fetchStats,
  fetchUserWords,
  fetchWeeklyStats,
  fetchWords,
  sendMentorMessage,
  submitTestSession,
  updateReminders,
  updateWordState,
} from '../api/learner';
import { useT } from '../i18n';
import { hapticNotification } from '../lib/telegram';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';
import { useUiStore } from '../store/uiStore';
import type {
  AppLanguage,
  Paginated,
  Reminder,
  TestAnswerInput,
  Word,
} from '../types';

export const learnerKeys = {
  levels: ['levels'] as const,
  words: (level: string, q: string) => ['words', level, q] as const,
  userWords: (state: 'saved' | 'learned') => ['me-words', state] as const,
  stats: ['me-stats'] as const,
  weeklyStats: ['me-stats-weekly'] as const,
  ieltsSections: ['ielts-sections'] as const,
  ieltsItems: (sectionId: string) => ['ielts-items', sectionId] as const,
  reminders: ['me-reminders'] as const,
  premiumPlans: ['premium-plans'] as const,
  premiumStatus: ['me-premium'] as const,
};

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
      await queryClient.cancelQueries({ queryKey: ['me-words'] });

      const previousWordQueries = queryClient.getQueriesData<
        InfiniteData<Paginated<Word>>
      >({ queryKey: ['words'] });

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
        { queryKey: ['me-words'] },
        patchPages,
      );

      return { previousWordQueries, previousUserWordQueries };
    },

    onError: (_err, _vars, context) => {
      hapticNotification('error');
      if (context?.previousWordQueries) {
        for (const [key, data] of context.previousWordQueries) {
          queryClient.setQueryData(key, data);
        }
      }
      if (context?.previousUserWordQueries) {
        for (const [key, data] of context.previousUserWordQueries) {
          queryClient.setQueryData(key, data);
        }
      }
      pushToast('error', t.words.stateUpdatedError);
    },

    onSuccess: () => {
      hapticNotification('success');
      void queryClient.invalidateQueries({ queryKey: learnerKeys.stats });
      void queryClient.invalidateQueries({ queryKey: ['me-words'] });
    },
  });
}

export function useCreateTest() {
  return useMutation({
    mutationFn: (params: { level: string; questions_count: number }) =>
      createTestSession(params),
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
    queryFn: ({ pageParam }) => fetchIeltsSectionItems(sectionId, pageParam),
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
    mutationFn: (payload: Reminder) => updateReminders(payload),
    onSuccess: (data) => {
      queryClient.setQueryData(learnerKeys.reminders, data);
      hapticNotification('success');
      pushToast('success', t.reminders.savedToast);
    },
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', err instanceof Error ? err.message : t.errorGeneric);
    },
  });
}

export function useUpdateLanguage() {
  const setUser = useAuthStore((s) => s.setUser);
  const setUiLanguage = useUiStore((s) => s.setLanguage);
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: (language: AppLanguage) => updateLanguage(language),
    onSuccess: (updatedUser) => {
      setUser(updatedUser);
      setUiLanguage(updatedUser.language);
      hapticNotification('success');
      pushToast('success', t.languages.updatedToast);
    },
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', err instanceof Error ? err.message : t.errorGeneric);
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

export function useCreatePremiumCheckout() {
  const pushToast = useToastStore((s) => s.push);
  const t = useT();

  return useMutation({
    mutationFn: (planId: string) => createPremiumCheckout(planId),
    onError: (err) => {
      hapticNotification('error');
      pushToast('error', err instanceof Error ? err.message : t.errorGeneric);
    },
  });
}
