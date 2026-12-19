import { requestData } from '../client';
import type { DashboardSummaryResponse } from '../types';

export const analyticsApi = {
  summary: (month: number, year: number) =>
    requestData<DashboardSummaryResponse>({ url: '/api/v1/analytics/summary', method: 'GET', params: { month, year } }),
};
