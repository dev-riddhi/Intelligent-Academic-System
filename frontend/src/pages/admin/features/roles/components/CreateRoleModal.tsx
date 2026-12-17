import { useState } from 'react';
import { Modal, MultiSelect, Input, FormStack, FormField, ModalFooter } from '@/components/common';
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
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Role"
      footer={
        <ModalFooter
          formId="create-role-form"
          onCancel={onClose}
          submitLabel="Create Role"
          submittingLabel="Creating..."
          isSubmitting={isSaving}
        />
      }
    >
      <form id="create-role-form" onSubmit={handleSubmit}>
        <FormStack>
          <FormField label="Role Name" htmlFor="role-name" required>
            <Input
              id="role-name"
              required
              placeholder="e.g. Exam Coordinator"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </FormField>
          <FormField label="Description" htmlFor="role-description">
            <Input
              id="role-description"
              placeholder="Optional description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </FormField>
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
        </FormStack>
      </form>
    </Modal>
  );
}
