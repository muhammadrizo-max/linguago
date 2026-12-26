import type { z } from 'zod';
import {
  apiErrorSchema,
  authResponseSchema,
  DEFAULT_USER_FIRST_NAME,
} from '../schemas/api';
import type { AuthResponse, UserRole } from '../types';
import { API_ENDPOINTS } from './contract';
import { getTelegramInitData } from '../lib/telegram';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';

export const NETWORK_ERROR_MESSAGE = "Serverga ulanib bo'lmadi";

export class ApiClientError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.code = code;
  }
}

export function getApiBaseUrl(): string {
  const raw = import.meta.env.VITE_API_BASE_URL ?? '';
  return raw.replace(/\/+$/, '');
}

export function isDevLoginEnabled(): boolean {
  return import.meta.env.VITE_DEV_LOGIN === 'true';
}

export function parseAuthResponseSafe(raw: unknown, endpoint: string): AuthResponse {
  const parsed = authResponseSchema.safeParse(raw);
  if (parsed.success) {
    return parsed.data;
  }

  console.error(`[API Validation Error] ${endpoint}`, {
    raw,
    error: parsed.error,
  });

  if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>;
    const token = obj.access_token;
    if (typeof token === 'string' && token.trim().length > 0) {
      const rawUser =
        obj.user && typeof obj.user === 'object'
          ? (obj.user as Record<string, unknown>)
          : {};

      const roleValue = rawUser.role;
      const role: UserRole =
        roleValue === 'teacher' || roleValue === 'admin' ? roleValue : 'user';

      return {
        access_token: token,
        token_type: 'bearer',
        user: {
          id: typeof rawUser.id === 'number' ? rawUser.id : 0,
          telegram_id:
            typeof rawUser.telegram_id === 'number' ? rawUser.telegram_id : 0,
          first_name:
            typeof rawUser.first_name === 'string' && rawUser.first_name.trim()
              ? rawUser.first_name.trim()
              : DEFAULT_USER_FIRST_NAME,
          last_name:
            typeof rawUser.last_name === 'string' ? rawUser.last_name.trim() : '',
          username:
            typeof rawUser.username === 'string' ? rawUser.username.trim() : '',
          role,
          language:
            typeof rawUser.language === 'string' && rawUser.language.trim()
              ? rawUser.language.trim()
              : 'uz',
          is_premium: Boolean(rawUser.is_premium),
        },
      };
    }
  }

  throw new ApiClientError(500, 'SCHEMA_VALIDATION_ERROR', `Invalid data received from ${endpoint}`);
}

interface RequestOptions<TSchema extends z.ZodTypeAny> {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  schema?: TSchema;
  skipAuth?: boolean;
  isRetryAfter401?: boolean;
}

let inFlightReauth: Promise<string | null> | null = null;

export function buildApiUrl(
  path: string,
  query?: Record<string, string | number | boolean | undefined>,
): string {
  const base = getApiBaseUrl();
  if (!base) {
    throw new ApiClientError(0, 'CONFIG_MISSING', 'VITE_API_BASE_URL is not configured.');
  }
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${base}${normalizedPath}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

async function reauthenticateOnce(): Promise<string | null> {
  if (inFlightReauth) {
    return inFlightReauth;
  }

  inFlightReauth = (async () => {
    const initData = getTelegramInitData();
    if (!initData) {
      useAuthStore.getState().setSessionExpired();
      return null;
    }

    try {
      const response = await fetch(buildApiUrl(API_ENDPOINTS.AUTH_TELEGRAM), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ init_data: initData }),
      });

      if (!response.ok) {
        useAuthStore.getState().setSessionExpired();
        return null;
      }

      const json: unknown = await response.json();
      const authData = parseAuthResponseSafe(json, API_ENDPOINTS.AUTH_TELEGRAM);
      useAuthStore.getState().setSession(authData.access_token, authData.user);
      return authData.access_token;
    } catch {
      useAuthStore.getState().setSessionExpired();
      return null;
    } finally {
      inFlightReauth = null;
    }
  })();

  return inFlightReauth;
}

export async function parseErrorResponse(response: Response): Promise<ApiClientError> {
  try {
    const raw: unknown = await response.json();
    const parsed = apiErrorSchema.safeParse(raw);
    if (parsed.success) {
      return new ApiClientError(
        response.status,
        parsed.data.error.code,
        parsed.data.error.message,
      );
    }
  } catch {
    // Non-JSON error body
  }
  return new ApiClientError(
    response.status,
    `HTTP_${response.status}`,
    response.statusText || NETWORK_ERROR_MESSAGE,
  );
}

export async function apiRequest<TSchema extends z.ZodTypeAny>(
  path: string,
  options: RequestOptions<TSchema> = {},
): Promise<z.infer<TSchema>> {
  const {
    method = 'GET',
    body,
    query,
    schema,
    skipAuth = false,
    isRetryAfter401 = false,
  } = options;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (!skipAuth) {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(buildApiUrl(path, query), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    throw new ApiClientError(0, 'NETWORK_ERROR', NETWORK_ERROR_MESSAGE);
  }

  if (response.status === 401 && !skipAuth) {
    if (!isRetryAfter401) {
      useAuthStore.getState().clearTokenOnly();
      const newToken = await reauthenticateOnce();
      if (newToken) {
        return apiRequest(path, { ...options, isRetryAfter401: true });
      }
    }
    useAuthStore.getState().setSessionExpired();
    throw new ApiClientError(401, 'UNAUTHORIZED', 'Session expired');
  }

  if (!response.ok) {
    throw await parseErrorResponse(response);
  }

  if (response.status === 204 || !schema) {
    return undefined as z.infer<TSchema>;
  }

  const rawData: unknown = await response.json();
  const parsed = schema.safeParse(rawData);

  if (!parsed.success) {
    console.error(`[API Validation Error] ${method} ${path}`, {
      raw: rawData,
      error: parsed.error.flatten(),
    });
    useToastStore.getState().push('error', `Invalid data received from ${path}`);
    throw new ApiClientError(500, 'SCHEMA_VALIDATION_ERROR', `Invalid response for ${path}`);
  }

  return parsed.data;
}

export async function apiRequestVoid(
  path: string,
  options: Omit<RequestOptions<z.ZodVoid>, 'schema'> = {},
): Promise<void> {
  await apiRequest(path, { ...options, schema: undefined });
}
