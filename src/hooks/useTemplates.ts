import { useCallback, useEffect, useRef, useState } from 'react';
import { AdminApiService, EndpointMissingError, NetworkUnreachableError } from '@/lib/api';
import { DEMO_TEMPLATES } from '@/lib/demoTemplates';
import { ReportTemplate, ReportTemplateInput } from '@/types/template';

let demoSeq = 0;
const nextDemoId = () => `tpl_demo_${++demoSeq}`;

/**
 * CRUD mau bao cao.
 *
 * Uu tien goi API that. Khi may chu khong phan hoi, hook tu chuyen sang
 * `isOffline` va lam viec tren du lieu mau trong bo nho — du de thao tac va
 * trinh dien, nhung mat khi tai lai trang. Loi that tu may chu (400/500...)
 * KHONG kich hoat che do nay: chung duoc bao len de nguoi dung biet.
 */
export function useTemplates(enabled: boolean, forceOffline = false) {
  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(forceOffline);
  const offlineRef = useRef(forceOffline);

  const goOffline = useCallback(() => {
    offlineRef.current = true;
    setIsOffline(true);
  }, []);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    if (offlineRef.current) {
      setTemplates(DEMO_TEMPLATES.map((t) => ({ ...t })));
      setIsLoading(false);
      return;
    }

    try {
      setTemplates(await AdminApiService.listTemplates());
    } catch (err) {
      // 404 tren duong dan liet ke nghia la route chua ton tai (khong phai
      // "khong tim thay ban ghi"), nen cung chuyen sang du lieu mau.
      if (err instanceof NetworkUnreachableError || err instanceof EndpointMissingError) {
        goOffline();
        setTemplates(DEMO_TEMPLATES.map((t) => ({ ...t })));
      } else {
        setError(err instanceof Error ? err.message : 'Không tải được danh sách mẫu');
      }
    } finally {
      setIsLoading(false);
    }
  }, [goOffline]);

  useEffect(() => {
    if (enabled) void load();
  }, [enabled, load]);

  /** Chi mot mau duoc dat mac dinh — bo co cua cac mau con lai. */
  const applyDefaultRule = (list: ReportTemplate[], defaultId: string | null) =>
    defaultId ? list.map((t) => ({ ...t, isDefault: t.id === defaultId })) : list;

  const create = useCallback(
    async (input: ReportTemplateInput) => {
      setIsSaving(true);
      setError(null);
      try {
        if (offlineRef.current) {
          const created: ReportTemplate = {
            ...input,
            id: nextDemoId(),
            updatedAt: new Date().toISOString(),
            updatedBy: 'Bạn (demo)',
          };
          setTemplates((prev) => applyDefaultRule([...prev, created], input.isDefault ? created.id : null));
          return created;
        }
        const created = await AdminApiService.createTemplate(input);
        setTemplates((prev) => applyDefaultRule([...prev, created], created.isDefault ? created.id : null));
        return created;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Không tạo được mẫu');
        return null;
      } finally {
        setIsSaving(false);
      }
    },
    []
  );

  const update = useCallback(async (id: string, input: ReportTemplateInput) => {
    setIsSaving(true);
    setError(null);
    try {
      if (offlineRef.current) {
        const updated: ReportTemplate = {
          ...input,
          id,
          updatedAt: new Date().toISOString(),
          updatedBy: 'Bạn (demo)',
        };
        setTemplates((prev) =>
          applyDefaultRule(
            prev.map((t) => (t.id === id ? updated : t)),
            input.isDefault ? id : null
          )
        );
        return updated;
      }
      const updated = await AdminApiService.updateTemplate(id, input);
      setTemplates((prev) =>
        applyDefaultRule(
          prev.map((t) => (t.id === id ? updated : t)),
          updated.isDefault ? id : null
        )
      );
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không lưu được thay đổi');
      return null;
    } finally {
      setIsSaving(false);
    }
  }, []);

  const remove = useCallback(async (id: string) => {
    setIsSaving(true);
    setError(null);
    try {
      if (!offlineRef.current) await AdminApiService.deleteTemplate(id);
      setTemplates((prev) => prev.filter((t) => t.id !== id));
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không xoá được mẫu');
      return false;
    } finally {
      setIsSaving(false);
    }
  }, []);

  /** Nhan ban mot mau, luon tao ra ban nhap chua duoc dat mac dinh. */
  const duplicate = useCallback(
    (source: ReportTemplate) =>
      create({
        name: `${source.name} (bản sao)`,
        description: source.description,
        defaults: { ...source.defaults },
        sections: source.sections.map((s) => ({ ...s })),
        docxFile: source.docxFile ? { ...source.docxFile } : null,
        isDefault: false,
        isActive: source.isActive,
      }),
    [create]
  );

  return {
    templates,
    isLoading,
    isSaving,
    error,
    isOffline,
    reload: load,
    create,
    update,
    remove,
    duplicate,
    clearError: () => setError(null),
  };
}
