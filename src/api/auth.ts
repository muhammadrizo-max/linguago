import { authResponseSchema, userSchema } from '../schemas/api';
import type { AppLanguage, AuthResponse, User } from '../types';
import { apiRequest } from './client';
import { API_ENDPOINTS } from './contract';

export function loginWithTelegram(initData: string): Promise<AuthResponse> {
  return apiRequest(API_ENDPOINTS.AUTH_TELEGRAM, {
    method: 'POST',
    body: { init_data: initData },
    schema: authResponseSchema,
    skipAuth: true,
  });
}

export function loginWithDev(telegramId: number): Promise<AuthResponse> {
  return apiRequest(API_ENDPOINTS.AUTH_DEV, {
    method: 'POST',
    body: { telegram_id: telegramId },
    schema: authResponseSchema,
    skipAuth: true,
  });
}

export function fetchMe(): Promise<User> {
  return apiRequest(API_ENDPOINTS.ME, {
    schema: userSchema,
  });
}

export function updateLanguage(language: AppLanguage): Promise<User> {
  return apiRequest(API_ENDPOINTS.ME_LANGUAGE, {
    method: 'PUT',
    body: { language },
    schema: userSchema,
  });
}
