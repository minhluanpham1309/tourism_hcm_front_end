'use client';

import React from 'react';
import { LogOut, Plus, RefreshCw, Search, ShieldCheck, WifiOff } from 'lucide-react';
import { Layout } from '@/components/layout';
import { Alert, Badge, Button, Card } from '@/components/ui';
import {
  AdminLogin,
  DeleteTemplateDialog,
  TemplateFormDrawer,
  TemplateTable,
} from '@/components/features/admin';
import { useAdminAuth } from '@/hooks/useAdminAuth';
import { useTemplates } from '@/hooks/useTemplates';
import { ReportTemplate, ReportTemplateInput } from '@/types/template';

export default function AdminPage() {
  const auth = useAdminAuth();
  const {
    templates,
    isLoading,
    isSaving,
    error,
    isOffline,
    reload,
    create,
    update,
    remove,
    duplicate,
    clearError,
  } = useTemplates(auth.isAuthenticated, auth.isDemo);

  const [query, setQuery] = React.useState('');
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ReportTemplate | null>(null);
  const [pendingDelete, setPendingDelete] = React.useState<ReportTemplate | null>(null);

  /* ---------------- Cac man chan truoc ---------------- */

  if (auth.isRestoring) {
    return (
      <Layout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-primary-500" />
        </div>
      </Layout>
    );
  }

  if (!auth.isAuthenticated) {
    return (
      <Layout>
        <AdminLogin
          onSubmit={auth.signIn}
          onDemo={auth.signInDemo}
          isSubmitting={auth.isSubmitting}
          error={auth.error}
          backendMissing={auth.backendMissing}
        />
      </Layout>
    );
  }

  /* ---------------- Man chinh ---------------- */

  const openCreate = () => {
    setEditing(null);
    setDrawerOpen(true);
  };

  const openEdit = (t: ReportTemplate) => {
    setEditing(t);
    setDrawerOpen(true);
  };

  const handleSave = async (input: ReportTemplateInput) => {
    const saved = editing ? await update(editing.id, input) : await create(input);
    if (saved) {
      setDrawerOpen(false);
      setEditing(null);
    }
  };

  const handleDelete = async () => {
    if (!pendingDelete) return;
    const ok = await remove(pendingDelete.id);
    if (ok) setPendingDelete(null);
  };

  const q = query.trim().toLowerCase();
  const visible = q
    ? templates.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.sections.some((s) => s.title.toLowerCase().includes(q))
      )
    : templates;

  const activeCount = templates.filter((t) => t.isActive).length;

  return (
    <Layout>
      {/* ============ HERO ============ */}
      <section className="hero-surface hero-grid relative overflow-hidden border-b border-slate-200/70">
        <div className="relative z-10 mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <span className="brand-gradient flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-[var(--shadow-brand)]">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                Quản trị mẫu báo cáo
              </h1>
              <p className="mt-1.5 max-w-2xl text-slate-600">
                Quản lý các mẫu báo cáo Sở ban hành cho cơ sở du lịch: thông tin điền sẵn, các mục
                bắt buộc và tệp Word làm khung định dạng.
              </p>
            </div>

            <div className="flex items-center gap-3 sm:flex-col sm:items-end">
              <div className="text-right">
                <p className="text-sm font-semibold text-slate-900">{auth.user?.name}</p>
                <p className="text-xs text-slate-500">{auth.user?.role}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={auth.signOut}
                leftIcon={<LogOut className="h-3.5 w-3.5" />}
              >
                Đăng xuất
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* ============ NOI DUNG ============ */}
      <section className="mx-auto max-w-6xl space-y-5 px-4 py-8 sm:px-6 lg:px-8">
        {isOffline && (
          <Alert type="warning" title="Đang chạy với dữ liệu mẫu">
            <span className="inline-flex items-center gap-1.5">
              <WifiOff className="h-3.5 w-3.5" />
              Chưa gọi được <code className="font-mono text-xs">/admin/templates</code>. Bạn thao
              tác được đầy đủ để xem thử, nhưng thay đổi chỉ nằm trong bộ nhớ và mất khi tải lại
              trang.
            </span>
          </Alert>
        )}

        {error && (
          <Alert
            type="error"
            title="Có lỗi xảy ra"
            action={
              <Button size="sm" variant="outline" onClick={clearError}>
                Bỏ qua
              </Button>
            }
          >
            {error}
          </Alert>
        )}

        {/* Thanh cong cu */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[15rem] flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <label htmlFor="tim-mau" className="sr-only">
              Tìm mẫu báo cáo
            </label>
            <input
              id="tim-mau"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm theo tên mẫu, mô tả hoặc tên mục…"
              className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/12"
            />
          </div>

          <Badge tone="neutral">
            {templates.length} mẫu · {activeCount} đang áp dụng
          </Badge>

          <Button
            variant="ghost"
            onClick={reload}
            isLoading={isLoading}
            leftIcon={<RefreshCw className="h-4 w-4" />}
          >
            Tải lại
          </Button>
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
            Tạo mẫu mới
          </Button>
        </div>

        {/* Bang danh sach */}
        <Card elevation="raised" className="overflow-hidden">
          {q && visible.length === 0 && !isLoading ? (
            <p className="px-6 py-14 text-center text-slate-500">
              Không có mẫu nào khớp với “{query}”.
            </p>
          ) : (
            <TemplateTable
              templates={visible}
              isLoading={isLoading}
              onEdit={openEdit}
              onDuplicate={duplicate}
              onDelete={setPendingDelete}
              onCreate={openCreate}
            />
          )}
        </Card>
      </section>

      <TemplateFormDrawer
        open={drawerOpen}
        editing={editing}
        isSaving={isSaving}
        onSave={handleSave}
        onClose={() => {
          setDrawerOpen(false);
          setEditing(null);
        }}
      />

      <DeleteTemplateDialog
        template={pendingDelete}
        isDeleting={isSaving}
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </Layout>
  );
}
