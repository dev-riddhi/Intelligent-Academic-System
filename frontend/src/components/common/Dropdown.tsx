import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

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
  style?: React.CSSProperties;
}

export function Dropdown({
  trigger,
  items,
  align = 'right',
  width = '200px',
  className = '',
  style,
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
        minWidth: 0,
        boxSizing: 'border-box',
        ...style,
      }}
      className={className}
    >
      <div
        onClick={() => setIsOpen((prev) => !prev)}
        style={{
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          minWidth: 0,
          boxSizing: 'border-box',
        }}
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
            maxHeight: '280px',
            overflowY: 'auto',
            overflowX: 'hidden',
            zIndex: 50,
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            boxSizing: 'border-box',
            padding: '4px',
          }}
          className="academic-surface-elevated rounded-md border border-zinc-200 dark:border-white/15 bg-white dark:bg-[#121212] shadow-lg animate-in fade-in-0 zoom-in-95 duration-100"
        >
          {items.map((item, idx) => {
            if (item.isSeparator) {
              return (
                <div
                  key={idx}
                  className="border-b border-zinc-200 dark:border-white/10"
                  style={{ width: '100%', height: '1px', margin: '2px 0', boxSizing: 'border-box' }}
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
                  minHeight: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '6px 10px',
                  gap: '8px',
                  minWidth: 0,
                  boxSizing: 'border-box',
                  border: 'none',
                  background: 'transparent',
                  textAlign: 'left',
                  cursor: item.disabled ? 'not-allowed' : 'pointer',
                  userSelect: 'none',
                }}
                className={`
                  rounded text-xs font-medium font-sans transition-colors
                  ${
                    item.disabled
                      ? 'opacity-40 cursor-not-allowed'
                      : isDanger
                      ? 'text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30'
                      : isSuccess
                      ? 'text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
                      : 'text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/10'
                  }
                `}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1, overflow: 'hidden' }}>
                  {item.icon && (
                    <span
                      style={{
                        display: 'inline-flex',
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
                  <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500" style={{ flexShrink: 0 }}>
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
  error?: string;
  helperText?: string;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export function Select({
  value,
  onChange,
  options,
  placeholder = 'Select option...',
  label,
  error,
  helperText,
  size = 'md',
  fullWidth = false,
  disabled = false,
  className = '',
  style,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{
    top?: number;
    bottom?: number;
    left: number;
    minWidth: number;
  } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const height = size === 'sm' ? '28px' : size === 'lg' ? '40px' : '34px';
  const triggerPadding = size === 'sm' ? '0 10px' : size === 'lg' ? '0 14px' : '0 12px';

  const updateMenuPosition = () => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < 200 && rect.top > spaceBelow;
    const minWidth = Math.max(rect.width, 140);
    const maxLeft = Math.max(8, window.innerWidth - minWidth - 8);
    setMenuPos({
      top: openUpward ? undefined : rect.bottom + 4,
      bottom: openUpward ? window.innerHeight - rect.top + 4 : undefined,
      left: Math.min(rect.left, maxLeft),
      minWidth,
    });
  };

  useEffect(() => {
    if (!isOpen) {
      setMenuPos(null);
      return;
    }

    updateMenuPosition();

    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        (!menuRef.current || !menuRef.current.contains(target))
      ) {
        setIsOpen(false);
      }
    }
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }
    function handleScrollOrResize(event: Event) {
      if (
        event.type === 'scroll' &&
        menuRef.current &&
        (event.target === menuRef.current || menuRef.current.contains(event.target as Node))
      ) {
        return;
      }
      updateMenuPosition();
    }

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [isOpen]);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        gap: '5px',
        width: fullWidth ? '100%' : 'auto',
        minWidth: 0,
        boxSizing: 'border-box',
        ...style,
      }}
      className={className}
    >
      {label && (
        <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 select-none font-sans">
          {label}
        </span>
      )}

      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        style={{
          height,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          padding: triggerPadding,
          minWidth: 0,
          boxSizing: 'border-box',
          width: '100%',
          cursor: disabled ? 'not-allowed' : 'pointer',
          userSelect: 'none',
        }}
        className={`
          rounded border bg-white dark:bg-black font-sans text-xs
          text-zinc-900 dark:text-white transition-colors duration-150 outline-none
          ${
            error
              ? 'border-rose-500 focus:border-rose-600 focus:ring-1 focus:ring-rose-500'
              : 'border-zinc-300 dark:border-white/15 hover:border-zinc-400 dark:hover:border-white/30 focus:border-zinc-900 dark:focus:border-white focus:ring-1 focus:ring-zinc-900 dark:focus:ring-white'
          }
          ${disabled ? 'opacity-50 cursor-not-allowed bg-zinc-50 dark:bg-white/5' : ''}
        `.trim()}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1, overflow: 'hidden' }}>
          {selectedOption?.icon && (
            <span style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
              {selectedOption.icon}
            </span>
          )}
          <span className={`truncate ${selectedOption ? 'font-medium text-zinc-900 dark:text-white' : 'text-zinc-400 dark:text-zinc-500'}`}>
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

      {isOpen &&
        menuPos &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: 'fixed',
              top: menuPos.top,
              bottom: menuPos.bottom,
              left: menuPos.left,
              minWidth: `${menuPos.minWidth}px`,
              maxHeight: '240px',
              overflowY: 'auto',
              overflowX: 'hidden',
              zIndex: 200,
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
              boxSizing: 'border-box',
              padding: '4px',
            }}
            className="academic-surface-elevated rounded-md border border-zinc-200 dark:border-white/15 bg-white dark:bg-[#121212] shadow-lg animate-in fade-in-0 zoom-in-95 duration-100"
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
                    justifyContent: 'space-between',
                    padding: '6px 10px',
                    gap: '8px',
                    minWidth: 0,
                    boxSizing: 'border-box',
                    border: 'none',
                    textAlign: 'left',
                    cursor: 'pointer',
                  }}
                  className={`
                    rounded text-xs font-sans transition-colors
                    ${
                      isSelected
                        ? 'bg-zinc-100 dark:bg-white/10 font-semibold text-zinc-950 dark:text-white'
                        : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-white/10'
                    }
                  `.trim()}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1, overflow: 'hidden' }}>
                    {opt.icon && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
                        {opt.icon}
                      </span>
                    )}
                    <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1, overflow: 'hidden' }}>
                      <span className="truncate">{opt.label}</span>
                      {opt.description && (
                        <span className="text-[10px] text-zinc-400 dark:text-zinc-500 truncate">
                          {opt.description}
                        </span>
                      )}
                    </div>
                  </div>
                  {isSelected && (
                    <Check
                      style={{ width: '13px', height: '13px', flexShrink: 0 }}
                      className="text-zinc-900 dark:text-white"
                    />
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}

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

export default Dropdown;
