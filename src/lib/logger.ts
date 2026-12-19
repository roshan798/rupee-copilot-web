/* eslint-disable no-console */
import { env, type LogLevel } from './env';

type EmitLevel = Exclude<LogLevel, 'silent'>;

const ORDER: Record<LogLevel, number> = { debug: 10, info: 20, warn: 30, error: 40, silent: 99 };

// Any key matching this is replaced before it can reach the console.
const SENSITIVE_KEY = /pass(word)?|token|secret|authorization|cookie|csrf|xsrf|jwt|otp|credential/i;

export function redact(value: unknown, depth = 0): unknown {
  if (value === null || typeof value !== 'object') return value;
  if (depth > 4) return '[truncated]';
  if (value instanceof Error) return { name: value.name, message: value.message };
  if (Array.isArray(value)) return value.slice(0, 20).map((v) => redact(v, depth + 1));
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).map(([k, v]) => [
      k,
      SENSITIVE_KEY.test(k) ? '[REDACTED]' : redact(v, depth + 1),
    ]),
  );
}

function emit(level: EmitLevel, scope: string, message: string, context?: Record<string, unknown>): void {
  if (ORDER[level] < ORDER[env.logLevel]) return;
  const entry = {
    ts: new Date().toISOString(),
    level,
    scope,
    message,
    ...(context ? { context: redact(context) } : {}),
  };
  const fn = console[level];
  if (env.isDev) fn(`[${scope}] ${message}`, entry); // inspectable object in devtools
  else fn(JSON.stringify(entry)); // single-line JSON for log shippers
}

export interface Logger {
  debug: (message: string, context?: Record<string, unknown>) => void;
  info: (message: string, context?: Record<string, unknown>) => void;
  warn: (message: string, context?: Record<string, unknown>) => void;
  error: (message: string, context?: Record<string, unknown>) => void;
}

export function createLogger(scope: string): Logger {
  return {
    debug: (m, c) => emit('debug', scope, m, c),
    info: (m, c) => emit('info', scope, m, c),
    warn: (m, c) => emit('warn', scope, m, c),
    error: (m, c) => emit('error', scope, m, c),
  };
}

export const logger = createLogger('app');
