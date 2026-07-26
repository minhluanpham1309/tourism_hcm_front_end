'use client';

import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  FileSpreadsheet,
  FileText,
  FileType2,
  FileCheck2,
  FolderPlus,
  Info,
  Trash2,
  UploadCloud,
  LayoutTemplate,
  Wand2,
} from 'lucide-react';
import { Alert, Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Select, Textarea } from '@/components/ui';
import { useReportBuilder } from '@/hooks/useReportBuilder';
import { useActiveTemplates } from '@/hooks/useActiveTemplates';
import { ReportPreviewPanel } from './ReportPreviewPanel';
import { ReportTemplate } from '@/types/template';
import {
  ACCEPT_ATTRIBUTE,
  MAX_FILE_BYTES,
  ReportFileEntry,
  ReportMeta,
  ReportSourceKind,
  detectReportKind,
  formatBytes,
  guessFacilityName,
  isAcceptedReportFile,
} from '@/types/report';

const KIND_META: Record<ReportSourceKind, { icon: React.ElementType; label: string; className: string }> = {
  excel: { icon: FileSpreadsheet, label: 'Excel', className: 'bg-emerald-50 text-emerald-600' },
  word: { icon: FileText, label: 'Word', className: 'bg-sky-50 text-sky-600' },
  pdf: { icon: FileType2, label: 'PDF', className: 'bg-rose-50 text-rose-600' },
  unknown: { icon: FileText, label: 'Khác', className: 'bg-slate-100 text-slate-500' },
};

/** Cac truong ma mau bao cao dien san — khong gom `compiledBy`. */
type TemplateFilled = Pick<ReportMeta, 'title' | 'organization' | 'period' | 'notes'>;

const DEFAULT_META: ReportMeta = {
  title: 'Báo cáo tổng hợp hoạt động du lịch',
  organization: '',
  period: '',
  compiledBy: '',
  notes: '',
};

let seq = 0;
const nextId = () => `rpt-${++seq}`;

