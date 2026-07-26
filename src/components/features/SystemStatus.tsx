'use client';

import React from 'react';
import { AlertTriangle, Brain, Database, Network, RefreshCw } from 'lucide-react';
import { useApiStatus } from '@/hooks/useApiStatus';

const Pill: React.FC<{ ok?: boolean; icon: React.ReactNode; label: string }> = ({ ok, icon, label }) => (
  <span
    title={ok ? `${label}: đang hoạt động` : `${label}: không khả dụng`}
    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold ${
      ok
        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
        : 'border-slate-200 bg-slate-50 text-slate-400'
    }`}
  >
    <span className={`h-1.5 w-1.5 rounded-full ${ok ? 'bg-emerald-500' : 'bg-slate-300'}`} />
    {icon}
    {label}
  </span>
);

/** Hang trang thai dich vu — dat duoi o tim kiem, thong tin phu nen giu that gon. */
export const SystemStatus: React.FC = () => {
  const { health, stats, isLoading, error, refetch } = useApiStatus();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 py-2 text-xs text-slate-400">
        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-slate-200 border-t-primary-500" />
        Đang kiểm tra dịch vụ…
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-wrap items-center justify-center gap-3 py-2">
        <span className="inline-flex items-center gap-1.5 text-sm font-medium text-rose-600">
          <AlertTriangle className="h-4 w-4" /> Không kết nối được máy chủ
        </span>
        <button
          onClick={refetch}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-primary-600"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Thử lại
        </button>
      </div>
    );
  }

  const totalNodes = stats?.database_stats?.total_nodes;

  return (
    <div className="flex flex-wrap items-center justify-center gap-2 py-1">
      <Pill ok={health?.kg_service} icon={<Network className="h-3.5 w-3.5" />} label="Knowledge Graph" />
      <Pill ok={health?.vector_service} icon={<Database className="h-3.5 w-3.5" />} label="Vector Search" />
      <Pill ok={health?.intent_service} icon={<Brain className="h-3.5 w-3.5" />} label="PhoBERT Intent" />
      {typeof totalNodes === 'number' && (
        <span className="inline-flex items-center rounded-full border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-700">
          {totalNodes.toLocaleString('vi-VN')} nút dữ liệu
        </span>
      )}
      <button
        onClick={refetch}
        title="Làm mới trạng thái"
        aria-label="Làm mới trạng thái hệ thống"
        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-primary-600"
      >
        <RefreshCw className="h-3.5 w-3.5" />
      </button>
    </div>
  );
};
