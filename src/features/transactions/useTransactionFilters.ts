import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { ExpenseListParams } from '@/api/types';
import type { SortState } from '@/components/shared/DataTable';
import { currentMonthYear } from '@/lib/dates';

export const SORTABLE = ['transactionDate', 'amount', 'merchant'] as const;
const DEFAULT_SORT: SortState = { key: 'transactionDate', direction: 'desc' };

/** Ledger filters live in the URL so refresh / back / shared links keep their state. */
export function useTransactionFilters() {
  const [sp, setSp] = useSearchParams();

  const filters = useMemo(() => {
    const now = currentMonthYear();
    const num = (k: string): number | undefined => {
      const raw = sp.get(k);
      if (raw === null || raw === 'all') return undefined;
      const n = Number(raw);
      return Number.isFinite(n) ? n : undefined;
    };
    const month = sp.get('m') === 'all' ? undefined : (num('m') ?? now.month);
    const year = sp.get('y') === 'all' ? undefined : (num('y') ?? now.year);
    const sortKey = sp.get('sk');
    const sort: SortState =
      sortKey && (SORTABLE as readonly string[]).includes(sortKey)
        ? { key: sortKey, direction: sp.get('sd') === 'asc' ? 'asc' : 'desc' }
        : DEFAULT_SORT;
    return {
      month,
      year,
      categoryId: num('c'),
      page: Math.max(0, num('p') ?? 0),
      size: num('s') ?? 20,
      sort,
    };
  }, [sp]);

  const patch = useCallback(
    (changes: Record<string, string | undefined>, keepPage = false) => {
      setSp(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [k, v] of Object.entries(changes)) {
            if (v === undefined) next.delete(k);
            else next.set(k, v);
          }
          if (!keepPage) next.delete('p');
          return next;
        },
        { replace: true },
      );
    },
    [setSp],
  );

  const apiParams: ExpenseListParams = useMemo(
    () => ({
      month: filters.month,
      year: filters.year,
      categoryId: filters.categoryId,
      page: filters.page,
      size: filters.size,
      sort: `${filters.sort.key},${filters.sort.direction.toUpperCase()}`,
    }),
    [filters],
  );

  return {
    filters,
    apiParams,
    setPeriod: (month: number | undefined, year: number | undefined) => {
      const now = currentMonthYear();
      // The API filters by month+year together, so keep them consistent.
      const y = month !== undefined && year === undefined ? now.year : year;
      const m = year === undefined && month === undefined ? undefined : month;
      patch({ m: m === undefined ? 'all' : String(m), y: y === undefined ? 'all' : String(y) });
    },
    setCategory: (id: number | undefined) => patch({ c: id === undefined ? undefined : String(id) }),
    setPage: (page: number) => patch({ p: page === 0 ? undefined : String(page) }, true),
    setSize: (size: number) => patch({ s: String(size) }),
    setSort: (sort: SortState) => patch({ sk: sort.key, sd: sort.direction }),
    reset: () => setSp({}, { replace: true }),
  };
}
