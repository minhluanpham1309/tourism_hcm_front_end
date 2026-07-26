import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`skeleton ${className}`} aria-hidden="true" />
);

/** Khung cho mot the ket qua dia diem trong luc dang tai. */
export const ResultCardSkeleton: React.FC = () => (
  <div className="surface rounded-2xl p-5">
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0 flex-1">
        <Skeleton className="h-5 w-3/5 rounded-md" />
        <Skeleton className="mt-2.5 h-4 w-2/5 rounded-md" />
      </div>
      <Skeleton className="h-6 w-12 rounded-full" />
    </div>
    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
      <Skeleton className="h-3 w-20 rounded-md" />
      <div className="flex gap-2">
        <Skeleton className="h-9 w-24 rounded-lg" />
        <Skeleton className="h-9 w-24 rounded-lg" />
      </div>
    </div>
  </div>
);
