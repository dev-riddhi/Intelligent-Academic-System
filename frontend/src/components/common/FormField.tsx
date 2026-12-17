import React from 'react';

export interface FormFieldProps {
  label?: React.ReactNode;
  htmlFor?: string;
  required?: boolean;
  helperText?: React.ReactNode;
  error?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Standard label + control + helper/error stack used by every modal form.
 * Geometry is owned here so fields never drift between features.
 */
export function FormField({
  label,
  htmlFor,
  required = false,
  helperText,
  error,
  children,
  className = '',
  style,
}: FormFieldProps) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
        ...style,
      }}
      className={className}
    >
      {label && (
        <label
          htmlFor={htmlFor}
          className="text-xs font-semibold text-zinc-900 dark:text-white select-none"
        >
          {label}
          {required && (
            <span aria-hidden="true" className="text-rose-600 dark:text-rose-400">
              {' '}
              *
            </span>
          )}
        </label>
      )}

      {children}

      {error ? (
        <span
          role="alert"
          className="text-[11px] font-medium text-rose-600 dark:text-rose-400"
        >
          {error}
        </span>
      ) : helperText ? (
        <span className="text-[11px] text-zinc-500 dark:text-zinc-400">{helperText}</span>
      ) : null}
    </div>
  );
}

export interface FormGridProps {
  /** Column count at md+ breakpoints. Collapses to one column on small screens. */
  columns?: 1 | 2 | 3;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const GRID_CLASS_MAP: Record<1 | 2 | 3, string> = {
  1: '',
  2: 'grid grid-cols-1 md:grid-cols-2',
  3: 'grid grid-cols-1 md:grid-cols-3',
};

/** Parent-controlled field grid. Never add sibling margins to fields. */
export function FormGrid({ columns = 2, children, className = '', style }: FormGridProps) {
  return (
    <div
      style={{
        width: '100%',
        minWidth: 0,
        display: 'grid',
        gridTemplateColumns: columns === 1 ? 'minmax(0, 1fr)' : undefined,
        gap: '16px',
        boxSizing: 'border-box',
        ...style,
      }}
      className={`${GRID_CLASS_MAP[columns]} ${className}`.trim()}
    >
      {children}
    </div>
  );
}

export interface FormStackProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/** Vertical form container with a single parent-owned gap. */
export function FormStack({ children, className = '', style }: FormStackProps) {
  return (
    <div
      style={{
        width: '100%',
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
        boxSizing: 'border-box',
        ...style,
      }}
      className={className}
    >
      {children}
    </div>
  );
}

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
}

export function Checkbox({ label, ...props }: CheckboxProps) {
  return (
    <label
      className="cursor-pointer text-xs font-medium text-zinc-900 dark:text-white"
      style={{ display: 'flex', alignItems: 'center', gap: '8px', minHeight: '36px', minWidth: 0, boxSizing: 'border-box' }}
    >
      <input type="checkbox" style={{ flexShrink: 0 }} {...props} />
      <span>{label}</span>
    </label>
  );
}

export default FormField;
