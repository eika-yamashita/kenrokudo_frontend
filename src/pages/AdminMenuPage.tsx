import { useNavigate } from 'react-router-dom';
import { AdminPageLayout, PageHeader, adminStyles } from '../shared/ui/admin';
import { useAuth } from '../features/auth/context/AuthContext';

export const AdminMenuPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
    } catch {
      // 通信エラー等でサーバー側のログアウトに失敗しても、画面側の状態は logout 内で破棄済み
    } finally {
      navigate('/admin/login', { replace: true });
    }
  };

  return (
    <AdminPageLayout>
      <PageHeader
        title=""
        description={user ? `${user.displayName} でログイン中` : ''}
        actions={
          <button className={adminStyles.buttonGhost} onClick={() => void handleLogout()}>
            ログアウト
          </button>
        }
      />
      <div className={adminStyles.menuCardGrid}>
        <button className={adminStyles.menuCardButton} onClick={() => navigate('/admin/individuals')}>
          個体管理
        </button>
        <button className={adminStyles.menuCardButton} onClick={() => navigate('/admin/pairings')}>
          ペアリング管理
        </button>
        <button className={adminStyles.menuCardButton} onClick={() => navigate('/admin/events')}>
          出店イベント管理
        </button>
        <button className={adminStyles.menuCardButton} onClick={() => navigate('/admin/masters')}>
          マスタ管理
        </button>
      </div>
    </AdminPageLayout>
  );
};
