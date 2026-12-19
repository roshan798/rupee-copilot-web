import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { createLogger } from '@/lib/logger';

const log = createLogger('error-boundary');

interface Props {
  children: ReactNode;
  /** Changing this value (e.g. the pathname) clears a previous error. */
  resetKey?: string;
  fallback?: (reset: () => void) => ReactNode;
}
interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  override state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  override componentDidCatch(error: Error, info: ErrorInfo): void {
    log.error('render error', { message: error.message, componentStack: info.componentStack ?? undefined });
  }

  override componentDidUpdate(prev: Props): void {
    if (this.state.hasError && prev.resetKey !== this.props.resetKey) this.setState({ hasError: false });
  }

  reset = (): void => this.setState({ hasError: false });

  override render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    if (this.props.fallback) return this.props.fallback(this.reset);
    return (
      <div role="alert" className="flex flex-col items-center gap-3 px-4 py-16 text-center">
        <AlertTriangle className="h-10 w-10 text-destructive" aria-hidden />
        <h2 className="text-xl font-semibold">This page hit a snag</h2>
        <p className="max-w-md text-sm text-muted-foreground">
          Something unexpected broke while rendering. Your data is safe — try again, or reload the page.
        </p>
        <div className="flex gap-2">
          <Button onClick={this.reset}>Try again</Button>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Reload
          </Button>
        </div>
      </div>
    );
  }
}
