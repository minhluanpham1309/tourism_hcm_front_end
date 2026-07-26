/** Mau bao cao do So quan ly — dung lam khung cho trang Dong bo bao cao. */

/** Mot muc bat buoc/goi y trong mau. */
export interface TemplateSection {
  id: string;
  title: string;
  /** Muc bat buoc: bao cao thieu muc nay se bi canh bao. */
  required: boolean;
  /** Goi y ngan cho nguoi nhap, hien duoi tieu de muc. */
  hint?: string;
}

/** Gia tri dien san vao form thong tin bao cao. */
export interface TemplateDefaults {
  title: string;
  organization: string;
  period: string;
  notes: string;
}

/** Tep .docx do So tai len, dung lam khung dinh dang khi xuat. */
export interface TemplateDocxFile {
  filename: string;
  size: number;
  uploadedAt: string;
  /** Duong dan tai ve, backend cap. */
  url?: string;
}

export interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  defaults: TemplateDefaults;
  sections: TemplateSection[];
  docxFile: TemplateDocxFile | null;
  /** Chi mot mau duoc dat lam mac dinh tai mot thoi diem. */
  isDefault: boolean;
  /** Mau ngung su dung van giu lai de tra cuu, khong hien khi tao bao cao. */
  isActive: boolean;
  updatedAt: string;
  updatedBy?: string;
}

/** Than yeu cau khi tao/sua — khong gom cac truong do may chu sinh. */
export type ReportTemplateInput = Omit<ReportTemplate, 'id' | 'updatedAt' | 'updatedBy'>;

export interface AdminUser {
  name: string;
  username: string;
  role: string;
}

export interface LoginResponse {
  token: string;
  user: AdminUser;
}

/* ---------------- Tien ich ---------------- */

export function emptyTemplate(): ReportTemplateInput {
  return {
    name: '',
    description: '',
    defaults: { title: '', organization: '', period: '', notes: '' },
    sections: [],
    docxFile: null,
    isDefault: false,
    isActive: true,
  };
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  // Tu ghep thay vi toLocaleString: mot so ban ICU dat gio truoc ngay,
  // khong dung thoi quen doc cua nguoi Viet.
  const p2 = (n: number) => String(n).padStart(2, '0');
  return `${p2(d.getDate())}/${p2(d.getMonth() + 1)}/${d.getFullYear()} ${p2(d.getHours())}:${p2(d.getMinutes())}`;
}
