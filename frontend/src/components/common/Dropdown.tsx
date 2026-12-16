import React from 'react';
import { Menu as MenuPrimitive } from '@base-ui/react/menu';
import { Check } from 'lucide-react';

export type DropdownItemVariant = 'default' | 'danger' | 'success';

export interface DropdownActionItem {
  /** Defaults to "item". */
  type?: 'item';
  label: string;
  icon?: React.ReactNode;
  shortcut?: string;
  variant?: DropdownItemVariant;
  disabled?: boolean;
  /** Renders a trailing check mark for radio-style menus. */
  checked?: boolean;
  onClick?: () => void;
}

export interface DropdownLabelItem {
  type: 'label';
  label: string;
}

export interface DropdownSeparatorItem {
  type: 'separator';
}

/** Escape hatch for a non-interactive block (e.g. an identity card) inside the menu. */
export interface DropdownCustomItem {
  type: 'custom';
  content: React.ReactNode;
}

export type DropdownItem =
  | DropdownActionItem
  | DropdownLabelItem
  | DropdownSeparatorItem
  | DropdownCustomItem;

export interface DropdownProps {
  /** Content rendered inside the trigger button. */
  trigger: React.ReactNode;
  items: DropdownItem[];
  align?: 'left' | 'right';
  width?: string;
  triggerClassName?: string;
  triggerStyle?: React.CSSProperties;
  menuClassName?: string;
  ariaLabel?: string;
  disabled?: boolean;
}

const ITEM_BASE_CLASS = `
  flex items-center gap-2 w-full rounded outline-none select-none
  text-xs font-medium transition-colors cursor-pointer
  data-[highlighted]:bg-zinc-100 dark:data-[highlighted]:bg-white/10
  data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed
`.trim();

const ITEM_VARIANT_CLASS: Record<DropdownItemVariant, string> = {
  default: 'text-zinc-800 dark:text-zinc-200',
  danger:
    'text-rose-600 dark:text-rose-400 data-[highlighted]:bg-rose-50 dark:data-[highlighted]:bg-rose-950/40',
  success:
    'text-emerald-600 dark:text-emerald-400 data-[highlighted]:bg-emerald-50 dark:data-[highlighted]:bg-emerald-950/40',
};

/**
 * Canonical dropdown menu for the whole app.
 *
 * Renders the menu in a portal, so it is never clipped by table scroll
 * containers or modal bodies, and delegates keyboard navigation / focus
 * management / collision detection to the Base UI menu primitive.
 */
export function Dropdown({
  trigger,
  items,
  align = 'right',
  width = '200px',
  triggerClassName = '',
  triggerStyle,
  menuClassName = '',
  ariaLabel,
  disabled = false,
}: DropdownProps) {
  return (
    <MenuPrimitive.Root>
      <MenuPrimitive.Trigger
        type="button"
        aria-label={ariaLabel}
        disabled={disabled}
        className={`
          inline-flex items-center gap-2 rounded cursor-pointer outline-none
          text-xs font-medium
          disabled:opacity-50 disabled:cursor-not-allowed
          ${triggerClassName}
        `.trim()}
        style={{
          maxWidth: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
          ...triggerStyle,
        }}
      >
        {trigger}
      </MenuPrimitive.Trigger>

      <MenuPrimitive.Portal>
        <MenuPrimitive.Positioner
          align={align === 'right' ? 'end' : 'start'}
          side="bottom"
          sideOffset={4}
          className="isolate z-[130] outline-none"
        >
          <MenuPrimitive.Popup
            className={`
              rounded-lg border border-zinc-300 dark:border-white/15
              bg-white dark:bg-zinc-950 shadow-xl
              animate-in fade-in-0 zoom-in-95 duration-100
              ${menuClassName}
            `.trim()}
            style={{
              width,
              maxWidth: 'calc(100vw - 16px)',
              maxHeight: '320px',
              overflowY: 'auto',
              overflowX: 'hidden',
              padding: '4px',
              display: 'flex',
              flexDirection: 'column',
              gap: '2px',
              boxSizing: 'border-box',
            }}
          >
            {items.map((item, index) => {
              if (item.type === 'separator') {
                return (
                  <MenuPrimitive.Separator
                    key={`sep-${index}`}
                    className="border-b border-zinc-200 dark:border-white/10"
                    style={{ width: '100%', height: '1px', margin: '4px 0', boxSizing: 'border-box' }}
                  />
                );
              }

              if (item.type === 'label') {
                return (
                  <div
                    key={`label-${index}`}
                    className="text-[10px] font-mono uppercase text-zinc-500 dark:text-zinc-400"
                    style={{
                      width: '100%',
                      padding: '4px 8px',
                      minWidth: 0,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      boxSizing: 'border-box',
                    }}
                  >
                    {item.label}
                  </div>
                );
              }

              if (item.type === 'custom') {
                return (
                  <div
                    key={`custom-${index}`}
                    style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
                  >
                    {item.content}
                  </div>
                );
              }

              const variant = item.variant ?? 'default';

              return (
                <MenuPrimitive.Item
                  key={`item-${index}`}
                  disabled={item.disabled}
                  onClick={item.onClick}
                  className={`${ITEM_BASE_CLASS} ${ITEM_VARIANT_CLASS[variant]}`}
                  style={{
                    width: '100%',
                    minWidth: 0,
                    height: '32px',
                    padding: '0 8px',
                    border: 'none',
                    background: 'transparent',
                    textAlign: 'left',
                    boxSizing: 'border-box',
                  }}
                >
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
                  <span
                    className="truncate"
                    style={{ minWidth: 0, flex: 1, textAlign: 'left' }}
                  >
                    {item.label}
                  </span>
                  {item.checked && (
                    <Check style={{ width: '13px', height: '13px', flexShrink: 0 }} />
                  )}
                  {item.shortcut && !item.checked && (
                    <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                      {item.shortcut}
                    </span>
                  )}
                </MenuPrimitive.Item>
              );
            })}
          </MenuPrimitive.Popup>
        </MenuPrimitive.Positioner>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  );
}

export default Dropdown;
