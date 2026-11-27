import React, { useState } from 'react';
import { Eye, EyeOff, Search, X } from 'lucide-react';

export type InputSize = 'sm' | 'md' | 'lg';

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  inputSize?: InputSize;
  fullWidth?: boolean;
  showPasswordToggle?: boolean;
}

const HEIGHT_MAP: Record<InputSize, string> = {
  sm: '28px',
  md: '34px',
  lg: '40px',
};

const FONT_SIZE_MAP: Record<InputSize, string> = {
  sm: 'text-xs',
  md: 'text-xs',
  lg: 'text-sm',
};

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      helperText,
      leftIcon,
      rightIcon,
      inputSize = 'md',
      fullWidth = true,
      disabled = false,
      showPasswordToggle = true,
      type,
      className = '',
      style,
      id,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = useState(false);
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    const isPassword = type === 'password' && showPasswordToggle;
    const effectiveType = isPassword && showPassword ? 'text' : type;

    const resolvedRightNode =
      rightIcon ??
      (isPassword ? (
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          disabled={disabled}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          title={showPassword ? 'Hide password' : 'Show password'}
          className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors cursor-pointer bg-transparent border-none"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2px',
            flexShrink: 0,
            boxSizing: 'border-box',
          }}
        >
          {showPassword ? (
            <EyeOff style={{ width: '14px', height: '14px', flexShrink: 0 }} />
          ) : (
            <Eye style={{ width: '14px', height: '14px', flexShrink: 0 }} />
          )}
        </button>
      ) : null);

    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '5px',
          width: fullWidth ? '100%' : 'auto',
          minWidth: 0,
          boxSizing: 'border-box',
        }}
      >
        {label && (
          <label
            htmlFor={inputId}
            className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 select-none"
          >
            {label}
          </label>
        )}

        <div
          style={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            width: '100%',
            minWidth: 0,
            boxSizing: 'border-box',
          }}
        >
          {leftIcon && (
            <div
              style={{
                position: 'absolute',
                left: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
                color: 'var(--muted-foreground)',
              }}
            >
              {leftIcon}
            </div>
          )}

          <input
            ref={ref}
            id={inputId}
            type={effectiveType}
            disabled={disabled}
            style={{
              height: HEIGHT_MAP[inputSize],
              width: '100%',
              minWidth: 0,
              boxSizing: 'border-box',
              paddingLeft: leftIcon ? '32px' : '12px',
              paddingRight: resolvedRightNode ? '34px' : '12px',
              ...style,
            }}
            className={`
              rounded border bg-white dark:bg-black font-sans
              text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500
              transition-colors duration-150 outline-none
              ${FONT_SIZE_MAP[inputSize]}
              ${
                error
                  ? 'border-rose-500 focus:border-rose-600 focus:ring-1 focus:ring-rose-500'
                  : 'border-zinc-300 dark:border-white/15 focus:border-zinc-900 dark:focus:border-white focus:ring-1 focus:ring-zinc-900 dark:focus:ring-white'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed bg-zinc-50 dark:bg-white/5' : ''}
              ${className}
            `.trim()}
            {...props}
          />

          {resolvedRightNode && (
            <div
              style={{
                position: 'absolute',
                right: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {resolvedRightNode}
            </div>
          )}
        </div>

        {error ? (
          <span className="text-[11px] font-medium text-rose-600 dark:text-rose-400 font-sans">
            {error}
          </span>
        ) : helperText ? (
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-sans">
            {helperText}
          </span>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';

export interface SearchInputProps extends Omit<InputProps, 'leftIcon' | 'rightIcon'> {
  onClear?: () => void;
}

export const SearchInput = React.forwardRef<HTMLInputElement, SearchInputProps>(
  ({ value, onClear, onChange, inputSize = 'md', placeholder = 'Search records...', ...props }, ref) => {
    const hasValue = Boolean(value && String(value).length > 0);

    return (
      <Input
        ref={ref}
        value={value}
        onChange={onChange}
        inputSize={inputSize}
        placeholder={placeholder}
        leftIcon={
          <Search
            style={{
              width: inputSize === 'sm' ? '13px' : '14px',
              height: inputSize === 'sm' ? '13px' : '14px',
              flexShrink: 0,
            }}
          />
        }
        rightIcon={
          hasValue && onClear ? (
            <button
              type="button"
              onClick={onClear}
              className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors cursor-pointer bg-transparent border-none"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '2px',
                flexShrink: 0,
                boxSizing: 'border-box',
              }}
              title="Clear search"
            >
              <X style={{ width: '13px', height: '13px', flexShrink: 0 }} />
            </button>
          ) : undefined
        }
        {...props}
      />
    );
  }
);

SearchInput.displayName = 'SearchInput';

export default Input;
