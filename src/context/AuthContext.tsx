import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import { login as loginRequest, register as registerRequest } from '../api/authApi';
import { saveSession, getToken, getStoredUser, clearSession } from '../utils/storage';
import type { LoginPayload, RegisterPayload, User } from '../types';

type Status = 'loading' | 'authenticated' | 'unauthenticated';

interface State {
  status: Status;
  user: User | null;
  token: string | null;
  error: string | null;
}

type Action =
  | { type: 'RESTORE'; user: User | null; token: string | null }
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; user: User; token: string }
  | { type: 'AUTH_ERROR'; error: string }
  | { type: 'SIGN_OUT' };

const initialState: State = {
  status: 'loading',
  user: null,
  token: null,
  error: null,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'RESTORE':
      return {
        ...state,
        status: action.token ? 'authenticated' : 'unauthenticated',
        user: action.user,
        token: action.token,
      };
    case 'AUTH_START':
      return { ...state, error: null };
    case 'AUTH_SUCCESS':
      return { ...state, status: 'authenticated', user: action.user, token: action.token, error: null };
    case 'AUTH_ERROR':
      return { ...state, error: action.error };
    case 'SIGN_OUT':
      return { ...state, status: 'unauthenticated', user: null, token: null };
    default:
      return state;
  }
}

interface AuthContextValue extends State {
  signIn: (payload: LoginPayload) => Promise<void>;
  signUp: (payload: RegisterPayload) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    (async () => {
      const [token, user] = await Promise.all([getToken(), getStoredUser()]);
      dispatch({ type: 'RESTORE', token, user });
    })();
  }, []);

  async function signIn(payload: LoginPayload): Promise<void> {
    dispatch({ type: 'AUTH_START' });
    try {
      const { jwt, user } = await loginRequest(payload);
      await saveSession(jwt, user);
      dispatch({ type: 'AUTH_SUCCESS', user, token: jwt });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Falha ao entrar.';
      dispatch({ type: 'AUTH_ERROR', error: message });
      throw err;
    }
  }

  async function signUp(payload: RegisterPayload): Promise<void> {
    dispatch({ type: 'AUTH_START' });
    try {
      await registerRequest(payload);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Falha ao cadastrar.';
      dispatch({ type: 'AUTH_ERROR', error: message });
      throw err;
    }
  }

  async function signOut(): Promise<void> {
    await clearSession();
    dispatch({ type: 'SIGN_OUT' });
  }

  const value = useMemo<AuthContextValue>(
    () => ({ ...state, signIn, signUp, signOut }),
    [state]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth deve ser usado dentro de um <AuthProvider>');
  }
  return ctx;
}
