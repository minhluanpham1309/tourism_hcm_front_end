import { useCallback, useEffect, useState } from 'react';
import {
  EndpointMissingError,
  NetworkUnreachableError,
  TourismApiService,
} from '@/lib/api';
import { DEMO_TEMPLATES } from '@/lib/demoTemplates';
import { ReportTemplate } from '@/types/template';

/**
 * Danh sach mau bao cao dang ap dung, dung cho trang tong hop bao cao.
 *
 * Khong can dang nhap. Chua co backend thi dung du lieu mau (chi lay cac mau
 * isActive) de nguoi dung van thay va thu duoc luong chon mau.
 */
export function useActiveTemplates() {
  const [templates, setTemplates] = useState<ReportTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      setTemplates(await TourismApiService.listActiveTemplates());
      setIsOffline(false);
    } catch (err) {
      if (err instanceof NetworkUnreachableError || err instanceof EndpointMissingError) {
        setTemplates(DEMO_TEMPLATES.filter((t) => t.isActive).map((t) => ({ ...t })));
        setIsOffline(true);
      } else {
        // Loi that tu may chu: khong co mau nao, nhung trang van dung duoc
        // vi chon mau la tuy chon chu khong bat buoc.
        setTemplates([]);
        setIsOffline(false);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  /** Mau duoc So dat mac dinh, dung lam lua chon ban dau. */
  const defaultTemplate = templates.find((t) => t.isDefault) ?? null;

  return { templates, defaultTemplate, isLoading, isOffline, reload: load };
}
