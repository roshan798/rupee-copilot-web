import type { CategoryType } from '@/api/types';

const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compact = new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 });

/** ₹1,23,456.00 — always exactly two decimals, en-IN grouping. */
export function formatINR(value: number | null | undefined): string {
  return inr.format(value ?? 0);
}

/** Chart axis labels: ₹1.2L etc. */
export function formatCompactINR(value: number): string {
  return `₹${compact.format(value)}`;
}

/** Income shows +, expense shows −. */
export function formatSignedINR(value: number, type: CategoryType): string {
  return `${type === 'INCOME' ? '+' : '−'}${inr.format(Math.abs(value))}`;
}

export function formatPercent(value: number | null | undefined, fractionDigits = 1): string {
  return `${(value ?? 0).toFixed(fractionDigits)}%`;
}

export function formatSignedPercent(value: number): string {
  return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
}
