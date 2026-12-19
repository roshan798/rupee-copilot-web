import { request, requestData } from '../client';
import type {
  CreateRecurringRequest,
  RecurringResponse,
  UpdateRecurringRequest,
} from '../types';

export const recurringApi = {
  list: () =>
    requestData<RecurringResponse[]>({
      url: '/api/v1/recurring',
      method: 'GET',
    }),
  create: (body: CreateRecurringRequest) =>
    requestData<RecurringResponse>({
      url: '/api/v1/recurring',
      method: 'POST',
      data: body,
    }),
  update: (id: number, body: UpdateRecurringRequest) =>
    requestData<RecurringResponse>({
      url: `/api/v1/recurring/${id}`,
      method: 'PUT',
      data: body,
    }),
  remove: (id: number) =>
    request<void>({
      url: `/api/v1/recurring/${id}`,
      method: 'DELETE',
    }),
};
