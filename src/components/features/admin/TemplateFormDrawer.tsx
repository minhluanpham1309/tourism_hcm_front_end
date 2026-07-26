'use client';

import React from 'react';
import { FileText, GripVertical, Plus, Trash2, Upload, X } from 'lucide-react';
import { Alert, Badge, Button, Input, Textarea } from '@/components/ui';
import { formatBytes } from '@/types/report';
import {
  ReportTemplate,
  ReportTemplateInput,
  TemplateSection,
  emptyTemplate,
} from '@/types/template';

let sectionSeq = 0;
const nextSectionId = () => `sec_${Date.now()}_${++sectionSeq}`;

const ACCEPT_DOCX = '.docx,.dotx';

export interface TemplateFormDrawerProps {
  open: boolean;
  /** null = tao moi, co gia tri = sua mau do. */
  editing: ReportTemplate | null;
  isSaving: boolean;
  onSave: (input: ReportTemplateInput) => void;
  onClose: () => void;
}

export const TemplateFormDrawer: React.FC<TemplateFormDrawerProps> = ({
  open,
  editing,
  isSaving,
  onSave,
  onClose,
}) => {
  const [form, setForm] = React.useState<ReportTemplateInput>(emptyTemplate());
  const [touched, setTouched] = React.useState(false);
  const fileRef = React.useRef<HTMLInputElement>(null);

  // Nap lai form moi lan mo drawer
  React.useEffect(() => {
    if (!open) return;
    setTouched(false);
    setForm(
      editing
        ? {
            name: editing.name,
            description: editing.description,
            defaults: { ...editing.defaults },
            sections: editing.sections.map((s) => ({ ...s })),
            docxFile: editing.docxFile ? { ...editing.docxFile } : null,
            isDefault: editing.isDefault,
            isActive: editing.isActive,
          }
        : emptyTemplate()
    );
  }, [open, editing]);

  // Dong bang phim Esc
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const setDefaults = (patch: Partial<ReportTemplateInput['defaults']>) =>
    setForm((f) => ({ ...f, defaults: { ...f.defaults, ...patch } }));

  const addSection = () =>
    setForm((f) => ({
      ...f,
      sections: [...f.sections, { id: nextSectionId(), title: '', required: false }],
    }));

  const patchSection = (id: string, patch: Partial<TemplateSection>) =>
    setForm((f) => ({
      ...f,
      sections: f.sections.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    }));

  const removeSection = (id: string) =>
    setForm((f) => ({ ...f, sections: f.sections.filter((s) => s.id !== id) }));

  const moveSection = (index: number, delta: number) =>
    setForm((f) => {
      const next = [...f.sections];
      const target = index + delta;
      if (target < 0 || target >= next.length) return f;
      [next[index], next[target]] = [next[target], next[index]];
      return { ...f, sections: next };
    });

  const nameError = touched && !form.name.trim() ? 'Hãy đặt tên cho mẫu' : undefined;
  const emptySectionTitles = form.sections.filter((s) => !s.title.trim()).length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!form.name.trim()) return;
    onSave({
      ...form,
      name: form.name.trim(),
      sections: form.sections
        .filter((s) => s.title.trim())
        .map((s) => ({ ...s, title: s.title.trim(), hint: s.hint?.trim() || undefined })),
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      {/* Lop phu */}
      <button
        type="button"
        aria-label="Đóng"
        onClick={onClose}
        className="animate-fade-in absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
      />

      {/* Ngan keo */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={editing ? 'Sửa mẫu báo cáo' : 'Tạo mẫu báo cáo'}
        className="relative flex h-full w-full max-w-2xl flex-col bg-background shadow-[var(--shadow-lg)]"
        style={{ animation: 'slide-in-right 0.28s cubic-bezier(0.16, 1, 0.3, 1) both' }}
      >
        <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-6 py-4">
          <div className="min-w-0 flex-1">
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              {editing ? 'Sửa mẫu báo cáo' : 'Tạo mẫu báo cáo'}
            </h2>
            <p className="truncate text-sm text-slate-500">
              {editing ? editing.name : 'Điền thông tin áp dụng chung cho các cơ sở'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <form id="template-form" onSubmit={handleSubmit} className="flex-1 space-y-7 overflow-y-auto px-6 py-6">
          {/* --- Thong tin chung --- */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Thông tin chung
            </h3>
            <Input
              label="Tên mẫu"
              value={form.name}
              error={nameError}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="vd: Báo cáo quý — cơ sở lưu trú"
            />
            <Textarea
              label="Mô tả"
              rows={2}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              placeholder="Mẫu này dùng cho nhóm cơ sở nào, áp dụng từ khi nào…"
            />
            <div className="flex flex-wrap gap-4">
              <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5">
                <input
                  type="checkbox"
                  checked={form.isDefault}
                  onChange={(e) => setForm((f) => ({ ...f, isDefault: e.target.checked }))}
                  className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm font-semibold text-slate-700">Đặt làm mẫu mặc định</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                  className="h-4 w-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm font-semibold text-slate-700">Đang áp dụng</span>
              </label>
            </div>
            {form.isDefault && (
              <Alert type="info">
                Đặt mẫu này làm mặc định sẽ tự động bỏ đánh dấu ở mẫu mặc định hiện tại.
              </Alert>
            )}
          </section>

          {/* --- Gia tri dien san --- */}
          <section className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Giá trị điền sẵn khi tổng hợp báo cáo
            </h3>
            <Input
              label="Tiêu đề báo cáo"
              value={form.defaults.title}
              onChange={(e) => setDefaults({ title: e.target.value })}
              placeholder="Báo cáo tổng hợp hoạt động du lịch"
            />
            <Input
              label="Đơn vị chủ trì"
              value={form.defaults.organization}
              onChange={(e) => setDefaults({ organization: e.target.value })}
              placeholder="Sở Du lịch Thành phố Hồ Chí Minh"
            />
            <Input
              label="Kỳ báo cáo"
              value={form.defaults.period}
              onChange={(e) => setDefaults({ period: e.target.value })}
              helperText="Có thể để dạng khuôn như “Quý __/20__” cho người dùng điền nốt."
              placeholder="Quý __/20__"
            />
            <Textarea
              label="Ghi chú mặc định"
              rows={2}
              value={form.defaults.notes}
              onChange={(e) => setDefaults({ notes: e.target.value })}
            />
          </section>

          {/* --- Muc bao cao --- */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Các mục trong báo cáo
              </h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addSection}
                leftIcon={<Plus className="h-3.5 w-3.5" />}
              >
                Thêm mục
              </Button>
            </div>

            {form.sections.length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-400">
                Chưa có mục nào. Thêm mục để cơ sở biết báo cáo cần trình bày những gì.
              </p>
            ) : (
              <ul className="space-y-2.5">
                {form.sections.map((section, i) => (
                  <li
                    key={section.id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5"
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="mt-1.5 flex flex-col items-center gap-0.5">
                        <button
                          type="button"
                          onClick={() => moveSection(i, -1)}
                          disabled={i === 0}
                          aria-label="Chuyển lên"
                          className="text-slate-300 transition-colors hover:text-primary-500 disabled:opacity-30 disabled:hover:text-slate-300"
                        >
                          <GripVertical className="h-4 w-4" />
                        </button>
                        <span className="font-mono text-[11px] text-slate-400">{i + 1}</span>
                      </div>

                      <div className="min-w-0 flex-1 space-y-2">
                        <input
                          value={section.title}
                          onChange={(e) => patchSection(section.id, { title: e.target.value })}
                          placeholder="Tên mục, vd: Tình hình đón khách"
                          aria-label={`Tên mục ${i + 1}`}
                          className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 outline-none transition-all placeholder:font-normal placeholder:text-slate-400 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/12"
                        />
                        <input
                          value={section.hint || ''}
                          onChange={(e) => patchSection(section.id, { hint: e.target.value })}
                          placeholder="Gợi ý cho người viết (không bắt buộc)"
                          aria-label={`Gợi ý mục ${i + 1}`}
                          className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-600 outline-none transition-all placeholder:text-slate-400 focus:border-primary-400 focus:ring-4 focus:ring-primary-500/12"
                        />
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-500 hover:bg-slate-50">
                          <input
                            type="checkbox"
                            checked={section.required}
                            onChange={(e) => patchSection(section.id, { required: e.target.checked })}
                            className="h-3.5 w-3.5 rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                          />
                          Bắt buộc
                        </label>
                        <button
                          type="button"
                          onClick={() => removeSection(section.id)}
                          aria-label={`Xoá mục ${i + 1}`}
                          className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            {emptySectionTitles > 0 && (
              <p className="text-xs text-amber-600">
                {emptySectionTitles} mục chưa có tên sẽ bị bỏ qua khi lưu.
              </p>
            )}
          </section>

          {/* --- Tep DOCX khung --- */}
          <section className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Tệp DOCX làm khung định dạng
            </h3>

            {form.docxFile ? (
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
                  <FileText className="h-5 w-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {form.docxFile.filename}
                  </p>
                  <p className="text-xs text-slate-400">{formatBytes(form.docxFile.size)}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, docxFile: null }))}
                  aria-label="Gỡ tệp khung"
                  className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-6 text-center">
                <p className="text-sm text-slate-500">Chưa có tệp khung.</p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => fileRef.current?.click()}
                  leftIcon={<Upload className="h-3.5 w-3.5" />}
                >
                  Chọn tệp .docx
                </Button>
              </div>
            )}

            <input
              ref={fileRef}
              type="file"
              accept={ACCEPT_DOCX}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setForm((f) => ({
                    ...f,
                    docxFile: {
                      filename: file.name,
                      size: file.size,
                      uploadedAt: new Date().toISOString(),
                    },
                  }));
                }
                e.target.value = '';
              }}
            />
            <p className="text-xs text-slate-400">
              Tệp được tải lên sau khi lưu mẫu. Nội dung báo cáo sẽ được đổ vào khung định dạng này.
            </p>
          </section>
        </form>

        <footer className="flex items-center gap-3 border-t border-slate-200 bg-white px-6 py-4">
          {editing && (
            <Badge tone={editing.isActive ? 'success' : 'neutral'}>
              {editing.isActive ? 'Đang áp dụng' : 'Ngừng áp dụng'}
            </Badge>
          )}
          <div className="ml-auto flex gap-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Huỷ
            </Button>
            <Button type="submit" form="template-form" isLoading={isSaving}>
              {editing ? 'Lưu thay đổi' : 'Tạo mẫu'}
            </Button>
          </div>
        </footer>
      </div>
    </div>
  );
};
