import React from 'react';

interface DivProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

interface CardProps extends DivProps {
  /** Do noi cua the. `raised` dung cho panel chinh, `flat` cho khoi phu. */
  elevation?: 'flat' | 'default' | 'raised';
  interactive?: boolean;
}

export const Card: React.FC<CardProps> = ({
  elevation = 'default',
  interactive = false,
  children,
  className = '',
  ...props
}) => {
  const tone =
    elevation === 'raised' ? 'surface-raised' : elevation === 'flat' ? 'surface-muted' : 'surface';
  return (
    <div
      className={`${tone} ${interactive ? 'lift' : ''} rounded-2xl ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<DivProps> = ({ children, className = '', ...props }) => (
  <div className={`px-6 pt-6 pb-4 ${className}`} {...props}>
    {children}
  </div>
);

export const CardContent: React.FC<DivProps> = ({ children, className = '', ...props }) => (
  <div className={`px-6 pb-6 ${className}`} {...props}>
    {children}
  </div>
);

export const CardFooter: React.FC<DivProps> = ({ children, className = '', ...props }) => (
  <div className={`px-6 py-4 border-t border-slate-100 ${className}`} {...props}>
    {children}
  </div>
);

interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode;
  icon?: React.ReactNode;
  description?: React.ReactNode;
}

export const CardTitle: React.FC<CardTitleProps> = ({
  children,
  icon,
  description,
  className = '',
  ...props
}) => (
  <div className="flex items-start gap-3">
    {icon && (
      <span className="brand-gradient mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-[var(--shadow-brand)]">
        {icon}
      </span>
    )}
    <div className="min-w-0">
      <h3 className={`text-lg font-bold leading-snug tracking-tight text-slate-900 ${className}`} {...props}>
        {children}
      </h3>
      {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
    </div>
  </div>
);
