import React from 'react';
import { Select as SelectPrimitive } from '@base-ui/react/select';
import { Check, ChevronDown } from 'lucide-react';

export type SelectSize = 'sm' | 'md' | 'lg';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<
    React.SelectHTMLAttributes<HTMLSelectElement>,
    'size' | 'value' | 'defaultValue' | 'onChange'
  > {
  options: SelectOption[];
  selectSize?: SelectSize;
  fullWidth?: boolean;
  /** Label shown when no value is selected; also rendered as a clearable option. */
  placeholder?: string;
  hasError?: boolean;
  value?: string | number | null;
  defaultValue?: string | number | null;
  onChange?: React.ChangeEventHandler<HTMLSelectElement>;
}

const HEIGHT_MAP: Record<SelectSize, string> = {
  sm: '30px',
  md: '36px',
  lg: '40px',
};

const FONT_SIZE_MAP: Record<SelectSize, string> = {
  sm: 'text-xs',
  md: 'text-xs',
  lg: 'text-sm',
};

const PADDING_MAP: Record<SelectSize, string> = {
  sm: '6px 10px',
  md: '8px 14px',
  lg: '8px 16px',
};

const ITEM_CLASS = `
  flex items-center gap-2 w-full rounded outline-none select-none
  text-xs font-medium text-zinc-800 dark:text-zinc-200
  cursor-pointer transition-colors
  data-[highlighted]:bg-zinc-100 dark:data-[highlighted]:bg-white/10
  data-[selected]:font-semibold
  data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed
`.trim();

/**
 * Canonical select/dropdown control.
 *
 * Built on the Base UI select primitive: the popup is portalled so it is not
 * clipped by tables or modals, keyboard navigation and typeahead are handled,
 * and a visually hidden input keeps native form submission + `required`
 * validation working exactly like a `<select>`.
 */
export const Select = React.forwardRef<HTMLButtonElement, SelectProps>(
  (
    {
      options,
      selectSize = 'md',
      fullWidth = true,
      placeholder,
      hasError = false,
      disabled = false,
      className = '',
      style,
      value,
      defaultValue,
      onChange,
      name,
      required,
      id,
      ...props
    },
    ref
  ) => {
    const isControlled = value !== undefined;
    const [uncontrolled, setUncontrolled] = React.useState<string | null>(
      defaultValue == null || defaultValue === '' ? null : String(defaultValue)
    );

    const current = isControlled
      ? value == null || value === ''
        ? null
        : String(value)
      : uncontrolled;

    const labelFor = (selected: unknown) => {
      if (selected == null || selected === '') return placeholder ?? '';
      return options.find((option) => option.value === String(selected))?.label ?? String(selected);
    };

    const emitChange = (next: string | null) => {
      if (!isControlled) {
        setUncontrolled(next);
      }
      const nextValue = next ?? '';
      onChange?.({
        target: { value: nextValue, name: name ?? '' },
        currentTarget: { value: nextValue, name: name ?? '' },
      } as unknown as React.ChangeEvent<HTMLSelectElement>);
    };

    return (
      <SelectPrimitive.Root
        id={id}
        name={name}
        required={required}
        disabled={disabled}
        modal={false}
        value={current}
        onValueChange={(next) => {
          const normalized = next == null || next === '' ? null : String(next);
          if (normalized !== current) emitChange(normalized);
        }}
      >
        <SelectPrimitive.Trigger
          ref={ref}
          className={`
            flex items-center justify-between gap-2 rounded-md border
            bg-zinc-50 dark:bg-zinc-900 font-sans
            text-zinc-900 dark:text-white
            transition-colors duration-150 outline-none cursor-pointer
            ${FONT_SIZE_MAP[selectSize]}
            ${
              hasError
                ? 'border-rose-500 focus:border-rose-600'
                : 'border-zinc-200 dark:border-zinc-800 focus:border-black dark:focus:border-white data-[popup-open]:border-black dark:data-[popup-open]:border-white'
            }
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            ${className}
          `.trim()}
          style={{
            width: fullWidth ? '100%' : 'auto',
            minWidth: 0,
            height: HEIGHT_MAP[selectSize],
            padding: PADDING_MAP[selectSize],
            boxSizing: 'border-box',
            flexShrink: 0,
            ...style,
          }}
          {...(props as unknown as React.ButtonHTMLAttributes<HTMLButtonElement>)}
        >
          <SelectPrimitive.Value
            placeholder={placeholder}
            className="truncate"
            style={{
              minWidth: 0,
              flex: 1,
              textAlign: 'left',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              color: current == null ? 'rgb(161 161 170)' : undefined,
            }}
          >
            {(selected) => labelFor(selected)}
          </SelectPrimitive.Value>
          <SelectPrimitive.Icon
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <ChevronDown
              className="text-zinc-400"
              style={{ width: '14px', height: '14px', flexShrink: 0 }}
            />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Positioner
            side="bottom"
            align="start"
            sideOffset={4}
            alignItemWithTrigger={false}
            className="isolate z-[130] outline-none"
          >
            <SelectPrimitive.Popup
              className="
                rounded-lg border border-zinc-300 dark:border-white/15
                bg-white dark:bg-zinc-950 shadow-xl
                animate-in fade-in-0 zoom-in-95 duration-100
              "
              style={{
                width: 'var(--anchor-width)',
                minWidth: '140px',
                maxWidth: 'calc(100vw - 16px)',
                padding: '4px',
                boxSizing: 'border-box',
              }}
            >
              <SelectPrimitive.List
                style={{
                  maxHeight: '260px',
                  overflowY: 'auto',
                  overflowX: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '2px',
                  minWidth: 0,
                  boxSizing: 'border-box',
                }}
              >
                {placeholder !== undefined && (
                  <SelectPrimitive.Item
                    value={null}
                    className={ITEM_CLASS}
                    style={{
                      height: '30px',
                      padding: '0 8px',
                      boxSizing: 'border-box',
                    }}
                  >
                    <SelectPrimitive.ItemText className="truncate text-zinc-400">
                      {placeholder}
                    </SelectPrimitive.ItemText>
                  </SelectPrimitive.Item>
                )}

                {options.length === 0 && placeholder === undefined && (
                  <div
                    className="text-[11px] text-zinc-500 dark:text-zinc-400"
                    style={{
                      padding: '6px 8px',
                      minWidth: 0,
                      boxSizing: 'border-box',
                    }}
                  >
                    No options available
                  </div>
                )}

                {options.map((option) => (
                  <SelectPrimitive.Item
                    key={option.value}
                    value={option.value}
                    disabled={option.disabled}
                    className={ITEM_CLASS}
                    style={{
                      height: '30px',
                      padding: '0 8px',
                      boxSizing: 'border-box',
                    }}
                  >
                    <SelectPrimitive.ItemText
                      className="truncate"
                      style={{ minWidth: 0, flex: 1, textAlign: 'left' }}
                    >
                      {option.label}
                    </SelectPrimitive.ItemText>
                    <SelectPrimitive.ItemIndicator
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Check style={{ width: '13px', height: '13px', flexShrink: 0 }} />
                    </SelectPrimitive.ItemIndicator>
                  </SelectPrimitive.Item>
                ))}
              </SelectPrimitive.List>
            </SelectPrimitive.Popup>
          </SelectPrimitive.Positioner>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    );
  }
);

Select.displayName = 'Select';

export default Select;
