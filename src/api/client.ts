import type { z } from 'zod';
import { apiErrorSchema, authResponseSchema } from '../schemas/api';
import { API_ENDPOINTS } from './contract';
import { getTelegramInitData } from '../lib/telegram';
import { useAuthStore } from '../store/authStore';
import { useToastStore } from '../store/toastStore';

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

interface RequestOptions<TSchema extends z.ZodTypeAny> {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
  schema?: TSchema;
  skipAuth?: boolean;
  isRetryAfter401?: boolean;
}

let inFlightReauth: Promise<string | null> | null = null;

function buildUrl(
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
      const response = await fetch(buildUrl(API_ENDPOINTS.AUTH_TELEGRAM), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ init_data: initData }),
      });

      if (!response.ok) {
        useAuthStore.getState().setSessionExpired();
        return null;
      }

      const json: unknown = await response.json();
      const parsed = authResponseSchema.safeParse(json);
      if (!parsed.success) {
        console.error(`[API Validation Error] ${API_ENDPOINTS.AUTH_TELEGRAM}`, parsed.error);
        useToastStore.getState().push('error', 'Server response validation failed');
        useAuthStore.getState().setSessionExpired();
        return null;
      }

      useAuthStore.getState().setSession(parsed.data.access_token, parsed.data.user);
      return parsed.data.access_token;
    } catch {
      useAuthStore.getState().setSessionExpired();
      return null;
    } finally {
      inFlightReauth = null;
    }
  })();

  return inFlightReauth;
}

async function parseErrorResponse(response: Response): Promise<ApiClientError> {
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
    response.statusText || 'Request failed',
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

  const response = await fetch(buildUrl(path, query), {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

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
    console.error(`[API Validation Error] ${method} ${path}`, parsed.error.flatten());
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
