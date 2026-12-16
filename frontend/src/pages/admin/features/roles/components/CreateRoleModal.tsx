import { useState } from 'react';
import { Button, Modal, MultiSelect } from '@/components/common';
import { useDialog } from '@/provider/dialogContext';
import { useRolesContext } from '../provider/RolesContext';

interface CreateRoleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CreateRoleModal({ isOpen, onClose }: CreateRoleModalProps) {
  const { alert: alertDialog } = useDialog();
  const { permissions, createRole } = useRolesContext();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [permissionIds, setPermissionIds] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      setIsSaving(true);
      await createRole({
        name: name.trim(),
        description: description.trim() || undefined,
        permissionIds,
      });
      setName('');
      setDescription('');
      setPermissionIds([]);
      onClose();
    } catch (err: any) {
      await alertDialog({
        title: 'Role Creation Failed',
        message: err.message || 'Could not create role.',
        variant: 'danger',
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create Role">
      <form
        onSubmit={handleSubmit}
        style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label className="text-xs font-semibold text-zinc-900 dark:text-white">Role Name</label>
          <input
            type="text"
            required
            placeholder="e.g. Exam Coordinator"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
            style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
          />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label className="text-xs font-semibold text-zinc-900 dark:text-white">Description</label>
          <input
            type="text"
            placeholder="Optional description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
            style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
          />
        </div>

        <MultiSelect
          label="Permissions (Grouped by Access)"
          grouped
          options={permissions.map((p) => ({
            value: p.id,
            label: p.name,
            group: (p.name.split(':')[1] || p.module || 'general').toUpperCase(),
          }))}
          selectedValues={permissionIds}
          onChange={setPermissionIds}
          emptyText="No permissions available."
          maxHeight="200px"
        />

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '8px' }}>
          <Button type="button" variant="secondary" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="md" disabled={isSaving}>
            {isSaving ? 'Creating...' : 'Create Role'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
