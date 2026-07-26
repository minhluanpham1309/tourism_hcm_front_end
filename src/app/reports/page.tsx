'use client';

import React from 'react';
import { FileStack } from 'lucide-react';
import { Layout } from '@/components/layout';
import { ReportWorkspace } from '@/components/features';

export default function ReportsPage() {
  return (
    <Layout>
      <section className="hero-surface hero-grid relative overflow-hidden border-b border-slate-200/70">
        <div className="relative z-10 mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start gap-4 sm:flex-row">
            <span className="brand-gradient mt-1 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-[var(--shadow-brand)]">
              <FileStack className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
                Đồng bộ báo cáo cơ sở du lịch
              </h1>
              <p className="mt-1.5 max-w-2xl text-slate-600">
                Nhận báo cáo rời từ nhiều cơ sở dưới dạng Excel, Word hoặc PDF, trích xuất nội dung và
                gộp thành một tệp Word tổng hợp theo mẫu chung.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <ReportWorkspace />
      </section>
    </Layout>
  );
}
