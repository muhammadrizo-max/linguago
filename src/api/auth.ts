import {
  learningLanguagesSchema,
  userProfileSchema,
  userSchema,
} from '../schemas/api';
import type { AuthResponse, LearningLanguage, User, UserProfile } from '../types';
import {
  ApiClientError,
  NETWORK_ERROR_MESSAGE,
  apiRequest,
  buildApiUrl,
  parseAuthResponseSafe,
  parseErrorResponse,
} from './client';
import { API_ENDPOINTS } from './contract';

async function postAuth(path: string, body: unknown): Promise<AuthResponse> {
  let response: Response;
  try {
    response = await fetch(buildApiUrl(path), {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(body),
    });
  } catch (error) {
    if (error instanceof ApiClientError) throw error;
    throw new ApiClientError(0, 'NETWORK_ERROR', NETWORK_ERROR_MESSAGE);
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  const raw: unknown = await response.json();
  return parseAuthResponseSafe(raw, path);
}

export function loginWithTelegram(initData: string): Promise<AuthResponse> {
  return postAuth(API_ENDPOINTS.AUTH_TELEGRAM, { init_data: initData });
}

export function loginWithDev(telegramId: number): Promise<AuthResponse> {
  return postAuth(API_ENDPOINTS.AUTH_DEV, { telegram_id: telegramId });
}

export function fetchMe(): Promise<User> {
  return apiRequest(API_ENDPOINTS.ME, {
    schema: userSchema,
  });
}

export function fetchProfile(): Promise<UserProfile> {
  return apiRequest(API_ENDPOINTS.ME_PROFILE, {
    schema: userProfileSchema,
  });
}

export function fetchLearningLanguages(): Promise<LearningLanguage[]> {
  return apiRequest(API_ENDPOINTS.LANGUAGES, {
    schema: learningLanguagesSchema,
  });
}

export function updateLanguage(language: string): Promise<User> {
  return apiRequest(API_ENDPOINTS.ME_LANGUAGE, {
    method: 'PUT',
    body: { language },
    schema: userSchema,
  });
}
