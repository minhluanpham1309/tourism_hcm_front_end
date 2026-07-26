'use client';

import React from 'react';
import {
  AlertTriangle,
  ChevronDown,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileText,
  FileType2,
  Pencil,
  RefreshCw,
  X,
} from 'lucide-react';
import { Alert, Badge, Button, Card } from '@/components/ui';
import {
  PREVIEW_PARAGRAPH_LIMIT,
  ReportMeta,
  ReportPreview,
  ReportSectionEdit,
  ReportSourceKind,
  formatBytes,
} from '@/types/report';

const KIND_ICON: Record<ReportSourceKind, React.ElementType> = {
  excel: FileSpreadsheet,
  word: FileText,
  pdf: FileType2,
  unknown: FileText,
};

const KIND_LABEL: Record<ReportSourceKind, string> = {
  excel: 'Excel',
  word: 'Word',
  pdf: 'PDF',
  unknown: 'Khác',
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

/* ------------------------------------------------------------------ *
 * Mot muc trong ban xem truoc
 * ------------------------------------------------------------------ */

const PreviewSection: React.FC<{
  index: number;
  section: ReportPreview['sections'][number];
  edit: ReportSectionEdit;
  onTitleChange: (title: string) => void;
  onToggle: () => void;
}> = ({ index, section, edit, onTitleChange, onToggle }) => {
  const [expanded, setExpanded] = React.useState(false);
  const Icon = KIND_ICON[section.kind];

  const shown = expanded ? section.paragraphs : section.paragraphs.slice(0, PREVIEW_PARAGRAPH_LIMIT);
  const hiddenCount = section.paragraphs.length - shown.length;
  const trimmedByServer =
    section.totalParagraphs != null && section.totalParagraphs > section.paragraphs.length
      ? section.totalParagraphs - section.paragraphs.length
      : 0;

  return (
    <section
      className={`border-t border-slate-200 pt-6 transition-opacity first:border-t-0 first:pt-0 ${
        edit.include ? '' : 'opacity-45'
      }`}
    >
      <div className="flex items-start gap-3">
        <span className="mt-1.5 w-6 shrink-0 text-right font-mono text-sm text-slate-400">
          {index + 1}.
        </span>

        <div className="min-w-0 flex-1">
          {/* Tieu de muc — sua truc tiep */}
          <div className="group relative">
            <label htmlFor={`sec-${section.id}`} className="sr-only">
              Tiêu đề mục {index + 1}
            </label>
            <input
              id={`sec-${section.id}`}
              value={edit.title}
              onChange={(e) => onTitleChange(e.target.value)}
              disabled={!edit.include}
              placeholder="Tên cơ sở"
              className="w-full rounded-lg border border-transparent bg-transparent px-2 py-1 -ml-2 text-[1.15rem] font-bold tracking-tight text-slate-900 outline-none transition-all placeholder:font-normal placeholder:text-slate-300 hover:border-slate-200 hover:bg-slate-50 focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-500/12 disabled:hover:border-transparent disabled:hover:bg-transparent"
            />
            <Pencil className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-300 opacity-0 transition-opacity group-hover:opacity-100" />
          </div>

          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 px-0 text-xs text-slate-400">
            <Icon className="h-3.5 w-3.5" />
            <span className="truncate">{section.sourceFile}</span>
            <span>·</span>
            <span>{KIND_LABEL[section.kind]}</span>
            <span>·</span>
            <span>{section.totalParagraphs ?? section.paragraphs.length} đoạn</span>
          </p>
        </div>

        <button
          type="button"
          onClick={onToggle}
          title={edit.include ? 'Bỏ mục này khỏi báo cáo' : 'Đưa mục này trở lại báo cáo'}
          className={`mt-1 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
            edit.include
              ? 'border-slate-200 text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600'
              : 'border-primary-200 bg-primary-50 text-primary-700 hover:bg-primary-100'
          }`}
        >
          {edit.include ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
          {edit.include ? 'Bỏ' : 'Thêm lại'}
        </button>
      </div>

      {section.warning && (
        <p className="ml-9 mt-3 inline-flex items-start gap-1.5 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          {section.warning}
        </p>
      )}

      <div className="ml-9 mt-3 space-y-2.5">
        {shown.length === 0 && !section.warning && (
          <p className="text-sm italic text-slate-400">Không có nội dung văn bản nào được trích xuất.</p>
        )}
        {shown.map((para, i) => (
          <p key={i} className="text-[0.97rem] leading-relaxed text-slate-600">
            {para}
          </p>
        ))}

        {(hiddenCount > 0 || trimmedByServer > 0) && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 text-sm font-semibold text-primary-600 hover:text-primary-700"
          >
            {expanded ? (
              <>
                Thu gọn
                <ChevronDown className="h-3.5 w-3.5 rotate-180" />
              </>
            ) : (
              <>
                Xem thêm {hiddenCount} đoạn
                <ChevronDown className="h-3.5 w-3.5" />
              </>
            )}
          </button>
        )}

        {expanded && trimmedByServer > 0 && (
          <p className="text-xs italic text-slate-400">
            Còn {trimmedByServer} đoạn nữa chỉ có trong tệp xuất ra, bản xem trước không tải hết.
          </p>
        )}
      </div>
    </section>
  );
};

/* ------------------------------------------------------------------ *
 * Panel chinh
 * ------------------------------------------------------------------ */

export interface ReportPreviewPanelProps {
  preview: ReportPreview;
  /** Trang bia render truc tiep tu form nen luon phan anh thong tin moi nhat. */
  meta: ReportMeta;
  edits: Record<string, ReportSectionEdit>;
  includedCount: number;
  isStale: boolean;
  isExporting: boolean;
  isPreviewing: boolean;
  onTitleChange: (id: string, title: string) => void;
  onToggle: (id: string) => void;
  onExport: () => void;
  onRefresh: () => void;
  onClose: () => void;
}

export const ReportPreviewPanel: React.FC<ReportPreviewPanelProps> = ({
  preview,
  meta,
  edits,
  includedCount,
  isStale,
  isExporting,
  isPreviewing,
  onTitleChange,
  onToggle,
  onExport,
  onRefresh,
  onClose,
}) => {
  const excludedCount = preview.sections.length - includedCount;

  return (
    <Card elevation="raised" className="animate-fade-up">
      {/* Thanh cong cu — dinh khi cuon de nut Xuat luon trong tam tay */}
      <div className="sticky top-16 z-20 flex flex-wrap items-center gap-3 rounded-t-2xl border-b border-slate-200 bg-white/95 px-5 py-3.5 backdrop-blur">
        <span className="brand-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white">
          <Eye className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="font-bold tracking-tight text-slate-900">Bản xem trước</p>
          <p className="text-xs text-slate-500">
            {includedCount}/{preview.sections.length} mục sẽ được đưa vào tệp
            {excludedCount > 0 && ` · đã bỏ ${excludedCount}`}
          </p>
        </div>

        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onRefresh}
            isLoading={isPreviewing}
            leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
          >
            Dựng lại
          </Button>
          <Button
            size="sm"
            onClick={onExport}
            isLoading={isExporting}
            disabled={isStale || includedCount === 0}
            leftIcon={<Download className="h-4 w-4" />}
          >
            {isExporting ? 'Đang xuất…' : 'Xuất DOCX'}
          </Button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bản xem trước"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="space-y-4 px-5 pt-4">
        {isStale && (
          <Alert
            type="warning"
            title="Danh sách tệp đã thay đổi"
            action={
              <Button size="sm" variant="outline" onClick={onRefresh} isLoading={isPreviewing}>
                Dựng lại
              </Button>
            }
          >
            Bản xem trước bên dưới ứng với danh sách tệp trước đó. Hãy dựng lại để nội dung khớp
            trước khi xuất.
          </Alert>
        )}

        {preview.warnings?.length ? (
          <Alert type="warning" title="Lưu ý khi trích xuất">
            <ul className="mt-1 list-inside list-disc space-y-0.5">
              {preview.warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          </Alert>
        ) : null}

        {includedCount === 0 && (
          <Alert type="error" title="Chưa có mục nào được giữ lại">
            Bật lại ít nhất một mục thì mới xuất được báo cáo.
          </Alert>
        )}
      </div>

      {/* ============ TRANG GIAY ============ */}
      <div className="px-3 pb-5 pt-4 sm:px-5">
        <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white px-6 py-10 shadow-[var(--shadow-md)] sm:px-12 sm:py-14">
          {/* Trang bia */}
          <header className="border-b-2 border-slate-900 pb-8 text-center">
            {meta.organization && (
              <p className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
                {meta.organization}
              </p>
            )}
            <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-slate-900">
              {meta.title || 'Báo cáo tổng hợp hoạt động du lịch'}
            </h1>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-sm text-slate-500">
              {meta.period && (
                <span>
                  Kỳ báo cáo: <b className="font-semibold text-slate-700">{meta.period}</b>
                </span>
              )}
              {meta.compiledBy && (
                <span>
                  Người lập: <b className="font-semibold text-slate-700">{meta.compiledBy}</b>
                </span>
              )}
              <span>Lập ngày {formatDate(preview.generatedAt)}</span>
            </div>
            {meta.notes && (
              <p className="mx-auto mt-6 max-w-xl whitespace-pre-line text-left text-sm italic leading-relaxed text-slate-500">
                {meta.notes}
              </p>
            )}
          </header>

          {/* Cac muc theo co so */}
          <div className="mt-10 space-y-8">
            {preview.sections.map((section, i) => {
              const edit = edits[section.id];
              if (!edit) return null;
              return (
                <PreviewSection
                  key={section.id}
                  index={i}
                  section={section}
                  edit={edit}
                  onTitleChange={(title) => onTitleChange(section.id, title)}
                  onToggle={() => onToggle(section.id)}
                />
              );
            })}
          </div>

          {/* Phu luc */}
          {preview.appendix.length > 0 && (
            <div className="mt-12 border-t-2 border-slate-900 pt-8">
              <h2 className="text-lg font-bold tracking-tight text-slate-900">
                Phụ lục · Danh sách tệp nguồn
              </h2>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-300 text-left">
                      <th className="py-2 pr-3 font-semibold text-slate-600">Tên tệp</th>
                      <th className="py-2 pr-3 font-semibold text-slate-600">Định dạng</th>
                      <th className="py-2 pr-3 text-right font-semibold text-slate-600">Dung lượng</th>
                      <th className="py-2 text-right font-semibold text-slate-600">Đoạn trích</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.appendix.map((row, i) => (
                      <tr key={i} className="border-b border-slate-100 last:border-b-0">
                        <td className="py-2 pr-3 text-slate-700">{row.filename}</td>
                        <td className="py-2 pr-3 text-slate-500">{KIND_LABEL[row.kind]}</td>
                        <td className="py-2 pr-3 text-right tabular-nums text-slate-500">
                          {formatBytes(row.size)}
                        </td>
                        <td className="py-2 text-right tabular-nums">
                          {row.extracted == null ? (
                            <Badge tone="danger">lỗi đọc</Badge>
                          ) : (
                            <span className="text-slate-500">{row.extracted}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
};
