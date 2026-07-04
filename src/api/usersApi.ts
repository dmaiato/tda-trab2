import { api } from './client';
import type { UsersListResponse } from '../types';

export async function getUsers(page = 1, limit = 10): Promise<UsersListResponse> {
  const { data } = await api.get<UsersListResponse>('/users', {
    params: { page, limit },
  });
  return data;
}
