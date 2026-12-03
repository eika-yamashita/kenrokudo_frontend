import { createContext, PropsWithChildren, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  AuthUser,
  fetchCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
  refreshCsrfToken,
} from '../api/authApi';
import { AUTH_UNAUTHORIZED_EVENT } from '../api/authEvents';

type AuthStatus = 'unknown' | 'loading' | 'authenticated' | 'anonymous';

type AuthContextValue = {
  user: AuthUser | null;
  status: AuthStatus;
  checkSession: () => Promise<AuthUser | null>;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>('unknown');
  const queryClient = useQueryClient();

  // ログイン状態を破棄し、管理データのキャッシュもメモリから消す
  const clearSession = useCallback(() => {
    setUser(null);
    setStatus('anonymous');
    queryClient.clear();
  }, [queryClient]);

  useEffect(() => {
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, clearSession);
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, clearSession);
  }, [clearSession]);

  const checkSession = useCallback(async () => {
    setStatus('loading');
    try {
      const currentUser = await fetchCurrentUser();
      if (currentUser) {
        await refreshCsrfToken();
      }
      setUser(currentUser);
      setStatus(currentUser ? 'authenticated' : 'anonymous');
      return currentUser;
    } catch (error) {
      setUser(null);
      setStatus('anonymous');
      throw error;
    }
  }, []);

  const login = useCallback(async (username: string, password: string) => {
    const currentUser = await loginRequest(username, password);
    setUser(currentUser);
    setStatus('authenticated');
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      // サーバー側のログアウトに失敗しても、画面側のログイン状態とキャッシュは必ず破棄する
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo(
    () => ({ user, status, checkSession, login, logout }),
    [user, status, checkSession, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
};
