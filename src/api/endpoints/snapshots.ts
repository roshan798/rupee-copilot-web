import { requestData } from '../client';
import type { MonthlySnapshot } from '../types';

export const snapshotsApi = {
  list: () => requestData<MonthlySnapshot[]>({ url: '/api/v1/snapshots', method: 'GET' }),
  detail: (year: number, month: number) =>
    requestData<MonthlySnapshot>({ url: `/api/v1/snapshots/${year}/${month}`, method: 'GET' }),
};
