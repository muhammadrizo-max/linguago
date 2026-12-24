import { create } from 'zustand';
import type { AppLanguage, User } from '../types';

export type AuthStatus =
  | 'initializing'
  | 'authenticated'
  | 'outside_telegram'
  | 'expired'
  | 'error';

interface AuthState {
  accessToken: string | null;
  user: User | null;
  status: AuthStatus;
  errorMessage: string | null;
  setSession: (token: string, user: User) => void;
  setUser: (user: User) => void;
  setUserLanguage: (language: AppLanguage) => void;
  clearTokenOnly: () => void;
  setSessionExpired: () => void;
  setOutsideTelegram: () => void;
  setAuthError: (message: string) => void;
  setInitializing: () => void;
  resetSession: () => void;
}

/**
 * In-memory auth session store.
 * NEVER persisted to localStorage/sessionStorage.
 */
export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  status: 'initializing',
  errorMessage: null,
  setSession: (token, user) =>
    set({
      accessToken: token,
      user,
      status: 'authenticated',
      errorMessage: null,
    }),
  setUser: (user) => set({ user }),
  setUserLanguage: (language) =>
    set((state) => ({
      user: state.user ? { ...state.user, language } : null,
    })),
  clearTokenOnly: () => set({ accessToken: null }),
  setSessionExpired: () =>
    set({
      accessToken: null,
      user: null,
      status: 'expired',
      errorMessage: null,
    }),
  setOutsideTelegram: () =>
    set({
      accessToken: null,
      user: null,
      status: 'outside_telegram',
      errorMessage: null,
    }),
  setAuthError: (message) =>
    set({
      accessToken: null,
      user: null,
      status: 'error',
      errorMessage: message,
    }),
  setInitializing: () =>
    set({
      status: 'initializing',
      errorMessage: null,
    }),
  resetSession: () =>
    set({
      accessToken: null,
      user: null,
      status: 'initializing',
      errorMessage: null,
    }),
}));