export const ReportWorkspace: React.FC = () => {
  const [entries, setEntries] = React.useState<ReportFileEntry[]>([]);
  const [meta, setMeta] = React.useState<ReportMeta>(DEFAULT_META);

  /* ---------------- Mau bao cao ---------------- */
  const {
    templates,
    defaultTemplate,
    isLoading: templatesLoading,
    isOffline: templatesOffline,
  } = useActiveTemplates();
  const [templateId, setTemplateId] = React.useState<string>('');

  // Gia tri dien san cua mau dang chon truoc do — dung de biet truong nao
  // nguoi dung tu sua, truong nao chi la gia tri mau de lai.
  // Ghi lai chinh xac nhung gia tri MA TA da dien vao form. Truong nao hien
  // khac gia tri nay tuc la nguoi dung tu sua -> doi mau khong duoc dong toi.
  // Khoi tao bang DEFAULT_META vi cac gia tri co san luc vao trang cung la do
  // he thong dien, khong phai nguoi dung go.
  const appliedDefaultsRef = React.useRef<TemplateFilled>({
    title: DEFAULT_META.title,
    organization: DEFAULT_META.organization,
    period: DEFAULT_META.period,
    notes: DEFAULT_META.notes,
  });

  // Giu ban sao meta moi nhat de applyTemplate tinh toan duoc mot cach xac dinh,
  // khong phai dat tac dung phu ben trong ham cap nhat state.
  const metaRef = React.useRef(meta);
  React.useEffect(() => {
    metaRef.current = meta;
  }, [meta]);

  const applyTemplate = React.useCallback((tpl: ReportTemplate | null) => {
    const cur = metaRef.current;
    const prev = appliedDefaultsRef.current;

    // `compiledBy` khong nam trong mau: do tung nguoi lap bao cao tu dien,
    // nen doi mau cung khong duoc dong vao truong nay.
    const fromTpl: TemplateFilled = tpl
      ? {
          title: tpl.defaults.title || DEFAULT_META.title,
          organization: tpl.defaults.organization,
          period: tpl.defaults.period,
          notes: tpl.defaults.notes,
        }
      : { title: DEFAULT_META.title, organization: '', period: '', notes: '' };

    const userEdited = (key: keyof TemplateFilled) => {
      const curVal = (cur[key] ?? '').trim();
      if (!curVal) return false; // dang trong -> cu dien vao
      return curVal !== (prev[key] ?? '').trim();
    };

    const applied: TemplateFilled = {
      title: userEdited('title') ? (cur.title ?? '') : fromTpl.title,
      organization: userEdited('organization') ? (cur.organization ?? '') : fromTpl.organization,
      period: userEdited('period') ? (cur.period ?? '') : fromTpl.period,
      notes: userEdited('notes') ? (cur.notes ?? '') : fromTpl.notes,
    };

    setMeta((m) => ({ ...m, ...applied }));

    // Truong nao nguoi dung tu sua thi GIU NGUYEN dau vet cu, dung ghi gia tri
    // cua ho vao day. Neu ghi vao, lan doi mau ke tiep se thay cur === prev va
    // tuong day la gia tri he thong dien, roi xoa mat cong nguoi dung go.
    appliedDefaultsRef.current = {
      title: userEdited('title') ? prev.title : fromTpl.title,
      organization: userEdited('organization') ? prev.organization : fromTpl.organization,
      period: userEdited('period') ? prev.period : fromTpl.period,
      notes: userEdited('notes') ? prev.notes : fromTpl.notes,
    };
  }, []);

  // Tu chon mau mac dinh cua So ngay khi tai xong danh sach
  const didInitTemplate = React.useRef(false);
  React.useEffect(() => {
    if (didInitTemplate.current || templatesLoading || !defaultTemplate) return;
    didInitTemplate.current = true;
    setTemplateId(defaultTemplate.id);
    applyTemplate(defaultTemplate);
  }, [applyTemplate, defaultTemplate, templatesLoading]);

  const selectedTemplate = templates.find((t) => t.id === templateId) ?? null;

  const handleTemplateChange = (id: string) => {
    setTemplateId(id);
    applyTemplate(templates.find((t) => t.id === id) ?? null);
    markStale();
  };
  const [rejected, setRejected] = React.useState<string[]>([]);
  const [isDragging, setIsDragging] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const dragDepth = React.useRef(0);

  const {
    isPreviewing,
    isExporting,
    progress,
    error,
    preview,
    edits,
    isStale,
    result,
    includedCount,
    runPreview,
    setSectionTitle,
    toggleSection,
    markStale,
    exportDocx,
    reset,
  } = useReportBuilder();

  /* ---------------- Them / bo tep ---------------- */

  const addFiles = React.useCallback((fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    const problems: string[] = [];
    const accepted: ReportFileEntry[] = [];

    incoming.forEach((file) => {
      if (!isAcceptedReportFile(file.name)) {
        problems.push(`${file.name} — định dạng không được hỗ trợ`);
        return;
      }
      if (file.size > MAX_FILE_BYTES) {
        problems.push(`${file.name} — vượt quá ${formatBytes(MAX_FILE_BYTES)}`);
        return;
      }
      accepted.push({
        id: nextId(),
        file,
        kind: detectReportKind(file.name),
        facility: guessFacilityName(file.name),
        status: 'pending',
      });
    });

    setRejected(problems);
    if (accepted.length === 0) return;

    setEntries((prev) => {
      // Bo trung theo ten + kich thuoc de tranh them lai cung mot tep
      const seen = new Set(prev.map((e) => `${e.file.name}:${e.file.size}`));
      const fresh = accepted.filter((e) => !seen.has(`${e.file.name}:${e.file.size}`));
      return [...prev, ...fresh];
    });
    markStale();
  }, [markStale]);

  const removeEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    markStale();
  };

  const setFacility = (id: string, facility: string) => {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, facility } : e)));
    markStale();
  };

  const clearAll = () => {
    setEntries([]);
    setRejected([]);
    reset();
  };

  const previewRef = React.useRef<HTMLDivElement>(null);

  /* ---------------- Keo tha ---------------- */

  const onDragEnter = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current += 1;
    setIsDragging(true);
  };
  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current -= 1;
    if (dragDepth.current <= 0) {
      dragDepth.current = 0;
      setIsDragging(false);
    }
  };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    dragDepth.current = 0;
    setIsDragging(false);
    if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
  };

  /* ---------------- Gui di ---------------- */

  const canSubmit = entries.length > 0 && !isPreviewing && !isExporting;

  const normalizedMeta = (): ReportMeta => ({
    ...meta,
    title: meta.title.trim() || DEFAULT_META.title,
  });

  const handlePreview = async () => {
    const normalized = entries.map((e) => ({
      ...e,
      facility: e.facility.trim() || guessFacilityName(e.file.name),
    }));
    setEntries(normalized);
    const data = await runPreview(normalized, normalizedMeta(), templateId || null);
    if (data) {
      requestAnimationFrame(() =>
        previewRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      );
    }
  };

  const handleExport = () => exportDocx(normalizedMeta(), templateId || null);

  const counts = entries.reduce<Record<ReportSourceKind, number>>(
    (acc, e) => ({ ...acc, [e.kind]: (acc[e.kind] || 0) + 1 }),
    { excel: 0, word: 0, pdf: 0, unknown: 0 }
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr] lg:items-start">
      {/* ============ COT TRAI: tep nguon ============ */}
      <div className="space-y-6">
        <Card elevation="raised">
          <CardHeader>
            <CardTitle
              icon={<UploadCloud className="h-5 w-5" />}
              description="Nhận tệp Excel, Word và PDF do các cơ sở du lịch gửi về"
            >
              Tệp báo cáo nguồn
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Vung keo tha */}
            <div
              onDragEnter={onDragEnter}
              onDragOver={(e) => e.preventDefault()}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              className={`rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
                isDragging
                  ? 'border-primary-400 bg-primary-50'
                  : 'border-slate-200 bg-slate-50/70 hover:border-primary-300'
              }`}
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-primary-500 shadow-[var(--shadow-sm)]">
                <FolderPlus className="h-7 w-7" />
              </div>
              <p className="font-semibold text-slate-900">Kéo và thả tệp vào đây</p>
              <p className="mx-auto mt-1 max-w-sm text-sm text-slate-500">
                Hỗ trợ .xlsx, .xls, .docx, .doc, .pdf — tối đa {formatBytes(MAX_FILE_BYTES)} mỗi tệp.
                Có thể chọn nhiều tệp một lần.
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-5"
                leftIcon={<UploadCloud className="h-4 w-4" />}
                onClick={() => inputRef.current?.click()}
              >
                Chọn tệp từ máy
              </Button>
              <input
                ref={inputRef}
                type="file"
                multiple
                accept={ACCEPT_ATTRIBUTE}
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) addFiles(e.target.files);
                  e.target.value = ''; // cho phep chon lai cung tep
                }}
              />
            </div>

            {rejected.length > 0 && (
              <Alert type="warning" title="Một số tệp bị bỏ qua" className="mt-4">
                <ul className="mt-1 list-inside list-disc space-y-0.5">
                  {rejected.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </Alert>
            )}

            {/* Danh sach tep — vung keo tha o tren da the hien trang thai rong */}
            {entries.length > 0 && (
              <div className="mt-5">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  <p className="text-sm font-bold text-slate-900">
                    {entries.length} tệp đã chọn
                  </p>
                  {counts.excel > 0 && <Badge tone="success">{counts.excel} Excel</Badge>}
                  {counts.word > 0 && <Badge tone="info">{counts.word} Word</Badge>}
                  {counts.pdf > 0 && <Badge tone="danger">{counts.pdf} PDF</Badge>}
                  <button
                    type="button"
                    onClick={clearAll}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-slate-400 transition-colors hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Xóa tất cả
                  </button>
                </div>

                <ul className="space-y-2.5">
                  {entries.map((entry) => {
                    const km = KIND_META[entry.kind];
                    const Icon = km.icon;
                    return (
                      <li
                        key={entry.id}
                        className="animate-fade-up flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 sm:flex-row sm:items-center"
                      >
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${km.className}`}>
                          <Icon className="h-5 w-5" />
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-900" title={entry.file.name}>
                            {entry.file.name}
                          </p>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {km.label} · {formatBytes(entry.file.size)}
                          </p>
                        </div>

                        <div className="sm:w-56">
                          <input
                            value={entry.facility}
                            onChange={(e) => setFacility(entry.id, e.target.value)}
                            placeholder="Tên cơ sở du lịch"
                            aria-label={`Tên cơ sở cho tệp ${entry.file.name}`}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-500/12"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={() => removeEntry(entry.id)}
                          aria-label={`Bỏ tệp ${entry.file.name}`}
                          className="shrink-0 self-end rounded-lg p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 sm:self-center"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <Alert type="info" className="mt-4">
                  Tên cơ sở ở mỗi dòng sẽ trở thành tiêu đề của mục tương ứng trong tệp Word xuất ra.
                </Alert>
              </div>
            )}
          </CardContent>
        </Card>

      </div>

      {/* ============ COT PHAI: thong tin & xuat ============ */}
      <div className="space-y-6 lg:sticky lg:top-24">
        {/* ============ CHON MAU BAO CAO ============ */}
        <Card elevation="raised">
          <CardHeader>
            <CardTitle
              icon={<LayoutTemplate className="h-5 w-5" />}
              description="Mẫu do Sở ban hành, quyết định khung định dạng tệp xuất ra"
            >
              Mẫu báo cáo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Select
              label="Chọn mẫu áp dụng"
              value={templateId}
              onChange={(e) => handleTemplateChange(e.target.value)}
              disabled={templatesLoading}
            >
              <option value="">
                {templatesLoading ? 'Đang tải danh sách mẫu…' : '— Không dùng mẫu —'}
              </option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                  {t.isDefault ? ' (mặc định)' : ''}
                </option>
              ))}
            </Select>

            {selectedTemplate ? (
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                {selectedTemplate.description && (
                  <p className="text-sm text-slate-600">{selectedTemplate.description}</p>
                )}

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  {selectedTemplate.docxFile ? (
                    <Badge tone="info">
                      <FileText className="h-3 w-3" />
                      Khung: {selectedTemplate.docxFile.filename}
                    </Badge>
                  ) : (
                    <Badge tone="neutral">Không có tệp khung</Badge>
                  )}
                  {selectedTemplate.sections.length > 0 && (
                    <Badge tone="neutral">{selectedTemplate.sections.length} mục</Badge>
                  )}
                </div>

                {selectedTemplate.sections.length > 0 && (
                  <div className="mt-3 border-t border-slate-200 pt-3">
                    <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-400">
                      Mẫu yêu cầu trình bày
                    </p>
                    <ul className="space-y-1">
                      {selectedTemplate.sections.map((sec) => (
                        <li
                          key={sec.id}
                          className="flex items-start gap-1.5 text-sm text-slate-600"
                        >
                          <FileCheck2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary-400" />
                          <span>
                            {sec.title}
                            {sec.required && (
                              <span className="ml-1 text-xs font-semibold text-rose-500">
                                bắt buộc
                              </span>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              !templatesLoading && (
                <p className="text-sm text-slate-500">
                  {templates.length === 0
                    ? 'Chưa có mẫu nào đang áp dụng. Báo cáo sẽ dùng khung mặc định của hệ thống.'
                    : 'Không dùng mẫu — bạn tự điền thông tin bên dưới, tệp xuất ra dùng khung mặc định.'}
                </p>
              )
            )}

            {templatesOffline && (
              <p className="text-xs text-amber-600">
                Danh sách mẫu đang lấy từ dữ liệu mẫu vì chưa gọi được <code>/templates</code>.
              </p>
            )}
          </CardContent>
        </Card>

        <Card elevation="raised">
          <CardHeader>
            <CardTitle
              icon={<Wand2 className="h-5 w-5" />}
              description={
                selectedTemplate
                  ? 'Đã điền sẵn theo mẫu — bạn vẫn sửa lại được'
                  : 'Những thông tin này in ở đầu tệp báo cáo'
              }
            >
              Thông tin báo cáo
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Tiêu đề báo cáo"
              value={meta.title}
              onChange={(e) => setMeta((m) => ({ ...m, title: e.target.value }))}
              placeholder={DEFAULT_META.title}
            />
            <Input
              label="Đơn vị chủ trì"
              value={meta.organization}
              onChange={(e) => setMeta((m) => ({ ...m, organization: e.target.value }))}
              placeholder="Ví dụ: Sở Du lịch TP.HCM"
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Kỳ báo cáo"
                value={meta.period}
                onChange={(e) => setMeta((m) => ({ ...m, period: e.target.value }))}
                placeholder="Quý III/2026"
              />
              <Input
                label="Người lập"
                value={meta.compiledBy}
                onChange={(e) => setMeta((m) => ({ ...m, compiledBy: e.target.value }))}
                placeholder="Họ và tên"
              />
            </div>
            <Textarea
              label="Ghi chú (không bắt buộc)"
              rows={3}
              value={meta.notes}
              onChange={(e) => setMeta((m) => ({ ...m, notes: e.target.value }))}
              placeholder="Phạm vi số liệu, lưu ý khi đọc báo cáo…"
            />
          </CardContent>
        </Card>

        <Card elevation="raised">
          <CardHeader>
            <CardTitle
              icon={<Eye className="h-5 w-5" />}
              description="Xem lại nội dung rồi mới xuất tệp"
            >
              Xem trước &amp; xuất Word
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              fullWidth
              size="lg"
              onClick={handlePreview}
              disabled={!canSubmit}
              isLoading={isPreviewing}
              leftIcon={<Eye className="h-4 w-4" />}
            >
              {isPreviewing
                ? 'Đang dựng bản xem trước…'
                : preview
                ? 'Dựng lại bản xem trước'
                : 'Xem trước báo cáo'}
            </Button>

            {isPreviewing && (
              <div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="brand-gradient h-full rounded-full transition-all"
                    style={{ width: `${Math.max(progress, 6)}%` }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-slate-400">
                  {progress < 100
                    ? `Đang tải tệp lên… ${progress}%`
                    : 'Máy chủ đang trích xuất nội dung…'}
                </p>
              </div>
            )}

            {preview && !isPreviewing && (
              <Button
                fullWidth
                variant="outline"
                onClick={handleExport}
                isLoading={isExporting}
                disabled={isStale || includedCount === 0}
                leftIcon={<Download className="h-4 w-4" />}
              >
                {isExporting ? 'Đang xuất…' : 'Xuất DOCX'}
              </Button>
            )}

            {error && (
              <Alert type="error" title="Không thực hiện được">
                {error}
              </Alert>
            )}

            {result && (
              <div className="animate-fade-up rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                <p className="inline-flex items-center gap-2 font-semibold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4" /> Báo cáo đã sẵn sàng
                </p>
                <p className="mt-1 truncate text-sm text-emerald-700" title={result.filename}>
                  {result.filename} · {formatBytes(result.blob.size)}
                </p>
                <a
                  href={result.url}
                  download={result.filename}
                  className="brand-gradient mt-3 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl font-semibold text-white shadow-[var(--shadow-brand)] transition-all hover:brightness-105 active:scale-[0.98]"
                >
                  <Download className="h-4 w-4" /> Tải tệp Word về
                </a>
              </div>
            )}

            {!isPreviewing && !preview && !error && entries.length === 0 && (
              <p className="inline-flex items-start gap-2 text-sm text-slate-500">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                Thêm tệp ở khung bên cạnh để bật nút xem trước.
              </p>
            )}
          </CardContent>
        </Card>

        <Card elevation="flat" className="p-5">
          <p className="inline-flex items-center gap-2 text-sm font-bold text-slate-700">
            <Info className="h-4 w-4 text-primary-500" /> Nội dung tệp xuất ra
          </p>
          <ol className="mt-2.5 list-inside list-decimal space-y-1 text-sm text-slate-500">
            <li>Khung định dạng lấy từ mẫu bạn chọn ở trên (nếu mẫu có tệp .docx).</li>
            <li>Trang đầu: tiêu đề, đơn vị chủ trì, kỳ báo cáo, người lập, ghi chú.</li>
            <li>Mỗi cơ sở một mục riêng, mang tên bạn đặt trong bản xem trước.</li>
            <li>Nội dung văn bản trích từ tệp Word/PDF của cơ sở đó.</li>
            <li>Phụ lục: danh sách tệp nguồn đã dùng để đối chiếu.</li>
          </ol>
        </Card>
        </div>
      </div>

      {/* Ban xem truoc — full width de trang giay du cho tho */}
      <div ref={previewRef} className="scroll-mt-20">
        {preview && (
          <ReportPreviewPanel
            preview={preview}
            meta={meta}
            edits={edits}
            includedCount={includedCount}
            isStale={isStale}
            isExporting={isExporting}
            isPreviewing={isPreviewing}
            onTitleChange={setSectionTitle}
            onToggle={toggleSection}
            onExport={handleExport}
            onRefresh={handlePreview}
            onClose={reset}
          />
        )}
      </div>
    </div>
  );
};
