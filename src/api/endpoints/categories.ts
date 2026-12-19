import { request, requestData } from '../client';
import type {
  CategoryResponse,
  CategoryType,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from '../types';

export const categoriesApi = {
  list: (type?: CategoryType) =>
    requestData<CategoryResponse[]>({ url: '/api/v1/categories', method: 'GET', params: type ? { type } : undefined }),
  create: (body: CreateCategoryRequest) =>
    requestData<CategoryResponse>({ url: '/api/v1/categories', method: 'POST', data: body }),
  update: (id: number, body: UpdateCategoryRequest) =>
    requestData<CategoryResponse>({ url: `/api/v1/categories/${id}`, method: 'PATCH', data: body }),
  remove: (id: number) => request<void>({ url: `/api/v1/categories/${id}`, method: 'DELETE' }),
};
