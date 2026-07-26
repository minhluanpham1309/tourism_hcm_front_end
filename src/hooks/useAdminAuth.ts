import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { AdminApiService, EndpointMissingError, NetworkUnreachableError } from '@/lib/api';
import { authStore } from '@/lib/auth';
import {
  DEV_ADMIN_USER,
  DEV_LOGIN_ENABLED,
  matchesDevAdmin,
} from '@/lib/devCredentials';
import { AdminUser } from '@/types/template';

const DEMO_USER: AdminUser = {
  name: 'Quản trị viên (demo)',
  username: 'demo',
  role: 'Sở Du lịch TP. Hồ Chí Minh',
};

/**
 * Phien dang nhap cua trang quan tri.
 *
 * `backendMissing` bat len khi may chu khong phan hoi — luc do man dang nhap
 * moi de nghi vao che do demo, thay vi im lang cho nguoi dung doan.
 */
export function useAdminAuth() {
  // Doc tu store dung cach de khong lech giua may chu va trinh duyet
  const user = useSyncExternalStore(
    (cb) => authStore.subscribe(cb),
    () => authStore.getUser(),
    () => null
  );
  const isDemo = useSyncExternalStore(
    (cb) => authStore.subscribe(cb),
    () => authStore.isDemo(),
    () => false
  );

  const [isRestoring, setIsRestoring] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backendMissing, setBackendMissing] = useState(false);

  useEffect(() => {
    authStore.restore();
    setIsRestoring(false);
  }, []);

  const signIn = useCallback(async (username: string, password: string) => {
    setIsSubmitting(true);
    setError(null);
    setBackendMissing(false);
    try {
      const res = await AdminApiService.login(username, password);
      authStore.signIn(res.token, res.user, false);
      return true;
    } catch (err) {
      // Khong noi duoc may chu, hoac may chu chay nhung chua co /auth/login:
      // ca hai deu nghia la "chua co backend".
      const noBackend =
        err instanceof NetworkUnreachableError || err instanceof EndpointMissingError;

      // Chi luc do moi xet den tai khoan tam trong ma nguon.
      // Backend that dang chay thi nhanh nay khong bao gio chay.
      if (noBackend && matchesDevAdmin(username, password)) {
        authStore.signIn('dev-token', DEV_ADMIN_USER, true);
        return true;
      }

      if (noBackend) {
        setBackendMissing(true);
        setError(
          DEV_LOGIN_ENABLED
            ? 'Chưa có máy chủ xác thực, và tài khoản tạm không khớp.'
            : 'Chưa kết nối được máy chủ xác thực.'
        );
      } else {
        setError(err instanceof Error ? err.message : 'Đăng nhập không thành công');
      }
      return false;
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  /** Vao thang giao dien voi du lieu mau — khong dung cho moi truong that. */
  const signInDemo = useCallback(() => {
    authStore.signIn('demo-token', DEMO_USER, true);
    setError(null);
  }, []);

  const signOut = useCallback(() => {
    authStore.signOut();
    setError(null);
    setBackendMissing(false);
  }, []);

  return {
    user,
    isDemo,
    isAuthenticated: !!user,
    isRestoring,
    isSubmitting,
    error,
    backendMissing,
    signIn,
    signInDemo,
    signOut,
  };
}
