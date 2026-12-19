import { requestData } from '../client';
import type { BudgetStatusResponse, SetBudgetRequest } from '../types';

export const budgetsApi = {
  setOrUpdate: (body: SetBudgetRequest) =>
    requestData<BudgetStatusResponse>({ url: '/api/v1/budgets', method: 'POST', data: body }),
  status: (month: number, year: number) =>
    requestData<BudgetStatusResponse[]>({ url: '/api/v1/budgets/status', method: 'GET', params: { month, year } }),
};
