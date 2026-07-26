import React from 'react';
import { Cpu, Database, Network } from 'lucide-react';

const STACK = [
  { icon: Network, label: 'Neo4j Knowledge Graph' },
  { icon: Database, label: 'ChromaDB Vector Search' },
  { icon: Cpu, label: 'PhoBERT · PhoWhisper' },
];

export const Footer: React.FC = () => (
  <footer className="mt-20 border-t border-slate-200 bg-white/70">
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          {STACK.map(({ icon: Icon, label }) => (
            <span key={label} className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Icon className="h-3.5 w-3.5 text-primary-400" />
              {label}
            </span>
          ))}
        </div>
        <p className="text-xs text-slate-400">
          © {new Date().getFullYear()} RAG Tourism Recommender · Dữ liệu địa giới sau sáp nhập 01/07/2025
        </p>
      </div>
    </div>
  </footer>
);
