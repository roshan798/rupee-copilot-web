import { toast } from 'sonner';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { toApiError } from '@/api/errors';

export function notifySuccess(message: string): void {
  toast.success(message);
}

export function notifyError(error: unknown, fallback?: string): void {
  const apiError = toApiError(error);
  toast.error(apiError.message || fallback || 'Something went wrong.');
}

/**
 * Maps backend `ErrorDetails.fieldErrors` onto react-hook-form fields.
 * Errors that don't belong to a visible field (or a response without field errors) become a toast.
 */
export function handleFormError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
  aliases: Record<string, Path<T>> = {},
): void {
  const apiError = toApiError(error);
  const unmatched: string[] = [];
  let matched = 0;

  for (const [key, message] of Object.entries(apiError.fieldErrors)) {
    const target = aliases[key] ?? fields.find((f) => f === key);
    if (target) {
      setError(target, { type: 'server', message });
      matched += 1;
    } else {
      unmatched.push(message);
    }
  }

  if (matched === 0) toast.error(apiError.message);
  else if (unmatched.length > 0) toast.error(unmatched.join(' '));
}
