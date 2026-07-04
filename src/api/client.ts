import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { getToken } from '../utils/storage';

export const BASE_URL = 'https://simple-api-ngvw.onrender.com';

export function buildApiUrl(path?: string | null): string | undefined {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  return `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 20000,
});

api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  const token = await getToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

interface ApiErrorBody {
  message?: string;
  error?: string;
  errors?: Array<{ message?: string } | string>;
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    const data = error.response?.data;
    let message: string | undefined;

    if (typeof data?.message === 'string') {
      message = data.message;
    } else if (typeof data?.error === 'string') {
      message = data.error;
    } else if (Array.isArray(data?.errors)) {
      message = data.errors
        .map((e) => (typeof e === 'string' ? e : e.message))
        .filter(Boolean)
        .join(', ');
    }

    if (!message) {
      if (error.response?.status === 401) message = 'Sessão expirada ou inválida. Faça login novamente.';
      else if (error.response?.status === 404) message = 'Recurso não encontrado.';
      else if (error.response?.status === 409) message = 'Já existe um cadastro com esse e-mail.';
      else if (error.response?.status === 400) message = 'Dados inválidos. Verifique o formulário.';
      else message = error.message || 'Erro inesperado. Tente novamente.';
    }

    return Promise.reject(new Error(message));
  }
);
