import React from 'react';
import { Loader2 } from 'lucide-react';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'success'
  | 'warning';

export type ButtonSize = 'sm' | 'md' | 'lg' | 'icon-sm' | 'icon' | 'icon-lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  isLoading?: boolean;
  fullWidth?: boolean;
}

const HEIGHT_MAP: Record<ButtonSize, string> = {
  sm: '28px',
  md: '34px',
  lg: '40px',
  'icon-sm': '28px',
  icon: '34px',
  'icon-lg': '40px',
};

const WIDTH_MAP: Partial<Record<ButtonSize, string>> = {
  'icon-sm': '28px',
  icon: '34px',
  'icon-lg': '40px',
};

const PADDING_MAP: Record<ButtonSize, string> = {
  sm: '0 10px',
  md: '0 14px',
  lg: '0 18px',
  'icon-sm': '0',
  icon: '0',
  'icon-lg': '0',
};

const FONT_SIZE_MAP: Record<ButtonSize, string> = {
  sm: 'text-xs',
  md: 'text-xs',
  lg: 'text-sm',
  'icon-sm': 'text-xs',
  icon: 'text-sm',
  'icon-lg': 'text-base',
};

const VARIANT_CLASS_MAP: Record<ButtonVariant, string> = {
  primary:
    'bg-zinc-950 text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 shadow-none border border-transparent',
  secondary:
    'bg-zinc-100 text-zinc-900 hover:bg-zinc-200 border border-zinc-200 dark:bg-white/10 dark:text-white dark:border-white/15 dark:hover:bg-white/15',
  outline:
    'bg-transparent text-zinc-900 hover:bg-zinc-100 border border-zinc-300 dark:text-white dark:border-white/20 dark:hover:bg-white/10',
  ghost:
    'bg-transparent text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-300 dark:hover:bg-white/10 dark:hover:text-white border border-transparent',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 dark:bg-rose-700 dark:hover:bg-rose-600 border border-rose-600 dark:border-rose-700',
  success:
    'bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-700 dark:hover:bg-emerald-600 border border-emerald-600 dark:border-emerald-700',
  warning:
    'bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-700 dark:hover:bg-amber-600 border border-amber-600 dark:border-amber-700',
};

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      leftIcon,
      rightIcon,
      isLoading = false,
      fullWidth = false,
      disabled = false,
      children,
      className = '',
      style,
      type = 'button',
      ...props
    },
    ref
  ) => {
    const isActuallyDisabled = disabled || isLoading;

    return (
      <button
        ref={ref}
        type={type}
        disabled={isActuallyDisabled}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: size === 'sm' ? '6px' : '8px',
          boxSizing: 'border-box',
          height: HEIGHT_MAP[size],
          width: fullWidth ? '100%' : WIDTH_MAP[size] || 'auto',
          minWidth: WIDTH_MAP[size] || undefined,
          padding: PADDING_MAP[size],
          cursor: isActuallyDisabled ? 'not-allowed' : 'pointer',
          userSelect: 'none',
          flexShrink: 0,
          ...style,
        }}
        className={`
          font-medium font-sans rounded select-none outline-none
          transition-colors duration-150
          focus-visible:ring-1 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100
          disabled:opacity-45 disabled:pointer-events-none
          ${FONT_SIZE_MAP[size]}
          ${VARIANT_CLASS_MAP[variant]}
          ${className}
        `.trim()}
        {...props}
      >
        {isLoading ? (
          <Loader2
            className="animate-spin"
            style={{
              width: size === 'sm' ? '12px' : '14px',
              height: size === 'sm' ? '12px' : '14px',
              flexShrink: 0,
            }}
          />
        ) : leftIcon ? (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {leftIcon}
          </span>
        ) : null}
        {children && <span style={{ minWidth: 0 }}>{children}</span>}
        {!isLoading && rightIcon && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {rightIcon}
          </span>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
