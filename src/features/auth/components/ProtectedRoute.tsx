import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export const ProtectedRoute = () => {
  const { status, checkSession } = useAuth();
  const location = useLocation();

  useEffect(() => {
    if (status === 'unknown') {
      // 失敗時は checkSession 内で anonymous になり、ログイン画面へ遷移するのでここでは握りつぶす
      checkSession().catch(() => undefined);
    }
  }, [status, checkSession]);

  if (status === 'unknown' || status === 'loading') {
    return <div role="status">ログイン状態を確認しています...</div>;
  }

  if (status === 'anonymous') {
    return <Navigate to="/admin/login" replace state={{ returnTo: location.pathname }} />;
  }

  return <Outlet />;
};
