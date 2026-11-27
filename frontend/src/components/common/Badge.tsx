import React from 'react';

export type BadgeVariant = 'neutral' | 'success' | 'failure' | 'warning' | 'primary' | 'scholar';
export type BadgeSize = 'sm' | 'md' | 'lg';

export interface BadgeProps {
  variant?: BadgeVariant;
  size?: BadgeSize;
  hasDot?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const HEIGHT_MAP: Record<BadgeSize, string> = {
  sm: '20px',
  md: '24px',
  lg: '28px',
};

const PADDING_MAP: Record<BadgeSize, string> = {
  sm: '0 6px',
  md: '0 8px',
  lg: '0 10px',
};

const FONT_SIZE_MAP: Record<BadgeSize, string> = {
  sm: 'text-[10px]',
  md: 'text-[11px]',
  lg: 'text-xs',
};

const DOT_COLOR_MAP: Record<BadgeVariant, string> = {
  neutral: 'bg-zinc-500 dark:bg-zinc-400',
  success: 'bg-emerald-600 dark:bg-emerald-400',
  failure: 'bg-rose-600 dark:bg-rose-400',
  warning: 'bg-amber-600 dark:bg-amber-400',
  primary: 'bg-zinc-950 dark:bg-white',
  scholar: 'bg-indigo-600 dark:bg-indigo-400',
};

const VARIANT_CLASS_MAP: Record<BadgeVariant, string> = {
  neutral:
    'bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-white/10 dark:text-zinc-300 dark:border-white/15',
  success:
    'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
  failure:
    'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
  warning:
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
  primary:
    'bg-zinc-950 text-white border-zinc-950 dark:bg-white dark:text-zinc-950 dark:border-white',
  scholar:
    'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800/60',
};

export function Badge({
  variant = 'neutral',
  size = 'md',
  hasDot = false,
  icon,
  children,
  className = '',
  style,
}: BadgeProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        boxSizing: 'border-box',
        height: HEIGHT_MAP[size],
        padding: PADDING_MAP[size],
        flexShrink: 0,
        whiteSpace: 'nowrap',
        ...style,
      }}
      className={`
        rounded font-mono font-medium border select-none
        ${FONT_SIZE_MAP[size]}
        ${VARIANT_CLASS_MAP[variant]}
        ${className}
      `.trim()}
    >
      {hasDot && (
        <span
          style={{
            width: size === 'sm' ? '5px' : '6px',
            height: size === 'sm' ? '5px' : '6px',
            borderRadius: '50%',
            display: 'inline-block',
          }}
          className={DOT_COLOR_MAP[variant]}
        />
      )}
      {icon}
      <span>{children}</span>
    </span>
  );
}

export default Badge;
