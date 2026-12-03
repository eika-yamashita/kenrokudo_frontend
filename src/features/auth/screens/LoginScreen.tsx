import { FormEvent, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './LoginScreen.module.css';

type LoginLocationState = { returnTo?: string };

export const LoginScreen = () => {
  const { status, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (status === 'authenticated') {
    return <Navigate to="/admin" replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(username, password);
      const state = location.state as LoginLocationState | null;
      const returnTo = state?.returnTo?.startsWith('/admin') ? state.returnTo : '/admin';
      navigate(returnTo, { replace: true });
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'ログインできませんでした');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className={styles.page}>
      <form className={styles.card} onSubmit={handleSubmit}>
        <h1>管理画面ログイン</h1>
        <label>
          ユーザー名
          <input
            name="username"
            autoComplete="username"
            required
            maxLength={20}
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        </label>
        <label>
          パスワード
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error ? <p className={styles.error} role="alert">{error}</p> : null}
        <button type="submit" disabled={submitting}>
          {submitting ? 'ログイン中...' : 'ログイン'}
        </button>
      </form>
    </section>
  );
};
