import { api } from './client';
import type { LoginPayload, LoginResponse, RegisterPayload, User } from '../types';

/** POST /users -> 201 | 400 | 409 */
export async function register(payload: RegisterPayload): Promise<User> {
  const { data } = await api.post<User>('/users', payload);
  return data;
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/login', payload);
  return data;
}
