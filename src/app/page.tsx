'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, FileStack, Keyboard, Sparkles } from 'lucide-react';
import { Layout } from '@/components/layout';
import { SearchForm, SearchResults, SystemStatus } from '@/components/features';
import { useSearch } from '@/hooks/useSearch';
import { useVoiceRecorder } from '@/hooks/useVoiceRecorder';
import { TourismQuery } from '@/types/tourism';

const MAX_HISTORY = 6;

export default function HomePage() {
  const { results, isLoading, error, search, searchByVoice, clearResults } = useSearch();
  const [queryText, setQueryText] = React.useState('');
  const [history, setHistory] = React.useState<string[]>([]);
  const resultsRef = React.useRef<HTMLDivElement>(null);

  const remember = React.useCallback((q: string) => {
    const clean = q.replace('🎤 ', '').trim();
    if (!clean) return;
    setHistory((prev) => [clean, ...prev.filter((p) => p !== clean)].slice(0, MAX_HISTORY));
  }, []);

  const scrollToResults = React.useCallback(() => {
    // Cho React ve xong roi moi cuon
    requestAnimationFrame(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, []);

  const runSearch = React.useCallback(
    async (text: string) => {
      const q = text.trim();
      if (!q || isLoading) return;
      const query: TourismQuery = { text: q, use_vector_search: true };
      remember(q);
      scrollToResults();
      await search(query);
    },
    [isLoading, remember, scrollToResults, search]
  );

  const handleVoiceComplete = React.useCallback(
    async (blob: Blob, filename: string) => {
      scrollToResults();
      const res = await searchByVoice(blob, filename);
      if (res?.query) {
        const clean = res.query.replace('🎤 ', '');
        setQueryText(clean);
        remember(clean);
      }
    },
    [remember, scrollToResults, searchByVoice]
  );

  const { isRecording, micError, toggle } = useVoiceRecorder(handleVoiceComplete);
  const hasOutput = isLoading || !!error || !!results;

  return (
    <Layout>
      {/* ======================= HERO ======================= */}
      <section className="hero-surface hero-grid relative overflow-hidden">
        <div className="relative z-10 mx-auto max-w-4xl px-4 pb-32 pt-14 text-center sm:px-6 sm:pt-20">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-primary-700 shadow-[var(--shadow-xs)]">
            <Sparkles className="h-3.5 w-3.5" />
            Dữ liệu địa giới cập nhật sau sáp nhập 01/07/2025
          </span>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.12] tracking-tight text-slate-900 sm:text-5xl">
            Tìm kiếm và khám phá du lịch{' '}
            <span className="text-brand-gradient">Thành phố Hồ Chí Minh</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-[1.05rem] leading-relaxed text-slate-600">
            Hỏi bằng câu nói tự nhiên hoặc bằng giọng nói. Hệ thống nhận dạng ý định câu hỏi, rồi tra
            cứu trên Knowledge Graph và tìm kiếm ngữ nghĩa để trả về câu trả lời kèm nguồn.
          </p>

          <p className="mt-5 hidden items-center justify-center gap-1.5 text-xs text-slate-400 sm:inline-flex">
            <Keyboard className="h-3.5 w-3.5" />
            Nhấn
            <kbd className="rounded border border-slate-300 bg-white px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
              /
            </kbd>
            để nhảy tới ô tìm kiếm
          </p>
        </div>
      </section>

      {/* =============== O TIM KIEM (noi tren hero) =============== */}
      <section className="relative z-20 mx-auto -mt-24 max-w-3xl px-4 sm:px-6">
        <SearchForm
          value={queryText}
          onChange={setQueryText}
          onSubmit={runSearch}
          isLoading={isLoading}
          isRecording={isRecording}
          onToggleRecording={toggle}
          micError={micError}
          history={history}
          onClearHistory={() => setHistory([])}
        />
        <div className="mt-4">
          <SystemStatus />
        </div>
      </section>

      {/* ======================= KET QUA ======================= */}
      <section
        ref={resultsRef}
        className="mx-auto mt-8 max-w-5xl scroll-mt-24 px-4 sm:px-6 lg:px-8"
        aria-live="polite"
      >
        <SearchResults
          results={results}
          isLoading={isLoading}
          error={error}
          onClear={clearResults}
        />
      </section>

      {/* ============ DIEU HUONG SANG TRANG BAO CAO ============ */}
      {!hasOutput && (
        <section className="mx-auto mt-12 max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/reports"
            className="surface lift group flex flex-col items-start gap-4 rounded-2xl p-6 sm:flex-row sm:items-center"
          >
            <span className="brand-gradient flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-[var(--shadow-brand)]">
              <FileStack className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-bold tracking-tight text-slate-900">
                Đồng bộ báo cáo từ các cơ sở du lịch
              </p>
              <p className="mt-0.5 text-sm text-slate-500">
                Tải lên nhiều tệp Excel, Word hoặc PDF từ các cơ sở, hệ thống trích xuất nội dung và
                xuất ra một tệp báo cáo Word tổng hợp.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-600 transition-transform group-hover:translate-x-0.5">
              Mở công cụ <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </section>
      )}
    </Layout>
  );
}
