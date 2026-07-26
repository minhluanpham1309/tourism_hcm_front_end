'use client';

import React from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Clock,
  Globe,
  Lightbulb,
  ListTree,
  MapPin,
  Navigation,
  Search,
  X,
} from 'lucide-react';
import { SearchResponse, TourismLocation } from '@/types/tourism';
import { Badge, Card, EmptyState, ResultCardSkeleton } from '@/components/ui';
import { IntentDisplay } from './IntentDisplay';

/* ------------------------------------------------------------------ *
 * Phan loai ket qua
 * ------------------------------------------------------------------ */

/** Ket qua "chinh xac" = khop dia gioi trong Knowledge Graph, khong phai suy dien vector. */
export function isExactMatch(loc: TourismLocation): boolean {
  const s = (loc.source || '').toLowerCase();
  if (
    s.startsWith('kg_ward_match') ||
    s.startsWith('kg_search') ||
    s.startsWith('administrative') ||
    s.startsWith('province')
  ) {
    return true;
  }
  return loc.confidence >= 0.7;
}

function confidenceTone(c: number): 'success' | 'warning' | 'neutral' {
  if (c >= 0.85) return 'success';
  if (c >= 0.6) return 'warning';
  return 'neutral';
}

function prettySource(source: string) {
  return (source || '').split('_').join(' ');
}

/* ------------------------------------------------------------------ *
 * The dia diem
 * ------------------------------------------------------------------ */

