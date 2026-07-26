import { AdminUser } from '@/types/template';

const TOKEN_KEY = 'tourism_admin_token';
const USER_KEY = 'tourism_admin_user';
const DEMO_KEY = 'tourism_admin_demo';

/**
 * Kho phien dang nhap cua trang quan tri.
 *
 * Dung sessionStorage chu khong phai localStorage: dong tab la mat phien,
 * hop voi mot man hinh quan tri dung chung may.
 *
 * Doc/ghi deu bao ve bang `typeof window` de an toan khi render phia may chu.
 */
class AuthStore {
  private token: string | null = null;
  private user: AdminUser | null = null;
  private demo = false;
  private listeners = new Set<() => void>();

  /** Goi mot lan phia client de khoi phuc phien sau khi tai lai trang. */
  restore() {
    if (typeof window === 'undefined') return;
    try {
      this.token = sessionStorage.getItem(TOKEN_KEY);
      const raw = sessionStorage.getItem(USER_KEY);
      this.user = raw ? (JSON.parse(raw) as AdminUser) : null;
      this.demo = sessionStorage.getItem(DEMO_KEY) === '1';
    } catch {
      /* sessionStorage co the bi chan — coi nhu chua dang nhap */
    }
    this.emit();
  }

  getToken() {
    return this.token;
  }

  getUser() {
    return this.user;
  }

  isDemo() {
    return this.demo;
  }

  isAuthenticated() {
    return !!this.user;
  }

  signIn(token: string, user: AdminUser, demo = false) {
    this.token = token;
    this.user = user;
    this.demo = demo;
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.setItem(TOKEN_KEY, token);
        sessionStorage.setItem(USER_KEY, JSON.stringify(user));
        sessionStorage.setItem(DEMO_KEY, demo ? '1' : '0');
      } catch {
        /* khong luu duoc thi phien chi ton tai trong bo nho */
      }
    }
    this.emit();
  }

  signOut() {
    this.token = null;
    this.user = null;
    this.demo = false;
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);
        sessionStorage.removeItem(DEMO_KEY);
      } catch {
        /* bo qua */
      }
    }
    this.emit();
  }

  subscribe(fn: () => void) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  private emit() {
    this.listeners.forEach((fn) => fn());
  }
}

export const authStore = new AuthStore();
