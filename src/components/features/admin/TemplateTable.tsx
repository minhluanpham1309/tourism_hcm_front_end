'use client';

import React from 'react';
import { Copy, FileText, ListChecks, Pencil, Star, Trash2 } from 'lucide-react';
import { Badge, Button, EmptyState, Skeleton } from '@/components/ui';
import { ReportTemplate, formatDateTime } from '@/types/template';

export interface TemplateTableProps {
  templates: ReportTemplate[];
  isLoading: boolean;
  onEdit: (t: ReportTemplate) => void;
  onDuplicate: (t: ReportTemplate) => void;
  onDelete: (t: ReportTemplate) => void;
  onCreate: () => void;
}

const HEAD = 'px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-slate-400';

export const TemplateTable: React.FC<TemplateTableProps> = ({
  templates,
  isLoading,
  onEdit,
  onDuplicate,
  onDelete,
  onCreate,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-3 p-5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-4">
            <Skeleton className="h-11 flex-1 rounded-xl" />
            <Skeleton className="h-8 w-24 rounded-lg" />
          </div>
        ))}
      </div>
    );
  }

  if (templates.length === 0) {
    return (
      <EmptyState
        icon={<ListChecks className="h-6 w-6" />}
        title="Chưa có mẫu báo cáo nào"
        description="Tạo mẫu đầu tiên để các cơ sở du lịch có khung thống nhất khi nộp báo cáo."
        action={<Button onClick={onCreate}>Tạo mẫu đầu tiên</Button>}
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[52rem] border-collapse">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/70">
            <th className={HEAD}>Tên mẫu</th>
            <th className={`${HEAD} whitespace-nowrap`}>Trạng thái</th>
            <th className={HEAD}>Mục</th>
            <th className={HEAD}>Tệp khung</th>
            <th className={HEAD}>Cập nhật</th>
            <th className={`${HEAD} text-right`}>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {templates.map((t) => (
            <tr
              key={t.id}
              className={`border-b border-slate-100 transition-colors last:border-b-0 hover:bg-slate-50/60 ${
                t.isActive ? '' : 'opacity-60'
              }`}
            >
              <td className="max-w-sm px-4 py-4">
                <div className="flex items-start gap-2">
                  {t.isDefault && (
                    <Star
                      className="mt-1 h-4 w-4 shrink-0 fill-amber-400 text-amber-400"
                      aria-label="Mẫu mặc định"
                    />
                  )}
                  <div className="min-w-0">
                    <p className="font-bold tracking-tight text-slate-900">{t.name}</p>
                    {t.description && (
                      <p className="mt-0.5 line-clamp-2 text-sm text-slate-500">{t.description}</p>
                    )}
                  </div>
                </div>
              </td>

              <td className="px-4 py-4">
                <div className="flex flex-col items-start gap-1.5">
                  <Badge tone={t.isActive ? 'success' : 'neutral'} dot className="whitespace-nowrap">
                    {t.isActive ? 'Đang áp dụng' : 'Ngừng áp dụng'}
                  </Badge>
                  {t.isDefault && <Badge tone="warning">Mặc định</Badge>}
                </div>
              </td>

              <td className="px-4 py-4">
                <span className="text-sm text-slate-600">
                  {t.sections.length} mục
                  {t.sections.some((s) => s.required) && (
                    <span className="block text-xs text-slate-400">
                      {t.sections.filter((s) => s.required).length} bắt buộc
                    </span>
                  )}
                </span>
              </td>

              <td className="px-4 py-4">
                {t.docxFile ? (
                  <span
                    className="inline-flex max-w-[12rem] items-center gap-1.5 text-sm text-slate-600"
                    title={t.docxFile.filename}
                  >
                    <FileText className="h-3.5 w-3.5 shrink-0 text-sky-500" />
                    <span className="truncate">{t.docxFile.filename}</span>
                  </span>
                ) : (
                  <span className="text-sm text-slate-300">—</span>
                )}
              </td>

              <td className="whitespace-nowrap px-4 py-4">
                <span className="text-sm text-slate-500">{formatDateTime(t.updatedAt)}</span>
                {t.updatedBy && (
                  <span className="block text-xs text-slate-400">{t.updatedBy}</span>
                )}
              </td>

              <td className="px-4 py-4">
                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(t)}
                    title="Sửa mẫu"
                    aria-label={`Sửa mẫu ${t.name}`}
                    className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-primary-50 hover:text-primary-600"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicate(t)}
                    title="Nhân bản"
                    aria-label={`Nhân bản mẫu ${t.name}`}
                    className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(t)}
                    title="Xoá mẫu"
                    aria-label={`Xoá mẫu ${t.name}`}
                    className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
