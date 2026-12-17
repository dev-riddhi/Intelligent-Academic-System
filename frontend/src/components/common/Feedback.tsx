import type { ReactNode } from 'react';
import { AlertCircle, CheckCircle2, FileQuestion, Loader2 } from 'lucide-react';

export interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ title = 'No records found', description, icon, action }: EmptyStateProps) {
  return (
    <div
      className="text-center"
      style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        gap: '6px', width: '100%', minWidth: 0, padding: '36px 16px', boxSizing: 'border-box',
      }}
    >
      {icon ?? <FileQuestion size={24} className="text-zinc-400 dark:text-zinc-500" />}
      <h4 className="text-xs font-semibold text-zinc-900 dark:text-white">{title}</h4>
      {description && <p className="text-[11px] text-zinc-500 dark:text-zinc-400">{description}</p>}
      {action}
    </div>
  );
}

export function LoadingState({ message, fullPage = false }: { message: string; fullPage?: boolean }) {
  return (
    <div
      role="status"
      className="text-xs text-zinc-500 dark:text-zinc-400"
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
        width: '100%', minWidth: 0, minHeight: fullPage ? '100vh' : undefined,
        padding: '32px 16px', boxSizing: 'border-box',
      }}
    >
      <Loader2 aria-hidden size={16} className="animate-spin" style={{ flexShrink: 0 }} />
      <span>{message}</span>
    </div>
  );
}

export function Notice({ variant, children }: { variant: 'success' | 'error'; children: ReactNode }) {
  const error = variant === 'error';
  const NoticeIcon = error ? AlertCircle : CheckCircle2;
  const colors = error
    ? 'border-rose-200 dark:border-rose-900/50 bg-rose-50 dark:bg-rose-950/25 text-rose-700 dark:text-rose-300'
    : 'border-emerald-500/30 bg-card text-emerald-800 dark:text-emerald-400';

  return (
    <div
      role={error ? 'alert' : 'status'}
      className={`rounded-lg border text-xs font-medium ${colors}`}
      style={{
        display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 14px',
        width: '100%', minWidth: 0, boxSizing: 'border-box',
      }}
    >
      <NoticeIcon aria-hidden size={16} style={{ flexShrink: 0 }} />
      <span style={{ minWidth: 0, overflowWrap: 'anywhere' }}>{children}</span>
    </div>
  );
}
