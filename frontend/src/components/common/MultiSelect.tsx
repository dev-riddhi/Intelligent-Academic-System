import { useMemo } from 'react';

export interface MultiSelectOption {
  value: string;
  label: string;
  group?: string;
}

export interface MultiSelectProps {
  label?: string;
  options: MultiSelectOption[];
  selectedValues: string[];
  onChange: (values: string[]) => void;
  grouped?: boolean;
  emptyText?: string;
  maxHeight?: string;
}

export function MultiSelect({
  label,
  options,
  selectedValues,
  onChange,
  grouped = false,
  emptyText = 'No options available.',
  maxHeight = '180px',
}: MultiSelectProps) {
  const toggleValue = (val: string) => {
    if (selectedValues.includes(val)) {
      onChange(selectedValues.filter((v) => v !== val));
    } else {
      onChange([...selectedValues, val]);
    }
  };

  const groupedOptions = useMemo(() => {
    if (!grouped) {
      return [{ group: '', items: options }];
    }
    const map = new Map<string, MultiSelectOption[]>();
    for (const opt of options) {
      const key = opt.group || 'General';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(opt);
    }
    return Array.from(map.entries()).map(([group, items]) => ({ group, items }));
  }, [options, grouped]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
      {label && (
        <label className="text-xs font-semibold text-zinc-900 dark:text-white">
          {label}
        </label>
      )}
      <div
        className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md"
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          padding: '10px 12px',
          maxHeight,
          overflowY: 'auto',
          minWidth: 0,
          boxSizing: 'border-box',
        }}
      >
        {options.length === 0 ? (
          <span className="text-xs text-zinc-400">{emptyText}</span>
        ) : (
          groupedOptions.map(({ group, items }) => (
            <div
              key={group || 'default'}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              {grouped && group && (
                <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  {group}
                </span>
              )}
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '8px',
                  minWidth: 0,
                  boxSizing: 'border-box',
                }}
              >
                {items.map((opt) => {
                  const checked = selectedValues.includes(opt.value);
                  return (
                    <label
                      key={opt.value}
                      className={`text-xs cursor-pointer select-none transition-colors rounded ${
                        checked
                          ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 border border-zinc-900 dark:border-white'
                          : 'text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                      }`}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '4px 10px',
                        boxSizing: 'border-box',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleValue(opt.value)}
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
