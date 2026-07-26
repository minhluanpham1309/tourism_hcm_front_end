'use client';

import React from 'react';
import { History, Mic, Search, Square, X } from 'lucide-react';

export const SAMPLE_QUERIES = [
  'Gợi ý điểm du lịch ở Thành phố Hồ Chí Minh',
  'Phường Bến Thành thuộc quận nào',
  'Địa điểm tham quan gần Bến Nghé',
  'Phường Thủ Đức sau sáp nhập tên là gì',
  'Khu du lịch sinh thái ở Cần Giờ',
];

interface SearchFormProps {
  value: string;
  onChange: (v: string) => void;
  onSubmit: (v: string) => void;
  isLoading: boolean;
  /** Ghi am giong noi */
  isRecording: boolean;
  onToggleRecording: () => void;
  micError?: string | null;
  /** Cac cau da hoi trong phien */
  history?: string[];
  onClearHistory?: () => void;
}

export const SearchForm: React.FC<SearchFormProps> = ({
  value,
  onChange,
  onSubmit,
  isLoading,
  isRecording,
  onToggleRecording,
  micError,
  history = [],
  onClearHistory,
}) => {
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Phim tat: "/" de nhay vao o tim kiem
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      const typing = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement;
      if (e.key === '/' && !typing) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(value);
  };

  return (
    <div className="surface-raised animate-fade-up rounded-[28px] p-4 sm:p-6">
      <form onSubmit={submit}>
        <label htmlFor="o-tim-kiem" className="sr-only">
          Câu hỏi của bạn
        </label>
        <div className="group relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-primary-500" />
          <input
            id="o-tim-kiem"
            ref={inputRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Hỏi bất cứ điều gì về du lịch TP. Hồ Chí Minh…"
            autoComplete="off"
            className="h-15 w-full rounded-2xl border border-slate-200 bg-slate-50/70 pl-12 pr-4 text-[1.05rem] text-slate-900 outline-none transition-all placeholder:text-slate-400 focus:border-primary-400 focus:bg-white focus:ring-4 focus:ring-primary-500/12 sm:pr-[9.5rem]"
          />
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label="Xóa nội dung"
              className="absolute right-3 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 sm:right-[8.5rem] sm:flex"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="submit"
            disabled={!value.trim() || isLoading}
            className="brand-gradient absolute right-2 top-1/2 hidden h-11 -translate-y-1/2 items-center gap-2 rounded-xl px-5 text-[0.95rem] font-semibold text-white shadow-[var(--shadow-brand)] transition-all hover:brightness-105 active:scale-[0.98] disabled:opacity-40 disabled:active:scale-100 sm:inline-flex"
          >
            {isLoading ? (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            Tìm kiếm
          </button>
        </div>

        {/* Nut tim kiem rieng tren mobile */}
        <button
          type="submit"
          disabled={!value.trim() || isLoading}
          className="brand-gradient mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl font-semibold text-white shadow-[var(--shadow-brand)] disabled:opacity-40 sm:hidden"
        >
          {isLoading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
          ) : (
            <Search className="h-4 w-4" />
          )}
          Tìm kiếm
        </button>
      </form>

      {/* Tim bang giong noi */}
      <div className="mt-4 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={onToggleRecording}
          disabled={isLoading && !isRecording}
          aria-pressed={isRecording}
          className={`inline-flex h-12 items-center justify-center gap-2.5 rounded-full px-6 text-[0.95rem] font-semibold transition-all active:scale-[0.98] disabled:opacity-40 ${
            isRecording
              ? 'animate-pulse-ring bg-rose-600 text-white'
              : 'border border-slate-200 bg-white text-slate-700 shadow-[var(--shadow-xs)] hover:border-primary-300 hover:bg-primary-50 hover:text-primary-700'
          }`}
        >
          {isRecording ? (
            <>
              <Square className="h-4 w-4 fill-white" />
              Đang nghe… bấm để dừng
            </>
          ) : (
            <>
              <Mic className="h-5 w-5" />
              Nói để tìm kiếm
            </>
          )}
        </button>
        {isRecording && (
          <p className="text-sm font-medium text-rose-600">
            Hãy nói câu hỏi, ví dụ: “Gợi ý điểm du lịch ở Đồng Nai”
          </p>
        )}
        {micError && <p className="max-w-md text-center text-sm text-rose-600">{micError}</p>}
      </div>

      {/* Goi y cau hoi mau */}
      <div className="mt-5 border-t border-slate-100 pt-5">
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
          Gợi ý câu hỏi
        </p>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_QUERIES.map((q) => (
            <button key={q} type="button" className="chip" onClick={() => { onChange(q); onSubmit(q); }}>
              <Search className="h-3.5 w-3.5 shrink-0 opacity-60" />
              {q}
            </button>
          ))}
        </div>
      </div>

      {/* Lich su trong phien */}
      {history.length > 0 && (
        <div className="mt-4 border-t border-slate-100 pt-4">
          <div className="mb-2.5 flex items-center justify-between">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <History className="h-3.5 w-3.5" /> Đã tìm gần đây
            </p>
            {onClearHistory && (
              <button
                type="button"
                onClick={onClearHistory}
                className="text-xs font-medium text-slate-400 hover:text-slate-600"
              >
                Xóa lịch sử
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {history.map((q) => (
              <button
                key={q}
                type="button"
                className="chip chip-sm"
                onClick={() => { onChange(q); onSubmit(q); }}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
