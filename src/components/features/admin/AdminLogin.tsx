'use client';

import React from 'react';
import { Eye, EyeOff, KeyRound, LogIn, PlayCircle, ShieldCheck } from 'lucide-react';
import { Alert, Button, Card, CardContent, Input } from '@/components/ui';
import {
  DEV_ADMIN_PASSWORD,
  DEV_ADMIN_USERNAME,
  DEV_LOGIN_ENABLED,
} from '@/lib/devCredentials';

export interface AdminLoginProps {
  onSubmit: (username: string, password: string) => Promise<boolean>;
  onDemo: () => void;
  isSubmitting: boolean;
  error: string | null;
  /** Bat khi may chu khong phan hoi — luc do moi de nghi che do demo. */
  backendMissing: boolean;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({
  onSubmit,
  onDemo,
  isSubmitting,
  error,
  backendMissing,
}) => {
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [showPassword, setShowPassword] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    await onSubmit(username.trim(), password);
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 py-16 sm:py-24">
      <div className="mb-8 text-center">
        <span className="brand-gradient mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-[var(--shadow-brand)]">
          <ShieldCheck className="h-7 w-7" />
        </span>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
          Quản trị mẫu báo cáo
        </h1>
        <p className="mt-2 text-slate-600">
          Khu vực dành cho cán bộ Sở. Đăng nhập để quản lý các mẫu báo cáo áp dụng cho cơ sở du lịch.
        </p>
      </div>

      <Card elevation="raised">
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Tên đăng nhập"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              placeholder="vd: canbo.sodulich"
              required
            />

            <div className="relative">
              <Input
                label="Mật khẩu"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••••"
                className="pr-11"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                className="absolute right-2 top-[2.05rem] rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {error && (
              <Alert type={backendMissing ? 'warning' : 'error'} title={error}>
                {backendMissing
                  ? 'Máy chủ xác thực chưa chạy hoặc chưa cài đặt điểm cuối /auth/login. Bạn vẫn có thể xem thử giao diện bằng chế độ demo.'
                  : 'Kiểm tra lại tên đăng nhập và mật khẩu.'}
              </Alert>
            )}

            <Button
              type="submit"
              fullWidth
              size="lg"
              isLoading={isSubmitting}
              disabled={!username.trim() || !password}
              leftIcon={<LogIn className="h-4 w-4" />}
            >
              Đăng nhập
            </Button>
          </form>

          {DEV_LOGIN_ENABLED && (
            <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="inline-flex items-center gap-2 text-sm font-bold text-amber-900">
                <KeyRound className="h-4 w-4" /> Tài khoản tạm (chưa có backend)
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-sm text-amber-900">
                <span>
                  Tên đăng nhập: <b>{DEV_ADMIN_USERNAME}</b>
                </span>
                <span>
                  Mật khẩu: <b>{DEV_ADMIN_PASSWORD}</b>
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUsername(DEV_ADMIN_USERNAME);
                  setPassword(DEV_ADMIN_PASSWORD);
                }}
                className="mt-2.5 text-sm font-semibold text-amber-800 underline underline-offset-2 hover:text-amber-900"
              >
                Điền nhanh vào ô trên
              </button>
              <p className="mt-2.5 text-xs text-amber-700">
                Chỉ dùng khi phát triển. Mật khẩu nằm trong mã nguồn nên ai xem cũng thấy — hãy đặt
                <code className="mx-1 font-mono">DEV_LOGIN_ENABLED = false</code>
                trong <code className="font-mono">src/lib/devCredentials.ts</code> trước khi triển
                khai thật.
              </p>
            </div>
          )}

          {backendMissing && (
            <div className="mt-5 border-t border-slate-100 pt-5">
              <Button
                variant="outline"
                fullWidth
                onClick={onDemo}
                leftIcon={<PlayCircle className="h-4 w-4" />}
              >
                Xem thử với dữ liệu mẫu
              </Button>
              <p className="mt-2 text-center text-xs text-slate-400">
                Thao tác trong chế độ demo không được lưu, mất khi tải lại trang.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
