import { useCallback, useEffect, useRef } from 'react';
import { loginWithDev, loginWithTelegram } from '../api/auth';
import { ApiClientError, getApiBaseUrl } from '../api/client';
import { getTelegramInitData, initTelegramWebApp } from '../lib/telegram';
import { useAuthStore } from '../store/authStore';
import { useUiStore } from '../store/uiStore';

export function useAuthBootstrap() {
  const startedRef = useRef(false);
  const setSession = useAuthStore((s) => s.setSession);
  const setOutsideTelegram = useAuthStore((s) => s.setOutsideTelegram);
  const setAuthError = useAuthStore((s) => s.setAuthError);
  const setInitializing = useAuthStore((s) => s.setInitializing);
  const setUiLanguage = useUiStore((s) => s.setLanguage);

  const authenticate = useCallback(async () => {
    setInitializing();

    if (!getApiBaseUrl()) {
      setAuthError('CONFIG_MISSING');
      return;
    }

    const initData = getTelegramInitData();
    if (!initData) {
      setOutsideTelegram();
      return;
    }

    try {
      const response = await loginWithTelegram(initData);
      setUiLanguage(response.user.language);
      setSession(response.access_token, response.user);
    } catch (error) {
      const message =
        error instanceof ApiClientError
          ? error.message
          : error instanceof Error
            ? error.message
            : 'Authentication failed';
      setAuthError(message);
    }
  }, [setAuthError, setInitializing, setOutsideTelegram, setSession, setUiLanguage]);

  const authenticateDev = useCallback(
    async (telegramId: number) => {
      if (!getApiBaseUrl()) {
        setAuthError('CONFIG_MISSING');
        return;
      }
      setInitializing();
      try {
        const response = await loginWithDev(telegramId);
        setUiLanguage(response.user.language);
        setSession(response.access_token, response.user);
      } catch (error) {
        const message =
          error instanceof ApiClientError
            ? error.message
            : error instanceof Error
              ? error.message
              : 'Dev login failed';
        setAuthError(message);
      }
    },
    [setAuthError, setInitializing, setSession, setUiLanguage],
  );

  useEffect(() => {
    const cleanupTelegram = initTelegramWebApp();
    if (!startedRef.current) {
      startedRef.current = true;
      void authenticate();
    }
    return cleanupTelegram;
  }, [authenticate]);

  return { retry: authenticate, loginDev: authenticateDev };
}
