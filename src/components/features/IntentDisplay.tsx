'use client';

import React from 'react';
import { Brain, ChevronDown, Landmark, Sparkles, TreePalm } from 'lucide-react';
import { IntentInfo } from '@/types/tourism';
import { Badge } from '@/components/ui';

const isTourism = (intent: string) => /tourist|recommend|du_lich|tourism/i.test(intent);

function confidenceTone(c: number) {
  if (c >= 0.7) return { tone: 'success' as const, label: 'Độ tin cậy cao' };
  if (c >= 0.4) return { tone: 'warning' as const, label: 'Độ tin cậy trung bình' };
  return { tone: 'danger' as const, label: 'Độ tin cậy thấp' };
}

/** Dai bang gon hien thi ket qua phan loai y dinh cau hoi. */
export const IntentDisplay: React.FC<{ intentInfo: IntentInfo }> = ({ intentInfo }) => {
  const [open, setOpen] = React.useState(false);
  const tourism = isTourism(intentInfo.predicted_intent);
  const Icon = tourism ? TreePalm : Landmark;
  const conf = confidenceTone(intentInfo.confidence);
  const pct = Math.round(intentInfo.confidence * 100);

  const alternatives = intentInfo.all_probabilities
    ? Object.entries(intentInfo.all_probabilities)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 4)
    : [];

  return (
    <div className="surface animate-fade-up overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
            tourism ? 'bg-emerald-50 text-emerald-600' : 'bg-primary-50 text-primary-600'
          }`}
        >
          <Icon className="h-5 w-5" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-2 font-semibold text-slate-900">
            {tourism ? 'Câu hỏi về du lịch' : 'Câu hỏi về địa giới hành chính'}
            <Badge tone={intentInfo.method === 'phobert_transformers' ? 'brand' : 'neutral'}>
              <Brain className="h-3 w-3" />
              {intentInfo.method === 'phobert_transformers' ? 'PhoBERT' : 'Từ khóa'}
            </Badge>
          </p>
          <p className="mt-0.5 truncate text-sm text-slate-500">{intentInfo.description}</p>
        </div>

        {/* Thanh do tin cay */}
        <div className="flex items-center gap-3">
          <div className="hidden w-28 sm:block">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all ${
                  conf.tone === 'success'
                    ? 'bg-emerald-500'
                    : conf.tone === 'warning'
                    ? 'bg-amber-500'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] text-slate-400">{conf.label}</p>
          </div>
          <Badge tone={conf.tone}>{pct}%</Badge>
        </div>

        {alternatives.length > 1 && (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-primary-600"
          >
            Chi tiết
            <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>

      {open && alternatives.length > 0 && (
        <div className="animate-fade-in border-t border-slate-100 bg-slate-50/70 px-5 py-4">
          <p className="mb-2.5 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <Sparkles className="h-3.5 w-3.5" /> Các ý định khác mô hình cân nhắc
          </p>
          <div className="space-y-2">
            {alternatives.map(([intent, prob]) => (
              <div key={intent} className="flex items-center gap-3">
                <span className="w-44 shrink-0 truncate font-mono text-xs text-slate-600">{intent}</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-primary-400" style={{ width: `${prob * 100}%` }} />
                </div>
                <span className="w-12 shrink-0 text-right font-mono text-xs text-slate-500">
                  {(prob * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
