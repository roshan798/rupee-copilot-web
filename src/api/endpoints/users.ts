import { ApiError } from '../errors';
import { request, requestData } from '../client';
import type {
  AccountStatus,
  ChangePasswordRequest,
  Page,
  PageParams,
  UpdateUserProfileRequest,
  UserResponse,
} from '../types';

export const usersApi = {
  getMe: () => requestData<UserResponse>({ url: '/api/v1/users/me', method: 'GET' }),

  /** Session bootstrap: resolves to null (not an error) when nobody is signed in. */
  getMeOrNull: async (): Promise<UserResponse | null> => {
    try {
      return await requestData<UserResponse>({ url: '/api/v1/users/me', method: 'GET', silentAuth: true });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return null;
      throw error;
    }
  },

  updateMe: (body: UpdateUserProfileRequest) =>
    requestData<UserResponse>({ url: '/api/v1/users/me', method: 'PATCH', data: body }),
  changePassword: (body: ChangePasswordRequest) =>
    request<void>({ url: '/api/v1/users/me/password', method: 'PATCH', data: body }),
  deactivateMe: () => request<void>({ url: '/api/v1/users/me', method: 'DELETE' }),

  // Admin
  list: (params: PageParams) =>
    requestData<Page<UserResponse>>({ url: '/api/v1/users', method: 'GET', params }),
  getById: (userId: number) => requestData<UserResponse>({ url: `/api/v1/users/${userId}`, method: 'GET' }),
  updateStatus: (userId: number, status: AccountStatus) =>
    requestData<UserResponse>({ url: `/api/v1/users/${userId}/status`, method: 'PATCH', params: { status } }),
  hardDelete: (userId: number) => request<void>({ url: `/api/v1/users/${userId}`, method: 'DELETE' }),
};
