import { adminApi, type AdminRoleItem } from '@/pages/admin/api';
import { useStaffAccess } from '@/pages/employee/provider/StaffAccess';
import { useState } from 'react';
import { Modal, MultiSelect, Input, FormStack, FormField, ModalFooter } from '@/components/common';
import { useDialog } from '@/provider/dialogContext';
import { useRolesContext } from '../provider/RolesContext';

interface CreateRoleModalProps {
  role?: AdminRoleItem;
  isOpen: boolean;
  onClose: () => void;
}

export function CreateRoleModal({ isOpen, onClose, role }: CreateRoleModalProps) {
  const { alert: alertDialog } = useDialog();
  const { can } = useStaffAccess();
  const { permissions, createRole, refresh } = useRolesContext();
  const [name, setName] = useState(role?.name ?? '');
  const [description, setDescription] = useState(role?.description ?? '');
  const [salary, setSalary] = useState(String(role?.salary ?? 0));
  const [permissionIds, setPermissionIds] = useState<string[]>(role?.permissions?.map(p => p.id) ?? []);
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      setIsSaving(true);
      const payload = {
        name: name.trim(),
        description: description.trim() || undefined,
        salary: Number(salary) || 0,
        permissionIds,
      };
      if (role) {
        await adminApi.updateRole(role.id, payload);
        await refresh();
      } else {
        await createRole(payload);
      }
      setName('');
      setDescription('');
      setPermissionIds([]);
      onClose();
    } catch (err: any) {
      await alertDialog({
        title: 'Could not save role',
        message: err.message || 'Could not save role.',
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
      title={role ? 'Edit role' : 'Create role'}
      footer={
        <ModalFooter
          formId="create-role-form"
          onCancel={onClose}
          submitLabel={role ? 'Edit role' : 'Create role'}
          submittingLabel="Saving..."
          isSubmitting={isSaving}
        />
      }
    >
      <form id="create-role-form" onSubmit={handleSubmit}>
        <FormStack>
          <FormField label="Role Name" htmlFor="role-name" required>
            <Input
              id="role-name" disabled={role?.isSystem}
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
          <FormField label="Monthly Role Salary (₹)" htmlFor="role-salary">
            <Input
              id="role-salary"
              type="number"
              min={0}
              step="0.01"
              placeholder="0.00"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
            />
          </FormField>
          <MultiSelect
            label="Permissions (Grouped by Access)"
            grouped
            options={permissions.filter(p => can(p.name)).map((p) => ({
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
