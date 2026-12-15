import { useState, useEffect, useMemo } from 'react';
import { Plus, Pencil, Trash2, Shield } from 'lucide-react';
import {
  PageHeader,
  Button,
  Badge,
  Card,
  CardContent,
  Table,
  TableContainer,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmptyState,
  TableLoadingState,
  Modal,
  Input,
} from '@/components/common';
import { adminApi, type AdminRoleItem, type AdminPermissionItem } from '../api';
import { useDialog } from '@/provider/dialogContext';

export default function AdminRoles() {
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [roles, setRoles] = useState<AdminRoleItem[]>([]);
  const [permissions, setPermissions] = useState<AdminPermissionItem[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<AdminRoleItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    permissionIds: [] as string[],
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [rolesRes, permsRes] = await Promise.allSettled([
        adminApi.getRoles(),
        adminApi.getPermissions(),
      ]);
      if (rolesRes.status === 'fulfilled' && Array.isArray(rolesRes.value.data)) {
        setRoles(rolesRes.value.data);
      }
      if (permsRes.status === 'fulfilled' && Array.isArray(permsRes.value.data)) {
        setPermissions(permsRes.value.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const groupedPermissions = useMemo(() => {
    const groups: Record<string, AdminPermissionItem[]> = {};
    for (const p of permissions) {
      const mod = p.module || 'general';
      if (!groups[mod]) groups[mod] = [];
      groups[mod].push(p);
    }
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [permissions]);

  const openCreate = () => {
    setEditingRole(null);
    setFormData({ name: '', description: '', permissionIds: [] });
    setIsModalOpen(true);
  };

  const openEdit = (role: AdminRoleItem) => {
    setEditingRole(role);
    const existingIds = (role.rolePermissions || [])
      .map((rp) => rp.permission?.id)
      .filter((id): id is string => Boolean(id));
    setFormData({
      name: role.name,
      description: role.description || '',
      permissionIds: existingIds,
    });
    setIsModalOpen(true);
  };

  const togglePermission = (id: string) => {
    setFormData((prev) => ({
      ...prev,
      permissionIds: prev.permissionIds.includes(id)
        ? prev.permissionIds.filter((item) => item !== id)
        : [...prev.permissionIds, id],
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      if (editingRole) {
        await adminApi.updateRole(editingRole.id, {
          name: formData.name.trim(),
          description: formData.description.trim() || undefined,
          permissionIds: formData.permissionIds,
        });
      } else {
        await adminApi.createRole({
          name: formData.name.trim(),
          description: formData.description.trim() || undefined,
          permissionIds: formData.permissionIds,
        });
      }
      setIsModalOpen(false);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err?.message || 'Unable to save role.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (role: AdminRoleItem) => {
    const confirmed = await confirmDialog({
      title: 'Delete Role',
      message: `Delete role "${role.name}"?`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      await adminApi.deleteRole(role.id);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Delete Failed',
        message: err?.message || 'Unable to delete role.',
        variant: 'danger',
      });
    }
  };

  return (
    <>
      <PageHeader
        title="Roles & Permissions"
        badge={`${roles.length} Roles`}
        badgeVariant="scholar"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            onClick={openCreate}
          >
            Create Role
          </Button>
        }
      />

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="680px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '200px', padding: '12px 16px' }}>Role Name</TableHead>
                  <TableHead style={{ minWidth: '240px', padding: '12px 12px' }}>Description</TableHead>
                  <TableHead style={{ width: '140px', padding: '12px 12px' }}>Permissions</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={4} message="Loading roles..." />
                ) : roles.length === 0 ? (
                  <TableEmptyState colSpan={4} title="No roles configured" />
                ) : (
                  roles.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell style={{ width: '200px', padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
                          <Shield style={{ width: '14px', height: '14px', flexShrink: 0 }} className="text-zinc-400" />
                          <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate">{r.name}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ minWidth: '240px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate block">{r.description || '—'}</span>
                      </TableCell>
                      <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                        <Badge variant="neutral" size="sm">{r.rolePermissions?.length || 0} Keys</Badge>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Button variant="ghost" size="icon-sm" onClick={() => openEdit(r)} title="Edit Role">
                            <Pencil style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleDelete(r)}
                            title="Delete Role"
                            className="text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                          >
                            <Trash2 style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingRole ? `Edit Role — ${editingRole.name}` : 'Create Role'}
        maxWidth="660px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" form="role-builder-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Role'}
            </Button>
          </div>
        }
      >
        <form
          id="role-builder-form"
          onSubmit={handleSave}
          style={{ width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
            <Input
              label="Role Name"
              required
              placeholder="e.g. DEPARTMENT_CHAIR"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <Input
              label="Description"
              placeholder="Role summary..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
            <span className="text-xs font-semibold text-zinc-900 dark:text-white">
              Permissions ({formData.permissionIds.length} selected)
            </span>
            {groupedPermissions.length === 0 ? (
              <span className="text-xs text-zinc-500">No permissions available.</span>
            ) : (
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))',
                  gap: '12px',
                  width: '100%',
                  minWidth: 0,
                  boxSizing: 'border-box',
                }}
              >
                {groupedPermissions.map(([moduleName, perms]) => (
                  <div
                    key={moduleName}
                    className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50"
                    style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}
                  >
                    <span className="text-[11px] font-mono font-bold uppercase text-zinc-700 dark:text-zinc-300 truncate">
                      {moduleName}
                    </span>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0 }}>
                      {perms.map((p) => {
                        const label = p.key || p.code || p.id;
                        return (
                          <label
                            key={p.id}
                            className="cursor-pointer"
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}
                          >
                            <input
                              type="checkbox"
                              checked={formData.permissionIds.includes(p.id)}
                              onChange={() => togglePermission(p.id)}
                              style={{ flexShrink: 0 }}
                            />
                            <span className="text-xs font-mono text-zinc-800 dark:text-zinc-200 truncate" title={p.description || label}>
                              {label}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>
      </Modal>
    </>
  );
}
