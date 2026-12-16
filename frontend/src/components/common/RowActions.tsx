import React from 'react';
import { Ellipsis, Pencil, Trash2 } from 'lucide-react';
import { Button } from './Button';
import { Dropdown, type DropdownItem } from './Dropdown';

export interface RowActionsProps {
  onEdit?: () => void;
  onDelete?: () => void;
  editTitle?: string;
  deleteTitle?: string;
  extra?: React.ReactNode;
  /** Supplementary row actions rendered in the shared dropdown menu. */
  menuItems?: DropdownItem[];
  menuTitle?: string;
}

/**
 * Terminal table actions: fixed-size ghost buttons, identical in every list page.
 * Extra actions collapse into the canonical Dropdown menu.
 */
export function RowActions({
  onEdit,
  onDelete,
  editTitle = 'Edit record',
  deleteTitle = 'Delete record',
  extra,
  menuItems,
  menuTitle = 'More actions',
}: RowActionsProps) {
  return (
    <div
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        flexShrink: 0,
        boxSizing: 'border-box',
      }}
    >
      {extra}
      {onEdit && (
        <Button variant="ghost" size="icon-sm" onClick={onEdit} title={editTitle} aria-label={editTitle}>
          <Pencil style={{ width: '14px', height: '14px', flexShrink: 0 }} />
        </Button>
      )}
      {onDelete && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onDelete}
          title={deleteTitle}
          aria-label={deleteTitle}
          className="text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
        >
          <Trash2 style={{ width: '14px', height: '14px', flexShrink: 0 }} />
        </Button>
      )}
      {menuItems && menuItems.length > 0 && (
        <Dropdown
          align="right"
          width="180px"
          ariaLabel={menuTitle}
          triggerClassName="justify-center text-zinc-500 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-white/10 hover:text-zinc-900 dark:hover:text-white"
          triggerStyle={{ width: '28px', height: '28px', padding: 0 }}
          trigger={<Ellipsis style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
          items={menuItems}
        />
      )}
    </div>
  );
}

export default RowActions;
