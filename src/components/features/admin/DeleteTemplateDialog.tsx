'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui';
import { ReportTemplate } from '@/types/template';

export interface DeleteTemplateDialogProps {
  template: ReportTemplate | null;
  isDeleting: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const DeleteTemplateDialog: React.FC<DeleteTemplateDialogProps> = ({
  template,
  isDeleting,
  onConfirm,
  onCancel,
}) => {
  React.useEffect(() => {
    if (!template) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [template, onCancel]);

  if (!template) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Đóng"
        onClick={onCancel}
        className="animate-fade-in absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="del-title"
        className="animate-fade-up relative w-full max-w-md rounded-2xl bg-white p-6 shadow-[var(--shadow-lg)]"
      >
        <div className="flex gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
            <AlertTriangle className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h2 id="del-title" className="text-lg font-bold tracking-tight text-slate-900">
              Xoá mẫu này?
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Mẫu <b className="font-semibold text-slate-900">{template.name}</b> sẽ bị xoá vĩnh
              viễn. Các báo cáo đã xuất trước đó không bị ảnh hưởng.
            </p>
            {template.isDefault && (
              <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
                Đây đang là mẫu mặc định. Sau khi xoá, hãy chọn một mẫu khác làm mặc định.
              </p>
            )}
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={onCancel}>
            Huỷ
          </Button>
          <Button variant="danger" onClick={onConfirm} isLoading={isDeleting}>
            Xoá mẫu
          </Button>
        </div>
      </div>
    </div>
  );
};
