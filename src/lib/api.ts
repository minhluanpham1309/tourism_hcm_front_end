// API client cho backend RAG Tourism Recommender (FastAPI :8000).

import axios, { AxiosError, AxiosInstance } from 'axios';
import {
  TourismQuery,
  SearchResponse,
  HealthStatus,
  SystemStats,
  ApiError,
} from '@/types/tourism';
import { authStore } from '@/lib/auth';
import {
  AdminUser,
  LoginResponse,
  ReportTemplate,
  ReportTemplateInput,
} from '@/types/template';
import {
  ReportExportRequest,
  ReportFileEntry,
  ReportMergeResult,
  ReportMeta,
  ReportPreview,
} from '@/types/report';

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, '') || 'http://localhost:8000';

const client: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60_000, // truy van dau tien co the cham vi phai nap model
  headers: { 'Content-Type': 'application/json' },
});

// Gan token quan tri vao moi yeu cau, neu dang co phien dang nhap.
client.interceptors.request.use((config) => {
  const token = authStore.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Loi mang: khong co phan hoi tu may chu (backend chua chay / sai dia chi). */
export class NetworkUnreachableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NetworkUnreachableError';
  }
}

/** May chu co chay nhung chua cai dat duong dan nay (HTTP 404 tren mot route). */
export class EndpointMissingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EndpointMissingError';
  }
}

/** Phien dang nhap het han hoac khong hop le. */
export class UnauthorizedError extends Error {
  constructor(message = 'Tên đăng nhập hoặc mật khẩu không đúng, hoặc phiên đã hết hạn.') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

/**
 * FastAPI tra ve `{"detail": "Not Found"}` cho moi duong dan chua khai bao, va
 * `{"detail": "Not authenticated"}` khi thieu token. Nhung chuoi mac dinh nay
 * vo nghia voi nguoi dung, nen ta thay bang thong bao tieng Viet. Ngoai ra
 * `detail` do backend tu dat luon duoc uu tien hien nguyen van.
 */
const GENERIC_DETAILS = [/^not found$/i, /^404: not found$/i, /^not authenticated$/i];

function usefulDetail(detail: unknown): string | null {
  if (typeof detail !== 'string' || !detail.trim()) return null;
  return GENERIC_DETAILS.some((re) => re.test(detail.trim())) ? null : detail;
}

/**
 * Thu tu kiem tra rat quan trong: PHAI xet ma trang thai TRUOC khi lay `detail`.
 * Neu lam nguoc lai, mot 404 cua FastAPI (kem detail "Not Found") se thanh loi
 * thuong thay vi EndpointMissingError, va cac nhanh xu ly "backend chua co"
 * (tai khoan tam, du lieu mau) khong bao gio chay.
 */
function toError(err: unknown): Error {
  if (!axios.isAxiosError(err)) {
    return err instanceof Error ? err : new Error('Lỗi không xác định');
  }

  const ax = err as AxiosError<ApiError>;

  if (ax.code === 'ECONNABORTED') return new Error('Yêu cầu quá thời gian chờ');
  if (!ax.response) {
    return new NetworkUnreachableError(`Không kết nối được máy chủ tại ${API_BASE_URL}`);
  }

  const status = ax.response.status;
  const detail = usefulDetail(ax.response.data?.detail);

  if (status === 401 || status === 403) {
    return new UnauthorizedError(detail ?? undefined);
  }
  if (status === 404) {
    return new EndpointMissingError(
      detail ??
        'Máy chủ chưa cài đặt điểm cuối này (HTTP 404). Xem thư mục docs/ để bổ sung phía backend.'
    );
  }
  if (status === 413) return new Error('Tệp tải lên vượt quá giới hạn của máy chủ');

  if (detail) return new Error(detail);
  return new Error(`Máy chủ trả về lỗi ${status}`);
}

/** Doc `detail` tu than loi khi backend tra ve JSON trong khi ta doi blob. */
async function readBlobError(err: unknown): Promise<Error> {
  if (axios.isAxiosError(err) && err.response?.data instanceof Blob) {
    try {
      const text = await err.response.data.text();
      const parsed = JSON.parse(text) as ApiError;
      if (parsed?.detail) return new Error(parsed.detail);
    } catch {
      /* than loi khong phai JSON — dung thong bao chung */
    }
  }
  return toError(err);
}

function filenameFromDisposition(header: unknown, fallback: string): string {
  if (typeof header !== 'string') return fallback;
  const utf8 = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (utf8?.[1]) {
    try {
      return decodeURIComponent(utf8[1].trim().replace(/^"|"$/g, ''));
    } catch {
      /* bo qua, thu dang thuong */
    }
  }
  const plain = /filename="?([^";]+)"?/i.exec(header);
  return plain?.[1]?.trim() || fallback;
}

