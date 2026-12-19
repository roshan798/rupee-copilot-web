import { request, requestData } from '../client';
import type { LoginRequest, SignupRequest, UserResponse } from '../types';

export const authApi = {
  signup: (body: SignupRequest) =>
    requestData<UserResponse>({ url: '/api/v1/auth/signup', method: 'POST', data: body, skipAuthRefresh: true }),
  login: (body: LoginRequest) =>
    requestData<UserResponse>({ url: '/api/v1/auth/login', method: 'POST', data: body, skipAuthRefresh: true }),
  logout: () => request<void>({ url: '/api/v1/auth/logout', method: 'POST', skipAuthRefresh: true }),
};
