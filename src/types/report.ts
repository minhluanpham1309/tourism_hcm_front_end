/** Kieu du lieu cho tinh nang dong bo bao cao tu cac co so du lich. */

export type ReportSourceKind = 'excel' | 'word' | 'pdf' | 'unknown';

export type ReportFileStatus = 'pending' | 'uploading' | 'done' | 'error';

export interface ReportFileEntry {
  /** Khoa on dinh de React theo dau hang trong danh sach. */
  id: string;
  file: File;
  kind: ReportSourceKind;
  /** Ten co so du lich — dung lam tieu de muc trong tep DOCX xuat ra. */
  facility: string;
  status: ReportFileStatus;
  message?: string;
}

export interface ReportMeta {
  /** Tieu de bao cao, in tren trang dau. */
  title: string;
  /** Don vi chu tri tong hop. */
  organization: string;
  /** Ky bao cao, vi du "Quy III/2026". */
  period: string;
  /** Nguoi lap bao cao. */
  compiledBy: string;
  /** Ghi chu dat o dau bao cao. */
  notes?: string;
}

export interface ReportMergeResult {
  blob: Blob;
  filename: string;
}

export const ACCEPTED_EXTENSIONS = ['.xlsx', '.xls', '.docx', '.doc', '.pdf'] as const;

export const ACCEPT_ATTRIBUTE = ACCEPTED_EXTENSIONS.join(',');

/** 25 MB moi tep — dong bo voi gioi han phia backend. */
export const MAX_FILE_BYTES = 25 * 1024 * 1024;

export function detectReportKind(filename: string): ReportSourceKind {
  const ext = filename.slice(filename.lastIndexOf('.')).toLowerCase();
  if (ext === '.xlsx' || ext === '.xls') return 'excel';
  if (ext === '.docx' || ext === '.doc') return 'word';
  if (ext === '.pdf') return 'pdf';
  return 'unknown';
}

export function isAcceptedReportFile(filename: string): boolean {
  const ext = filename.slice(filename.lastIndexOf('.')).toLowerCase();
  return (ACCEPTED_EXTENSIONS as readonly string[]).includes(ext);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Suy ra ten co so tu ten tep khi nguoi dung chua tu dien. */
export function guessFacilityName(filename: string): string {
  const withoutExt = filename.replace(/\.[^.]+$/, '');
  return withoutExt.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
}

/* ======================================================================
 * XEM TRUOC BAO CAO
 * Luong hai buoc: POST /reports/preview (JSON) -> nguoi dung chinh sua
 * -> POST /reports/export (tra ve .docx). Chi tiet: docs/api-reports.md
 * ====================================================================== */

/** Mot muc trong bao cao, tuong ung mot co so du lich. */
export interface ReportPreviewSection {
  /** Khoa do backend cap, dung lai khi goi /reports/export. */
  id: string;
  /** Ten co so — nguoi dung sua duoc ngay trong ban xem truoc. */
  title: string;
  /** Ten tep nguon da sinh ra muc nay. */
  sourceFile: string;
  kind: ReportSourceKind;
  /** Cac doan van da trich xuat. Backend co the chi tra mot phan cho preview. */
  paragraphs: string[];
  /** Tong so doan that su co trong tep, neu `paragraphs` da bi cat bot. */
  totalParagraphs?: number;
  /** Canh bao muc rieng, vi du "PDF la ban scan, khong trich duoc chu". */
  warning?: string;
}

export interface ReportPreviewAppendixRow {
  filename: string;
  kind: ReportSourceKind;
  size: number;
  /** So doan trich duoc; null khi khong doc duoc tep. */
  extracted: number | null;
}

export interface ReportPreview {
  /** Backend giu ban nhap theo khoa nay de /reports/export khong phai tai tep lai. */
  draftId: string;
  generatedAt: string;
  sections: ReportPreviewSection[];
  appendix: ReportPreviewAppendixRow[];
  /** Canh bao chung cho ca ban bao cao. */
  warnings?: string[];
}

/** Chinh sua nguoi dung thuc hien tren ban xem truoc. */
export interface ReportSectionEdit {
  id: string;
  title: string;
  /** false = bo muc nay khoi tep xuat ra. */
  include: boolean;
}

export interface ReportExportRequest {
  draftId: string;
  meta: ReportMeta;
  sections: ReportSectionEdit[];
  /** Mau bao cao duoc chon; backend dung tep .docx cua mau lam khung dinh dang. */
  templateId?: string | null;
}

/** Bao nhieu doan hien trong mot muc truoc khi thu gon. */
export const PREVIEW_PARAGRAPH_LIMIT = 6;
