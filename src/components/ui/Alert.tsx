import React from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';

type AlertType = 'info' | 'success' | 'warning' | 'error';

const config: Record<AlertType, { icon: React.ElementType; box: string; icn: string; title: string }> = {
  info: { icon: Info, box: 'bg-sky-50 border-sky-200', icn: 'text-sky-500', title: 'text-sky-900' },
  success: { icon: CheckCircle2, box: 'bg-emerald-50 border-emerald-200', icn: 'text-emerald-500', title: 'text-emerald-900' },
  warning: { icon: AlertTriangle, box: 'bg-amber-50 border-amber-200', icn: 'text-amber-500', title: 'text-amber-900' },
  error: { icon: XCircle, box: 'bg-rose-50 border-rose-200', icn: 'text-rose-500', title: 'text-rose-900' },
};

export interface AlertProps {
  type?: AlertType;
  title?: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const Alert: React.FC<AlertProps> = ({
  type = 'info',
  title,
  children,
  action,
  className = '',
}) => {
  const c = config[type];
  const Icon = c.icon;
  return (
    <div role="alert" className={`flex gap-3 rounded-2xl border p-4 ${c.box} ${className}`}>
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${c.icn}`} />
      <div className="min-w-0 flex-1">
        {title && <p className={`font-semibold ${c.title}`}>{title}</p>}
        {children && <div className="text-sm text-slate-600 [&:not(:first-child)]:mt-0.5">{children}</div>}
      </div>
      {action && <div className="shrink-0 self-center">{action}</div>}
    </div>
  );
};