export class TourismApiService {
  /** POST /search — pipeline NER → Intent → Knowledge Graph / vector. */
  static async searchLocations(query: TourismQuery): Promise<SearchResponse> {
    try {
      const { data } = await client.post<SearchResponse>('/search', query);
      return data;
    } catch (err) {
      throw toError(err);
    }
  }

  /** POST /stt/search — truy van bang giong noi: audio → PhoWhisper → search. */
  static async searchByVoice(audio: Blob, filename = 'voice.webm'): Promise<SearchResponse> {
    try {
      const form = new FormData();
      form.append('audio_file', audio, filename);
      form.append('use_vector_search', 'true');
      const { data } = await client.post<SearchResponse>('/stt/search', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 120_000, // STT tren CPU co the cham
      });
      return data;
    } catch (err) {
      throw toError(err);
    }
  }

  /** GET /health — trang thai song cua tung dich vu. */
  static async getHealthStatus(): Promise<HealthStatus> {
    try {
      const { data } = await client.get<HealthStatus>('/health');
      return data;
    } catch (err) {
      throw toError(err);
    }
  }

  /** GET /stats — so luong node/quan he trong Neo4j. */
  static async getSystemStats(): Promise<SystemStats> {
    try {
      const { data } = await client.get('/stats');
      // Backend co the tra truc tiep hoac boc trong `database_stats`.
      return (data?.database_stats ? data : { database_stats: data }) as SystemStats;
    } catch (err) {
      throw toError(err);
    }
  }

  /**
   * GET /templates — danh sach mau bao cao DANG AP DUNG, khong can dang nhap.
   *
   * Khac voi GET /admin/templates: duong dan nay chi tra ve mau co isActive=true
   * va khong yeu cau quyen quan tri, vi trang tong hop bao cao la cho moi nguoi dung.
   */
  static async listActiveTemplates(): Promise<ReportTemplate[]> {
    try {
      const { data } = await client.get<ReportTemplate[] | { items: ReportTemplate[] }>(
        '/templates'
      );
      const list = Array.isArray(data) ? data : data.items;
      return list.filter((t) => t.isActive);
    } catch (err) {
      throw toError(err);
    }
  }

  /**
   * POST /reports/preview — buoc 1: trich xuat noi dung, tra ve ban nhap dang JSON
   * de nguoi dung xem va chinh truoc khi xuat tep.
   *
   * Hop dong API day du: xem `docs/api-reports.md`.
   * Request: multipart/form-data
   *   files[]      — cac tep .xlsx/.xls/.docx/.doc/.pdf
   *   facilities[] — ten co so, cung thu tu voi files[]
   *   meta         — chuoi JSON cua ReportMeta
   * Response: 200 voi than JSON dang ReportPreview
   */
  static async previewReport(
    entries: ReportFileEntry[],
    meta: ReportMeta,
    onProgress?: (percent: number) => void,
    templateId?: string | null
  ): Promise<ReportPreview> {
    const form = new FormData();
    entries.forEach((entry) => {
      form.append('files', entry.file, entry.file.name);
      form.append('facilities', entry.facility || entry.file.name);
    });
    form.append('meta', JSON.stringify(meta));
    if (templateId) form.append('template_id', templateId);

    try {
      const { data } = await client.post<ReportPreview>('/reports/preview', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 300_000, // trich xuat PDF/DOCX nhieu tep co the lau
        onUploadProgress: (e) => {
          if (onProgress && e.total) onProgress(Math.round((e.loaded / e.total) * 100));
        },
      });
      return data;
    } catch (err) {
      throw toError(err);
    }
  }

  /**
   * POST /reports/export — buoc 2: dung tep DOCX tu ban nhap da duoc chinh sua.
   *
   * Request: application/json, than la ReportExportRequest
   *   { draftId, meta, sections: [{ id, title, include }] }
   * Response: 200 voi than la tep .docx
   *   (Content-Type: application/vnd.openxmlformats-officedocument.wordprocessingml.document)
   */
  static async exportReport(payload: ReportExportRequest): Promise<ReportMergeResult> {
    try {
      const res = await client.post('/reports/export', payload, {
        responseType: 'blob',
        timeout: 300_000,
      });

      const fallback = `bao-cao-tong-hop-${new Date().toISOString().slice(0, 10)}.docx`;
      return {
        blob: res.data as Blob,
        filename: filenameFromDisposition(res.headers['content-disposition'], fallback),
      };
    } catch (err) {
      throw await readBlobError(err);
    }
  }
}

