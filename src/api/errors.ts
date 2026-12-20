import axios from 'axios';
import type { ApiResponse } from './types';

export interface ApiErrorInit {
  message: string;
  status: number;
  code?: string;
  fieldErrors?: Record<string, string>;
  isNetwork?: boolean;
}

/** The single error type thrown by the API layer. */
export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly fieldErrors: Record<string, string>;
  readonly isNetwork: boolean;

  constructor(init: ApiErrorInit) {
    super(init.message);
    this.name = 'ApiError';
    this.status = init.status;
    this.code = init.code;
    this.fieldErrors = init.fieldErrors ?? {};
    this.isNetwork = init.isNetwork ?? false;
  }

  get isUnauthorized(): boolean {
    return this.status === 401;
  }
  get isForbidden(): boolean {
    return this.status === 403;
  }
  get isNotFound(): boolean {
    return this.status === 404;
  }
  get isServerError(): boolean {
    return this.status >= 500;
  }
  get hasFieldErrors(): boolean {
    return Object.keys(this.fieldErrors).length > 0;
  }
}

function defaultMessage(status: number): string {
  if (status === 401) return 'Your session has expired. Please sign in again.';
  if (status === 403) return "You don't have permission to do that.";
  if (status === 404) return "We couldn't find that. It may have been removed or belongs to another account.";
  if (status === 409) return 'That conflicts with existing data.';
  if (status === 410) return 'This request has expired.';
  if (status >= 500) return 'Something went wrong on our side. Please try again in a moment.';
  return 'The request could not be completed.';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export async function apiErrorFromResponse(response: Response): Promise<ApiError> {
  let payload: unknown;
  try {
    payload = await response.clone().json();
  } catch {
    payload = undefined;
  }

  const body = isRecord(payload) ? payload : undefined;
  const errorDetails = body && isRecord(body.error) ? body.error : undefined;
  const fieldErrors =
    errorDetails && isRecord(errorDetails.fieldErrors)
      ? Object.fromEntries(
          Object.entries(errorDetails.fieldErrors).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
        )
      : undefined;
  const message =
    response.status >= 500
      ? defaultMessage(response.status)
      : (typeof body?.message === 'string' && body.message) ||
        (typeof body?.detail === 'string' && body.detail) ||
        defaultMessage(response.status);

  return new ApiError({
    status: response.status,
    message,
    code: typeof errorDetails?.code === 'string' ? errorDetails.code : undefined,
    fieldErrors,
  });
}

/** Normalises anything thrown by axios / the envelope into an ApiError. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error;

  if (axios.isAxiosError<ApiResponse<unknown>>(error)) {
    if (!error.response) {
      return new ApiError({
        status: 0,
        isNetwork: true,
        message:
          error.code === 'ECONNABORTED'
            ? 'The request timed out. Please try again.'
            : 'Cannot reach the server. Check your connection and try again.',
      });
    }
    const { status, data } = error.response;
    const body = data && typeof data === 'object' ? data : undefined;
    // Never surface raw 5xx messages to users.
    const problemDetail =
      body && 'detail' in body && typeof body.detail === 'string' ? body.detail : undefined;
    const message = status >= 500 ? defaultMessage(status) : body?.message || problemDetail || defaultMessage(status);
    return new ApiError({ status, message, code: body?.error?.code, fieldErrors: body?.error?.fieldErrors });
  }

  return new ApiError({
    status: -1,
    message: error instanceof Error ? error.message : 'An unexpected error occurred.',
  });
}

export function getErrorMessage(error: unknown): string {
  return toApiError(error).message;
}
