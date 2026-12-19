import { useQueries, useQuery } from '@tanstack/react-query';
import { analyticsApi } from '@/api/endpoints/analytics';
import { expensesApi } from '@/api/endpoints/expenses';
import { qk } from '@/api/queryKeys';
import { addMonths, MONTH_SHORT, monthRange, type MonthYear } from '@/lib/dates';
import type { TrendPoint } from '@/components/charts/IncomeExpenseChart';

export function useDashboardSummary({ month, year }: MonthYear) {
  return useQuery({ queryKey: qk.analytics.summary(month, year), queryFn: () => analyticsApi.summary(month, year) });
}

/** Income by category for the month (the dashboard summary only breaks down spending). */
export function useIncomeByCategory(period: MonthYear) {
  const { startDate, endDate } = monthRange(period);
  return useQuery({
    queryKey: qk.expenses.byCategory('INCOME', startDate, endDate),
    queryFn: () => expensesApi.categorySummary({ type: 'INCOME', startDate, endDate }),
  });
}

/** Income vs. expenses for the N months ending at `period`, from one summary call per month. */
export function useTrend(period: MonthYear, count = 6) {
  const months = Array.from({ length: count }, (_, i) => addMonths(period, i - (count - 1)));
  const results = useQueries({
    queries: months.map((m) => ({
      queryKey: qk.analytics.summary(m.month, m.year),
      queryFn: () => analyticsApi.summary(m.month, m.year),
    })),
  });
  const points: TrendPoint[] = months.map((m, i) => ({
    label: `${MONTH_SHORT[m.month - 1]} ’${String(m.year).slice(2)}`,
    income: results[i]?.data?.totalIncome ?? 0,
    spent: results[i]?.data?.totalSpent ?? 0,
  }));
  const firstError = results.find((r) => r.isError)?.error;
  return {
    points,
    isLoading: results.some((r) => r.isPending),
    error: firstError,
    refetch: () => results.forEach((r) => void r.refetch()),
  };
}
