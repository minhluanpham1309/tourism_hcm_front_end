import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { TourismApiService } from '@/lib/api';
import {
  ReportFileEntry,
  ReportMergeResult,
  ReportMeta,
  ReportPreview,
  ReportSectionEdit,
} from '@/types/report';

/**
 * Luong dung bao cao hai buoc:
 *   1. preview()  — gui tep len, nhan ve ban nhap JSON de nguoi dung xem
 *   2. sua tieu de muc / bo muc thua ngay tren ban xem truoc
 *   3. exportDocx() — dung tep .docx tu ban nhap da chinh
 *
 * Ban xem truoc bi danh dau "loi thoi" khi danh sach tep thay doi, vi luc do
 * noi dung trich xuat khong con khop nua. Rieng thong tin bao cao (meta) thi
 * khong: trang bia trong preview render truc tiep tu form nen luon dung.
 */
export function useReportBuilder() {
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [preview, setPreview] = useState<ReportPreview | null>(null);
  const [edits, setEdits] = useState<Record<string, ReportSectionEdit>>({});
  const [isStale, setIsStale] = useState(false);

  const [result, setResult] = useState<(ReportMergeResult & { url: string }) | null>(null);
  const urlRef = useRef<string | null>(null);

  const revoke = useCallback(() => {
    if (urlRef.current) {
      URL.revokeObjectURL(urlRef.current);
      urlRef.current = null;
    }
  }, []);

  // Tranh ro ri object URL khi roi trang
  useEffect(() => revoke, [revoke]);

  /* -------------------- Buoc 1: xem truoc -------------------- */

  const runPreview = useCallback(
    async (entries: ReportFileEntry[], meta: ReportMeta, templateId?: string | null) => {
      if (entries.length === 0) {
        setError('Hãy thêm ít nhất một tệp báo cáo.');
        return null;
      }

      setIsPreviewing(true);
      setError(null);
      setProgress(0);
      revoke();
      setResult(null);

      try {
        const data = await TourismApiService.previewReport(entries, meta, setProgress, templateId);
        setPreview(data);
        setEdits(
          Object.fromEntries(
            data.sections.map((sec) => [sec.id, { id: sec.id, title: sec.title, include: true }])
          )
        );
        setIsStale(false);
        return data;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Không tạo được bản xem trước');
        return null;
      } finally {
        setIsPreviewing(false);
      }
    },
    [revoke]
  );

  /* -------------------- Chinh sua tren ban xem truoc -------------------- */

  const setSectionTitle = useCallback((id: string, title: string) => {
    setEdits((prev) => (prev[id] ? { ...prev, [id]: { ...prev[id], title } } : prev));
  }, []);

  const toggleSection = useCallback((id: string) => {
    setEdits((prev) =>
      prev[id] ? { ...prev, [id]: { ...prev[id], include: !prev[id].include } } : prev
    );
  }, []);

  /** Goi khi danh sach tep doi — ban xem truoc hien tai khong con dung nua. */
  const markStale = useCallback(() => {
    setIsStale((wasStale) => wasStale || true);
    revoke();
    setResult(null);
  }, [revoke]);

  const includedSections = useMemo(
    () => Object.values(edits).filter((e) => e.include),
    [edits]
  );

  /* -------------------- Buoc 2: xuat DOCX -------------------- */

  const exportDocx = useCallback(
    async (meta: ReportMeta, templateId?: string | null) => {
      if (!preview) {
        setError('Hãy tạo bản xem trước trước khi xuất tệp.');
        return null;
      }
      if (includedSections.length === 0) {
        setError('Cần giữ lại ít nhất một mục để xuất báo cáo.');
        return null;
      }

      setIsExporting(true);
      setError(null);
      revoke();
      setResult(null);

      try {
        // Giu dung thu tu muc nhu trong ban xem truoc
        const ordered = preview.sections
          .map((sec) => edits[sec.id])
          .filter((e): e is ReportSectionEdit => !!e && e.include)
          .map((e) => ({ ...e, title: e.title.trim() || 'Mục không tên' }));

        const res = await TourismApiService.exportReport({
          draftId: preview.draftId,
          meta,
          sections: ordered,
          templateId: templateId ?? null,
        });
        const url = URL.createObjectURL(res.blob);
        urlRef.current = url;
        setResult({ ...res, url });
        return res;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Xuất tệp báo cáo không thành công');
        return null;
      } finally {
        setIsExporting(false);
      }
    },
    [edits, includedSections.length, preview, revoke]
  );

  const reset = useCallback(() => {
    revoke();
    setPreview(null);
    setEdits({});
    setResult(null);
    setError(null);
    setProgress(0);
    setIsStale(false);
  }, [revoke]);

  return {
    // trang thai
    isPreviewing,
    isExporting,
    progress,
    error,
    preview,
    edits,
    isStale,
    result,
    includedCount: includedSections.length,
    // hanh dong
    runPreview,
    setSectionTitle,
    toggleSection,
    markStale,
    exportDocx,
    reset,
  };
}
