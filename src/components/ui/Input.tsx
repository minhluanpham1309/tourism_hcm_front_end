import React from 'react';

const fieldBase =
  'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-slate-900 ' +
  'placeholder:text-slate-400 transition-all ' +
  'focus:border-primary-400 focus:ring-4 focus:ring-primary-500/12 focus:outline-none ' +
  'disabled:bg-slate-50 disabled:text-slate-400';

const errorRing = 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/15';

function Field({
  label,
  error,
  helperText,
  htmlFor,
  children,
}: {
  label?: string;
  error?: string;
  helperText?: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-semibold text-slate-700">
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 text-sm text-rose-600">{error}</p>
      ) : helperText ? (
        <p className="mt-1.5 text-sm text-slate-500">{helperText}</p>
      ) : null}
    </div>
  );
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  helperText,
  className = '',
  id,
  ...props
}) => {
  const generated = React.useId();
  const inputId = id || `input-${generated}`;
  return (
    <Field label={label} error={error} helperText={helperText} htmlFor={inputId}>
      <input
        id={inputId}
        aria-invalid={!!error || undefined}
        className={`${fieldBase} ${error ? errorRing : ''} ${className}`}
        {...props}
      />
    </Field>
  );
};

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  error,
  helperText,
  className = '',
  id,
  ...props
}) => {
  const generated = React.useId();
  const inputId = id || `textarea-${generated}`;
  return (
    <Field label={label} error={error} helperText={helperText} htmlFor={inputId}>
      <textarea
        id={inputId}
        aria-invalid={!!error || undefined}
        className={`${fieldBase} ${error ? errorRing : ''} ${className}`}
        {...props}
      />
    </Field>
  );
};

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  helperText,
  className = '',
  id,
  children,
  ...props
}) => {
  const generated = React.useId();
  const inputId = id || `select-${generated}`;
  return (
    <Field label={label} error={error} helperText={helperText} htmlFor={inputId}>
      <select id={inputId} className={`${fieldBase} ${error ? errorRing : ''} ${className}`} {...props}>
        {children}
      </select>
    </Field>
  );
};
