export type LogLevel = 'debug' | 'info' | 'warn' | 'error' | 'silent';

const raw = import.meta.env;

export const env = {
  appName: 'RupeeCopilot',
  apiBaseUrl: (raw.VITE_API_BASE_URL ?? '').replace(/\/$/, ''),
  isDev: raw.DEV,
  isProd: raw.PROD,
  logLevel: (raw.VITE_LOG_LEVEL || (raw.DEV ? 'debug' : 'warn')) as LogLevel,
} as const;