const LocationCard: React.FC<{ loc: TourismLocation; index: number }> = ({ loc, index }) => {
  const place = [loc.ward, loc.province].filter(Boolean).join(', ') || 'TP. Hồ Chí Minh';
  const hasCoords = loc.lat != null && loc.lng != null;

  return (
    <Card
      interactive
      className="animate-fade-up flex flex-col p-5"
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg font-bold leading-snug tracking-tight text-slate-900">{loc.name}</h3>
          <p className="mt-1.5 inline-flex items-start gap-1.5 text-sm text-slate-500">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" />
            <span className="line-clamp-2">{place}</span>
          </p>
        </div>
        <Badge tone={confidenceTone(loc.confidence)} className="shrink-0">
          {(loc.confidence * 100).toFixed(0)}%
        </Badge>
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <span
          title={`Nguồn dữ liệu: ${prettySource(loc.source)}`}
          className="truncate text-[11px] font-medium uppercase tracking-wider text-slate-400"
        >
          {prettySource(loc.source)}
        </span>
        <div className="flex gap-2">
          {hasCoords && (
            <a
              href={`https://www.google.com/maps?q=${loc.lat},${loc.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="brand-gradient inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-sm font-semibold text-white transition-all hover:brightness-105 active:scale-[0.98]"
            >
              <Navigation className="h-3.5 w-3.5" /> Bản đồ
            </a>
          )}
          <a
            href={`https://www.google.com/search?q=${encodeURIComponent(`${loc.name} ${loc.province || ''}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 text-sm font-semibold text-slate-600 transition-all hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700 active:scale-[0.98]"
          >
            <Globe className="h-3.5 w-3.5" /> Tìm hiểu
          </a>
        </div>
      </div>
    </Card>
  );
};

/* ------------------------------------------------------------------ *
 * Panel tra loi hanh chinh (ket qua dang cay)
 * ------------------------------------------------------------------ */

type AdminBlock =
  | { kind: 'old_names'; ward: string; items: string[] }
  | { kind: 'lines'; lines: { name: string; ward?: string; province?: string; idx: number }[] };

function buildAdminBlocks(results: TourismLocation[]): AdminBlock[] {
  const blocks: AdminBlock[] = [];
  results.forEach((r, i) => {
    if (r.name.startsWith('Trước đây gồm:')) {
      const items = r.name
        .replace('Trước đây gồm:', '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      blocks.push({ kind: 'old_names', ward: r.ward || '', items });
    } else {
      const last = blocks[blocks.length - 1];
      const line = { name: r.name, ward: r.ward, province: r.province, idx: i };
      if (last?.kind === 'lines') last.lines.push(line);
      else blocks.push({ kind: 'lines', lines: [line] });
    }
  });
  return blocks;
}

const isTreeLine = (name: string) =>
  name.startsWith('├') || name.startsWith('└') || name.startsWith('│') || name.startsWith(' ');

const AdministrativeAnswer: React.FC<{ results: TourismLocation[] }> = ({ results }) => {
  const blocks = React.useMemo(() => buildAdminBlocks(results), [results]);

  return (
    <Card elevation="raised" className="animate-fade-up p-6">
      <div className="mb-5 flex items-center gap-3">
        <span className="brand-gradient flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-[var(--shadow-brand)]">
          <Building2 className="h-5 w-5" />
        </span>
        <div>
          <p className="font-bold tracking-tight text-slate-900">Địa giới hành chính sau sáp nhập</p>
          <p className="text-sm text-slate-500">Áp dụng từ 01/07/2025</p>
        </div>
      </div>

      <div className="space-y-3">
        {blocks.map((b, bi) =>
          b.kind === 'old_names' ? (
            <div key={bi} className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <ListTree className="h-3.5 w-3.5" />
                {b.items.length} đơn vị trước sáp nhập
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {b.items.map((it, j) => (
                  <span
                    key={j}
                    className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2.5 py-1 text-sm text-slate-600"
                  >
                    {it}
                  </span>
                ))}
              </div>
              {b.ward && (
                <div className="mt-3.5 flex items-center gap-2 border-t border-slate-200 pt-3.5">
                  <ArrowRight className="h-4 w-4 shrink-0 text-primary-500" />
                  <p className="text-[1.02rem] font-bold text-slate-900">{b.ward}</p>
                  <Badge tone="brand">tên mới</Badge>
                </div>
              )}
            </div>
          ) : (
            <div key={bi} className="space-y-1.5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
              {b.lines.map((l) => (
                <p
                  key={l.idx}
                  className={
                    isTreeLine(l.name)
                      ? 'pl-2 font-mono text-sm leading-relaxed text-slate-600'
                      : l.idx === 0
                      ? 'text-[1.02rem] font-bold leading-relaxed text-slate-900'
                      : 'text-[1.02rem] leading-relaxed text-slate-700'
                  }
                >
                  {l.name}
                  {l.idx === 0 && l.province && (
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      {l.ward} · {l.province}
                    </span>
                  )}
                </p>
              ))}
            </div>
          )
        )}
      </div>
    </Card>
  );
};

/* ------------------------------------------------------------------ *
 * Nhom ket qua du lich
 * ------------------------------------------------------------------ */

const ResultGroup: React.FC<{
  icon: React.ReactNode;
  title: string;
  hint: string;
  count: number;
  accent: string;
  items: TourismLocation[];
  offset: number;
}> = ({ icon, title, hint, count, accent, items, offset }) => (
  <section>
    <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
      <p className={`inline-flex items-center gap-2 text-sm font-bold ${accent}`}>
        {icon}
        {title}
        <span className="font-semibold opacity-70">({count})</span>
      </p>
      <span className="text-xs text-slate-400">· {hint}</span>
    </div>
    <div className="grid gap-4 sm:grid-cols-2">
      {items.map((loc, i) => (
        <LocationCard key={`${loc.name}-${i}`} loc={loc} index={offset + i} />
      ))}
    </div>
  </section>
);

/* ------------------------------------------------------------------ *
 * Component chinh
 * ------------------------------------------------------------------ */

export interface SearchResultsProps {
  results: SearchResponse | null;
  isLoading: boolean;
  error: string | null;
  onClear: () => void;
}

export const SearchResults: React.FC<SearchResultsProps> = ({
  results,
  isLoading,
  error,
  onClear,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="surface flex items-center gap-3 rounded-2xl px-5 py-4">
          <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-slate-200 border-t-primary-500" />
          <div>
            <p className="font-semibold text-slate-700">Đang phân tích câu hỏi…</p>
            <p className="text-xs text-slate-400">Nhận dạng thực thể → Phân loại ý định → Truy vấn dữ liệu</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <ResultCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="animate-fade-up border-rose-200 bg-rose-50 p-5">
        <p className="font-bold text-rose-900">Không thực hiện được tìm kiếm</p>
        <p className="mt-1 text-sm text-rose-700">{error}</p>
        <p className="mt-3 text-xs text-rose-600/80">
          Kiểm tra máy chủ API có đang chạy ở cổng 8000, sau đó thử lại.
        </p>
      </Card>
    );
  }

  if (!results) return null;

  const isAdminResult = results.search_method === 'administrative_focused';
  const exact = results.results.filter(isExactMatch);
  const related = results.results.filter((r) => !isExactMatch(r));
  const cleanQuery = results.query.replace('🎤 ', '');

  return (
    <div className="space-y-5">
      {/* Thanh thong tin truy van */}
      <div className="surface animate-fade-up flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl px-5 py-4">
        <p className="min-w-0 max-w-full truncate font-semibold text-slate-900 sm:max-w-[45%]">
          “{cleanQuery}”
        </p>
        <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
          <MapPin className="h-4 w-4 text-primary-500" />
          <b className="text-slate-900">{results.total}</b> kết quả
        </span>
        {typeof results.processing_time === 'number' && (
          <span className="inline-flex items-center gap-1.5 text-sm text-slate-500">
            <Clock className="h-4 w-4 text-slate-400" />
            {results.processing_time.toFixed(2)}s
          </span>
        )}
        <button
          onClick={onClear}
          className="ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
        >
          <X className="h-3.5 w-3.5" /> Xóa kết quả
        </button>
      </div>

      {results.intent_info && <IntentDisplay intentInfo={results.intent_info} />}

      {isAdminResult && results.results.length > 0 && (
        <AdministrativeAnswer results={results.results} />
      )}

      {!isAdminResult && results.results.length > 0 && (
        <div className="space-y-7">
          {exact.length > 0 && (
            <ResultGroup
              icon={<CheckCircle2 className="h-4 w-4" />}
              title="Kết quả chính xác"
              hint="khớp trực tiếp với dữ liệu địa giới"
              count={exact.length}
              accent="text-emerald-700"
              items={exact}
              offset={0}
            />
          )}
          {related.length > 0 && (
            <ResultGroup
              icon={<Lightbulb className="h-4 w-4" />}
              title="Gợi ý liên quan"
              hint="tìm theo ngữ nghĩa, có thể lệch đôi chút"
              count={related.length}
              accent="text-amber-700"
              items={related}
              offset={exact.length}
            />
          )}
        </div>
      )}

      {results.results.length === 0 && (
        <Card className="animate-fade-up">
          <EmptyState
            icon={<Search className="h-6 w-6" />}
            title="Chưa tìm thấy kết quả nào"
            description="Thử diễn đạt ngắn gọn hơn, nêu rõ tên tỉnh hoặc phường/xã, hoặc chọn một gợi ý câu hỏi phía trên."
          />
        </Card>
      )}
    </div>
  );
};
