import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';

export interface DropdownMenuItem {
  label: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  variant?: 'default' | 'danger' | 'success';
  disabled?: boolean;
  shortcut?: string;
  isSeparator?: boolean;
}

export interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownMenuItem[];
  align?: 'left' | 'right';
  width?: string;
  className?: string;
}

export function Dropdown({
  trigger,
  items,
  align = 'right',
  width = '200px',
  className = '',
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleEscape);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        display: 'inline-block',
        boxSizing: 'border-box',
      }}
      className={className}
    >
      <div
        onClick={() => setIsOpen((prev) => !prev)}
        style={{ cursor: 'pointer', display: 'inline-flex' }}
      >
        {trigger}
      </div>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            [align === 'right' ? 'right' : 'left']: 0,
            width,
            zIndex: 50,
            display: 'flex',
            flexDirection: 'column',
            boxSizing: 'border-box',
            padding: '4px',
          }}
          className="rounded-lg border border-zinc-200 bg-white shadow-md dark:border-white/15 dark:bg-zinc-950 animate-in fade-in-0 zoom-in-95 duration-100"
        >
          {items.map((item, idx) => {
            if (item.isSeparator) {
              return (
                <div
                  key={idx}
                  className="my-1 border-b border-zinc-200 dark:border-white/10"
                  style={{ width: '100%', height: '1px' }}
                />
              );
            }

            const isDanger = item.variant === 'danger';
            const isSuccess = item.variant === 'success';

            return (
              <button
                key={idx}
                type="button"
                disabled={item.disabled}
                onClick={() => {
                  if (!item.disabled && item.onClick) {
                    item.onClick();
                    setIsOpen(false);
                  }
                }}
                style={{
                  width: '100%',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 8px',
                  gap: '8px',
                  boxSizing: 'border-box',
                  borderRadius: '4px',
                  border: 'none',
                  background: 'transparent',
                  textAlign: 'left',
                  cursor: item.disabled ? 'not-allowed' : 'pointer',
                  userSelect: 'none',
                }}
                className={`
                  text-xs font-medium transition-colors
                  ${
                    item.disabled
                      ? 'opacity-40 cursor-not-allowed'
                      : isDanger
                      ? 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                      : isSuccess
                      ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                      : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/10'
                  }
                `}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                  {item.icon && (
                    <span
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {item.icon}
                    </span>
                  )}
                  <span className="truncate">{item.label}</span>
                </div>
                {item.shortcut && (
                  <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                    {item.shortcut}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
  icon?: React.ReactNode;
  description?: string;
}

export interface SelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
}

export function Select({
  value,
  onChange,
  options,
  placeholder = 'Select option...',
  label,
  size = 'md',
  fullWidth = false,
  disabled = false,
  className = '',
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const height = size === 'sm' ? '28px' : size === 'lg' ? '40px' : '34px';

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        width: fullWidth ? '100%' : 'auto',
        boxSizing: 'border-box',
      }}
      className={className}
    >
      {label && (
        <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 select-none">
          {label}
        </span>
      )}

      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        style={{
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          padding: '0 12px',
          boxSizing: 'border-box',
          width: '100%',
          cursor: disabled ? 'not-allowed' : 'pointer',
          userSelect: 'none',
        }}
        className={`
          rounded border bg-white dark:bg-black font-sans text-xs
          text-zinc-900 dark:text-white transition-colors duration-150 outline-none
          border-zinc-300 dark:border-white/15
          hover:border-zinc-400 dark:hover:border-white/30
          focus:border-zinc-900 dark:focus:border-white
          ${disabled ? 'opacity-50 cursor-not-allowed bg-zinc-50 dark:bg-white/5' : ''}
        `}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
          {selectedOption?.icon}
          <span className={`truncate ${selectedOption ? 'font-medium' : 'text-zinc-400 dark:text-zinc-500'}`}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>
        <ChevronDown
          style={{
            width: '13px',
            height: '13px',
            flexShrink: 0,
            transform: isOpen ? 'rotate(180deg)' : 'none',
            transition: 'transform 150ms ease',
          }}
          className="text-zinc-500 dark:text-zinc-400"
        />
      </button>

      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: 0,
            width: '100%',
            minWidth: '180px',
            maxHeight: '240px',
            overflowY: 'auto',
            zIndex: 50,
            display: 'flex',
            flexDirection: 'column',
            boxSizing: 'border-box',
            padding: '4px',
          }}
          className="rounded-lg border border-zinc-200 bg-white shadow-md dark:border-white/15 dark:bg-zinc-950 animate-in fade-in-0 zoom-in-95 duration-100"
        >
          {options.map((opt) => {
            const isSelected = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                style={{
                  width: '100%',
                  minHeight: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  padding: '6px 8px',
                  gap: '8px',
                  boxSizing: 'border-box',
                  borderRadius: '4px',
                  border: 'none',
                  textAlign: 'left',
                  cursor: 'pointer',
                }}
                className={`
                  text-xs transition-colors
                  ${
                    isSelected
                      ? 'bg-zinc-100 dark:bg-white/10 font-semibold text-zinc-950 dark:text-white'
                      : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-white/5'
                  }
                `}
              >
                {opt.icon}
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                  <span className="truncate">{opt.label}</span>
                  {opt.description && (
                    <span className="text-[10px] text-zinc-400 dark:text-zinc-500 truncate">
                      {opt.description}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Dropdown;
