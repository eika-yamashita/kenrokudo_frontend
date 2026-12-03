import { API_BASE } from '../../../api/apiBase';
import { clearCsrfToken, getCsrfHeader, setCsrfToken } from './csrfToken';

export type AuthUser = {
  username: string;
  displayName: string;
  role: string;
};

type CsrfResponse = {
  headerName: string;
  token: string;
};

const authUrl = (path: string) => `${API_BASE}${path}`;

const errorMessage = async (response: Response, fallback: string) => {
  try {
    const body = await response.json();
    return typeof body?.message === 'string' ? body.message : fallback;
  } catch {
    return fallback;
  }
};

export const refreshCsrfToken = async () => {
  const response = await fetch(authUrl('/auth/csrf'), { credentials: 'same-origin' });
  if (!response.ok) {
    throw new Error('セキュリティ情報を取得できませんでした');
  }
  const csrf = (await response.json()) as CsrfResponse;
  setCsrfToken(csrf.headerName, csrf.token);
};

export const fetchCurrentUser = async (): Promise<AuthUser | null> => {
  const response = await fetch(authUrl('/auth/me'), { credentials: 'same-origin' });
  if (response.status === 401) return null;
  if (!response.ok) throw new Error('ログイン状態を確認できませんでした');
  return response.json();
};

export const login = async (username: string, password: string): Promise<AuthUser> => {
  await refreshCsrfToken();
  const body = new URLSearchParams({ username, password });
  const response = await fetch(authUrl('/auth/login'), {
    method: 'POST',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      ...getCsrfHeader(),
    },
    body,
  });
  if (!response.ok) {
    throw new Error(await errorMessage(response, 'ログインできませんでした'));
  }
  await refreshCsrfToken();
  const user = await fetchCurrentUser();
  if (!user) throw new Error('ログイン状態を確認できませんでした');
  return user;
};

export const logout = async () => {
  await refreshCsrfToken();
  const response = await fetch(authUrl('/auth/logout'), {
    method: 'POST',
    credentials: 'same-origin',
    headers: getCsrfHeader(),
  });
  clearCsrfToken();
  if (!response.ok) {
    throw new Error(await errorMessage(response, 'ログアウトできませんでした'));
  }
};