/* ======================================================================
 * QUAN TRI — quan ly mau bao cao cua So
 * Hop dong API day du: xem docs/api-admin-templates.md
 * ====================================================================== */

export class AdminApiService {
  /** POST /auth/login — tra ve token va thong tin nguoi dung. */
  static async login(username: string, password: string): Promise<LoginResponse> {
    try {
      const { data } = await client.post<LoginResponse>('/auth/login', { username, password });
      return data;
    } catch (err) {
      throw toError(err);
    }
  }

  /** GET /auth/me — kiem tra token con hieu luc. */
  static async me(): Promise<AdminUser> {
    try {
      const { data } = await client.get<AdminUser>('/auth/me');
      return data;
    } catch (err) {
      throw toError(err);
    }
  }

  /** GET /admin/templates */
  static async listTemplates(): Promise<ReportTemplate[]> {
    try {
      const { data } = await client.get<ReportTemplate[] | { items: ReportTemplate[] }>(
        '/admin/templates'
      );
      // Chap nhan ca mang tran lan dang boc trong `items`.
      return Array.isArray(data) ? data : data.items;
    } catch (err) {
      throw toError(err);
    }
  }

  /** POST /admin/templates */
  static async createTemplate(input: ReportTemplateInput): Promise<ReportTemplate> {
    try {
      const { data } = await client.post<ReportTemplate>('/admin/templates', input);
      return data;
    } catch (err) {
      throw toError(err);
    }
  }

  /** PUT /admin/templates/{id} */
  static async updateTemplate(id: string, input: ReportTemplateInput): Promise<ReportTemplate> {
    try {
      const { data } = await client.put<ReportTemplate>(
        `/admin/templates/${encodeURIComponent(id)}`,
        input
      );
      return data;
    } catch (err) {
      throw toError(err);
    }
  }

  /** DELETE /admin/templates/{id} */
  static async deleteTemplate(id: string): Promise<void> {
    try {
      await client.delete(`/admin/templates/${encodeURIComponent(id)}`);
    } catch (err) {
      throw toError(err);
    }
  }

  /**
   * POST /admin/templates/{id}/docx — tai tep .docx khung len cho mot mau.
   * Tra ve thong tin tep da luu.
   */
  static async uploadTemplateDocx(id: string, file: File): Promise<ReportTemplate> {
    try {
      const form = new FormData();
      form.append('file', file, file.name);
      const { data } = await client.post<ReportTemplate>(
        `/admin/templates/${encodeURIComponent(id)}/docx`,
        form,
        { headers: { 'Content-Type': 'multipart/form-data' }, timeout: 120_000 }
      );
      return data;
    } catch (err) {
      throw toError(err);
    }
  }
}

export default TourismApiService;
