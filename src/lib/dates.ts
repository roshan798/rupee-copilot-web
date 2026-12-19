// The API uses ISO LocalDate (yyyy-MM-dd). We never go through `new Date('yyyy-MM-dd')`
// (that parses as UTC and shifts the day in some timezones); we build local dates by parts.

export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export const MONTH_SHORT = MONTH_NAMES.map((m) => m.slice(0, 3));

const pad = (n: number): string => String(n).padStart(2, '0');

export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

const dateFmt = new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
const dateTimeFmt = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

export function formatDate(iso: string | null | undefined): string {
  return iso ? dateFmt.format(parseISODate(iso)) : '—';
}

export function formatDateTime(iso: string | null | undefined): string {
  return iso ? dateTimeFmt.format(new Date(iso)) : '—';
}

export interface MonthYear {
  month: number; // 1..12
  year: number;
}

export function currentMonthYear(): MonthYear {
  const now = new Date();
  return { month: now.getMonth() + 1, year: now.getFullYear() };
}

export function addMonths({ month, year }: MonthYear, delta: number): MonthYear {
  const index = year * 12 + (month - 1) + delta;
  return { month: (((index % 12) + 12) % 12) + 1, year: Math.floor(index / 12) };
}

export function monthRange({ month, year }: MonthYear): { startDate: string; endDate: string } {
  const last = new Date(year, month, 0).getDate();
  return { startDate: `${year}-${pad(month)}-01`, endDate: `${year}-${pad(month)}-${pad(last)}` };
}

export function monthLabel({ month, year }: MonthYear): string {
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

export function yearOptions(span = 5, ahead = 1): number[] {
  const y = new Date().getFullYear();
  return Array.from({ length: span + ahead + 1 }, (_, i) => y + ahead - i);
}
