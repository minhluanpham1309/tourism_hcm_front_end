import { AdminUser } from '@/types/template';

/* ============================================================================
 *  TAI KHOAN TAM — CHI DE PHAT TRIEN VA TRINH DIEN
 *
 *  Mat khau nam trong ma nguon frontend, nghia la BAT KY AI mo DevTools hoac
 *  doc bundle JavaScript deu thay duoc. Day KHONG phai co che bao mat.
 *
 *  TRUOC KHI TRIEN KHAI THAT:
 *     dat DEV_LOGIN_ENABLED = false  (hoac dat bien moi truong
 *     NEXT_PUBLIC_ENABLE_DEV_LOGIN=false), sau do cai dat POST /auth/login
 *     phia backend theo docs/api-admin-templates.md.
 *
 *  Tai khoan nay CHI duoc dung khi may chu that khong phan hoi hoac chua co
 *  duong dan /auth/login. Backend da chay dung thi no khong bao gio duoc goi.
 * ========================================================================== */

/** Dat false (hoac NEXT_PUBLIC_ENABLE_DEV_LOGIN=false) de tat hoan toan. */
export const DEV_LOGIN_ENABLED =
  process.env.NEXT_PUBLIC_ENABLE_DEV_LOGIN !== 'false';

export const DEV_ADMIN_USERNAME = 'admin';
export const DEV_ADMIN_PASSWORD = 'admin123';

export const DEV_ADMIN_USER: AdminUser = {
  name: 'Quản trị viên',
  username: DEV_ADMIN_USERNAME,
  role: 'Sở Du lịch TP. Hồ Chí Minh',
};

export function matchesDevAdmin(username: string, password: string): boolean {
  return (
    DEV_LOGIN_ENABLED &&
    username.trim() === DEV_ADMIN_USERNAME &&
    password === DEV_ADMIN_PASSWORD
  );
}
