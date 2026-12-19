import { AlertTriangle, Lock, RefreshCw, WifiOff } from 'lucide-react';
import { toApiError } from '@/api/errors';
import { Button } from '@/components/ui/button';

interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  title?: string;
}

/** Inline fallback for failed queries: network, 401/403/404 and 5xx each get a fitting message. */
export function ErrorState({ error, onRetry, title }: ErrorStateProps) {
  const apiError = toApiError(error);
  const Icon = apiError.isNetwork ? WifiOff : apiError.isForbidden ? Lock : AlertTriangle;
  const heading =
    title ??
    (apiError.isNetwork
      ? "You're offline"
      : apiError.isForbidden
        ? 'Access denied'
        : apiError.isNotFound
          ? 'Not found'
          : 'Something went wrong');

  return (
    <div role="alert" className="flex flex-col items-center justify-center gap-2 px-4 py-12 text-center">
      <Icon className="h-8 w-8 text-destructive" aria-hidden />
      <p className="font-medium">{heading}</p>
      <p className="max-w-md text-sm text-muted-foreground">{apiError.message}</p>
      {onRetry && !apiError.isForbidden && (
        <Button variant="outline" size="sm" className="mt-2" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" /> Try again
        </Button>
      )}
    </div>
  );
}
