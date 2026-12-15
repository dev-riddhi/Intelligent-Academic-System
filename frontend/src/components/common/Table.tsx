import React from 'react';
import { FileQuestion, Loader2 } from 'lucide-react';

export interface TableContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function TableContainer({ children, className = '', style, ...props }: TableContainerProps) {
  return (
    <div
      style={{
        width: '100%',
        overflowX: 'auto',
        boxSizing: 'border-box',
        ...style,
      }}
      className={className}
      {...props}
    >
      {children}
    </div>
  );
}

export interface TableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  minWidth?: string;
  children: React.ReactNode;
}

export function Table({ minWidth = '700px', children, className = '', style, ...props }: TableProps) {
  return (
    <table
      style={{
        width: '100%',
        minWidth,
        borderCollapse: 'collapse',
        textAlign: 'left',
        boxSizing: 'border-box',
        ...style,
      }}
      className={className}
      {...props}
    >
      {children}
    </table>
  );
}

export function TableHeader({ children, className = '', style, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead style={{ boxSizing: 'border-box', ...style }} className={className} {...props}>
      {children}
    </thead>
  );
}

export function TableBody({ children, className = '', style, ...props }: React.HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <tbody style={{ boxSizing: 'border-box', ...style }} className={className} {...props}>
      {children}
    </tbody>
  );
}

export interface TableRowProps extends React.HTMLAttributes<HTMLTableRowElement> {
  isHeader?: boolean;
}

export function TableRow({ isHeader = false, children, className = '', style, ...props }: TableRowProps) {
  return (
    <tr
      style={{
        height: isHeader ? '36px' : '48px',
        boxSizing: 'border-box',
        ...style,
      }}
      className={`
        border-b border-zinc-200 dark:border-white/10
        ${!isHeader ? 'hover:bg-zinc-50 dark:hover:bg-white/5 transition-colors' : ''}
        ${className}
      `.trim()}
      {...props}
    >
      {children}
    </tr>
  );
}

export interface TableHeadProps extends React.ThHTMLAttributes<HTMLTableCellElement> {
  align?: 'left' | 'center' | 'right';
}

export function TableHead({ align = 'left', children, className = '', style, ...props }: TableHeadProps) {
  return (
    <th
      style={{
        padding: '0 14px',
        textAlign: align,
        boxSizing: 'border-box',
        ...style,
      }}
      className={`
        text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 select-none
        ${className}
      `.trim()}
      {...props}
    >
      {children}
    </th>
  );
}

export interface TableCellProps extends React.TdHTMLAttributes<HTMLTableCellElement> {
  align?: 'left' | 'center' | 'right';
}

export function TableCell({ align = 'left', children, className = '', style, ...props }: TableCellProps) {
  return (
    <td
      style={{
        padding: '0 14px',
        textAlign: align,
        verticalAlign: 'middle',
        boxSizing: 'border-box',
        ...style,
      }}
      className={`text-xs text-zinc-900 dark:text-zinc-100 ${className}`.trim()}
      {...props}
    >
      {children}
    </td>
  );
}

export interface TableEmptyStateProps {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  colSpan?: number;
}

export function TableEmptyState({
  title = 'No records found',
  description,
  icon,
  action,
  colSpan = 5,
}: TableEmptyStateProps) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        style={{
          padding: '36px 16px',
          textAlign: 'center',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            maxWidth: '300px',
            margin: '0 auto',
          }}
        >
          {icon || <FileQuestion style={{ width: '24px', height: '24px' }} className="text-zinc-400 dark:text-zinc-500" />}
          <h4 className="text-xs font-semibold text-zinc-900 dark:text-white">{title}</h4>
          {description && <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{description}</p>}
          {action && <div style={{ marginTop: '6px' }}>{action}</div>}
        </div>
      </td>
    </tr>
  );
}

export interface TableLoadingStateProps {
  message?: string;
  colSpan?: number;
}

export function TableLoadingState({
  message = 'Loading records...',
  colSpan = 5,
}: TableLoadingStateProps) {
  return (
    <tr>
      <td
        colSpan={colSpan}
        style={{
          padding: '36px 16px',
          textAlign: 'center',
          boxSizing: 'border-box',
        }}
      >
        <div
          className="text-zinc-500 dark:text-zinc-400 text-xs font-sans"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            boxSizing: 'border-box',
          }}
        >
          <Loader2
            style={{ width: '16px', height: '16px', flexShrink: 0 }}
            className="animate-spin text-zinc-400"
          />
          <span>{message}</span>
        </div>
      </td>
    </tr>
  );
}

export default Table;
