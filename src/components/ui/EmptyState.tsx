import React from 'react';

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  className = '',
}) => (
  <div className={`flex flex-col items-center px-6 py-14 text-center ${className}`}>
    {icon && (
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-50 text-primary-500">
        {icon}
      </div>
    )}
    <p className="text-lg font-semibold text-slate-900">{title}</p>
    {description && <div className="mt-1.5 max-w-md text-sm text-slate-500">{description}</div>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);
