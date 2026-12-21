import axios, { type AxiosError, type AxiosRequestConfig } from 'axios';
import { env } from '@/lib/env';
import { createLogger } from '@/lib/logger';
import { ApiError, toApiError } from './errors';
import type { ApiResponse } from './types';

const log = createLogger('http');

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Do not try POST /auth/refresh on 401 (auth endpoints, bootstrap). */
    skipAuthRefresh?: boolean;
    /** Do not announce "session expired" if the refresh fails (silent bootstrap). */
    silentAuth?: boolean;
    _retried?: boolean;
    _csrfRetried?: boolean;
    _startedAt?: number;
  }
}

export const API = {
  csrf: '/api/v1/auth/csrf',
  refresh: '/api/v1/auth/refresh',
} as const;

const CSRF_COOKIE = 'XSRF-TOKEN';
const CSRF_HEADER = 'X-XSRF-TOKEN';
const SAFE_METHODS = new Set(['get', 'head', 'options']);

export const http = axios.create({
  baseURL: env.apiBaseUrl,
  withCredentials: true, // cookie-based JWT
  timeout: 20_000,
  headers: { Accept: 'application/json' },
});

function readCookie(name: string): string | undefined {
  const match = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : undefined;
}

async function fetchWithCsrf(input: RequestInfo | URL, init: RequestInit): Promise<Response> {
  try {
    await ensureCsrf();
  } catch {
    // Continue so the backend can return its normal authentication/CSRF response.
  }

  const headers = new Headers(init.headers);
  const token = readCookie(CSRF_COOKIE);
  if (token) headers.set(CSRF_HEADER, token);

  try {
    return await fetch(input, { ...init, headers, credentials: 'include' });
  } catch (error: unknown) {
    if (init.signal?.aborted || (error instanceof Error && error.name === 'AbortError')) throw error;
    throw new ApiError({
      status: 0,
      isNetwork: true,
      message: 'Cannot reach the server. Check your connection and try again.',
    });
  }
}

/** Credentialed fetch for streaming responses, with the shared CSRF and session-refresh behavior. */
export async function fetchWithAuth(input: RequestInfo | URL, init: RequestInit): Promise<Response> {
  const method = (init.method ?? 'GET').toLowerCase();
  let response = await fetchWithCsrf(input, init);

  if (response.status === 401) {
    try {
      await refreshSession();
    } catch (error: unknown) {
      if (error instanceof ApiError && error.status !== 401) throw error;
      log.warn('session could not be refreshed');
      emitAuthExpired();
      throw new ApiError({ status: 401, message: 'Your session has expired. Please sign in again.' });
    }

    response = await fetchWithCsrf(input, init);
    if (response.status === 401) {
      emitAuthExpired();
      throw new ApiError({ status: 401, message: 'Your session has expired. Please sign in again.' });
    }
  }

  if (response.status === 403 && !SAFE_METHODS.has(method)) {
    const previousToken = readCookie(CSRF_COOKIE);
    try {
      await ensureCsrf(true);
    } catch {
      // Preserve the original forbidden response if CSRF cannot be refreshed.
    }
    const nextToken = readCookie(CSRF_COOKIE);
    if (nextToken && nextToken !== previousToken) {
      response = await fetchWithCsrf(input, init);
    }
  }

  return response;
}

// ---- CSRF bootstrap (single-flight) ---------------------------------------
let csrfInFlight: Promise<void> | null = null;

export function ensureCsrf(force = false): Promise<void> {
  if (!force && readCookie(CSRF_COOKIE)) return Promise.resolve();
  if (!csrfInFlight) {
    csrfInFlight = http
      .get(API.csrf, { skipAuthRefresh: true })
      .then(() => undefined)
      .finally(() => {
        csrfInFlight = null;
      });
  }
  return csrfInFlight;
}

// ---- Auth-expiry pub/sub (AuthProvider subscribes) ------------------------
type Listener = () => void;
const authExpiredListeners = new Set<Listener>();

