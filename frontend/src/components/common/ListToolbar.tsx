import React from 'react';
import { SearchInput } from './Input';
import { Select, type SelectOption } from './Select';

export interface ToolbarFilter {
  key?: string;
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  ariaLabel?: string;
  minWidth?: string;
}

export interface ListToolbarProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  searchMaxWidth?: string;
  filters?: ToolbarFilter[];
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Parent-owned list toolbar: search + filters + optional extra actions.
 * Replaces the per-page hand-rolled search box and filter select.
 */
export function ListToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  searchMaxWidth = '320px',
  filters,
  children,
  className = '',
  style,
}: ListToolbarProps) {
  const hasSearch = typeof onSearchChange === 'function';

  return (
    <section
      style={{
        width: '100%',
        minWidth: 0,
        display: 'flex',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        boxSizing: 'border-box',
        ...style,
      }}
      className={className}
    >
      {hasSearch && (
        <div
          style={{
            width: '100%',
            maxWidth: searchMaxWidth,
            minWidth: 0,
            flexShrink: 1,
            boxSizing: 'border-box',
          }}
        >
          <SearchInput
            value={searchValue ?? ''}
            onChange={(event) => onSearchChange?.(event.target.value)}
            onClear={() => onSearchChange?.('')}
            placeholder={searchPlaceholder}
            inputSize="md"
          />
        </div>
      )}

      {filters?.map((filter, index) => (
        <div
          key={filter.key ?? `${filter.ariaLabel ?? 'filter'}-${index}`}
          style={{
            minWidth: filter.minWidth ?? '160px',
            maxWidth: '100%',
            flexShrink: 0,
            boxSizing: 'border-box',
          }}
        >
          <Select
            aria-label={filter.ariaLabel}
            value={filter.value}
            onChange={(event) => filter.onChange(event.target.value)}
            options={filter.options}
            selectSize="md"
            style={{ width: '100%' }}
          />
        </div>
      ))}

      {children}
    </section>
  );
}

export default ListToolbar;
