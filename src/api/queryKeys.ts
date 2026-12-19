import type { CategoryType, ExpenseListParams, PageParams } from './types';

export const qk = {
  me: ['me'] as const,
  categories: (type?: CategoryType) => ['categories', type ?? 'ALL'] as const,
  recurring: {
    all: ['recurring'] as const,
    list: ['recurring', 'list'] as const,
  },
  expenses: {
    all: ['expenses'] as const,
    list: (params: ExpenseListParams) => ['expenses', 'list', params] as const,
    detail: (id: number) => ['expenses', 'detail', id] as const,
    total: (type: CategoryType, startDate: string, endDate: string) =>
      ['expenses', 'total', type, startDate, endDate] as const,
    byCategory: (type: CategoryType, startDate: string, endDate: string) =>
      ['expenses', 'by-category', type, startDate, endDate] as const,
  },
  budgets: {
    all: ['budgets'] as const,
    status: (month: number, year: number) => ['budgets', 'status', month, year] as const,
  },
  analytics: {
    all: ['analytics'] as const,
    summary: (month: number, year: number) => ['analytics', 'summary', month, year] as const,
  },
  users: {
    all: ['users'] as const,
    list: (params: PageParams) => ['users', 'list', params] as const,
    detail: (id: number) => ['users', 'detail', id] as const,
  },
};