export function onAuthExpired(listener: Listener): () => void {
  authExpiredListeners.add(listener);
  return () => authExpiredListeners.delete(listener);
}
function emitAuthExpired(): void {
  authExpiredListeners.forEach((l) => l());
}

// ---- Token refresh (single-flight) ----------------------------------------
let refreshInFlight: Promise<void> | null = null;

function refreshSession(): Promise<void> {
  if (!refreshInFlight) {
    refreshInFlight = http
      .post(API.refresh, undefined, { skipAuthRefresh: true })
      .then(() => undefined)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

// ---- Interceptors ----------------------------------------------------------
http.interceptors.request.use(async (config) => {
  config._startedAt = performance.now();
  const method = (config.method ?? 'get').toLowerCase();
  if (!SAFE_METHODS.has(method) && config.url !== API.csrf) {
    try {
      await ensureCsrf();
    } catch {
      // The request will fail with a proper error if the backend actually needs the token.
    }
    const token = readCookie(CSRF_COOKIE);
    if (token) config.headers.set(CSRF_HEADER, token);
  }
  return config;
});

http.interceptors.response.use(
  (response) => {
    const { config, status } = response;
    log.debug('response', {
      method: config.method,
      url: config.url,
      status,
      durationMs: Math.round(performance.now() - (config._startedAt ?? performance.now())),
    });
    return response;
  },
  async (error: unknown) => {
    if (!axios.isAxiosError(error)) return Promise.reject(toApiError(error));
    const axiosError = error as AxiosError;
    const config = axiosError.config;
    const status = axiosError.response?.status;

    // 401 → refresh once, replay the request, otherwise force sign-out.
    if (config && status === 401 && !config.skipAuthRefresh && !config._retried) {
      config._retried = true;
      try {
        await refreshSession();
        return await http.request(config);
      } catch (retryError) {
        if (retryError instanceof ApiError && retryError.status !== 401) throw retryError;
        log.warn('session could not be refreshed');
        if (!config.silentAuth) emitAuthExpired();
        throw toApiError(retryError instanceof ApiError ? retryError : axiosError);
      }
    }

    // 403 on a mutation: the CSRF token may have rotated. Re-fetch once and replay if it changed.
    const method = (config?.method ?? 'get').toLowerCase();
    if (config && status === 403 && !SAFE_METHODS.has(method) && !config._csrfRetried && !config.skipAuthRefresh) {
      config._csrfRetried = true;
      const previous = readCookie(CSRF_COOKIE);
      try {
        await ensureCsrf(true);
      } catch {
        /* fall through to the original 403 */
      }
      const fresh = readCookie(CSRF_COOKIE);
      if (fresh && fresh !== previous) return http.request(config);
    }

    const apiError = toApiError(axiosError);
    log.warn('request failed', {
      method: config?.method,
      url: config?.url,
      status: apiError.status,
      code: apiError.code,
      network: apiError.isNetwork,
    });
    return Promise.reject(apiError);
  },
);

// ---- Envelope helpers ------------------------------------------------------
/** Performs a request and returns the full ApiResponse envelope (throws ApiError on failure). */
export async function request<T>(config: AxiosRequestConfig): Promise<ApiResponse<T>> {
  const response = await http.request<ApiResponse<T>>(config);
  const body = response.data;
  if (body && body.success === false) {
    throw new ApiError({
      status: response.status,
      message: body.message || 'The request could not be completed.',
      code: body.error?.code,
      fieldErrors: body.error?.fieldErrors,
    });
  }
  return body;
}

/** Performs a request and returns only `data`, or the raw body for non-envelope endpoints. */
export async function requestData<T>(
  config: AxiosRequestConfig,
  options: { unwrapEnvelope?: boolean } = {},
): Promise<T> {
  if (options.unwrapEnvelope === false) {
    const response = await http.request<T>(config);
    return response.data;
  }
  const body = await request<T>(config);
  return body.data as T;
}
