import { useState } from 'react';
import { Plus } from 'lucide-react';
import {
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
  PageHeader,
  TableLoadingState,
  RowActions,
} from '@/components/common';
import { useDialog } from '@/provider/dialogContext';
import { RolesProvider, useRolesContext } from './provider/RolesContext';
import { CreateRoleModal } from './components/CreateRoleModal';

function AdminRolesContent() {
  const { confirm: confirmDialog } = useDialog();
  const { roles, loading, deleteRole } = useRolesContext();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <>
      <PageHeader
        title="Roles & Permissions"
        actions={
          <Button leftIcon={<Plus size={14} />} onClick={() => setIsCreateOpen(true)}>
            Create Role
          </Button>
        }
      />

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="650px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '200px', padding: '12px 16px' }}>Role Name</TableHead>
                  <TableHead style={{ minWidth: '240px', padding: '12px 12px' }}>Permissions</TableHead>
                  <TableHead style={{ width: '110px', padding: '12px 12px' }}>Type</TableHead>
                  <TableHead align="right" style={{ width: '100px', padding: '12px 16px' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={4} message="Loading roles..." />
                ) : roles.length === 0 ? (
                  <TableEmptyState colSpan={4} title="No roles found" description="Click Create Role to add one." />
                ) : (
                  roles.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell style={{ width: '200px', padding: '12px 16px' }}>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{r.name}</span>
                      </TableCell>
                      <TableCell style={{ minWidth: '240px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate block">
                          {r.permissions && r.permissions.length > 0
                            ? r.permissions.map((p) => p.name).join(', ')
                            : 'No permissions'}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                        <Badge variant="neutral">{r.isSystem ? 'System' : 'Custom'}</Badge>
                      </TableCell>
                      <TableCell align="right" style={{ width: '100px', padding: '12px 16px' }}>
                        {!r.isSystem && (
                          <RowActions
                            deleteTitle="Delete role"
                            onDelete={async () => {
                              const ok = await confirmDialog({
                                title: 'Delete Role',
                                message: `Delete role "${r.name}"?`,
                                confirmText: 'Delete',
                                variant: 'danger',
                              });
                              if (ok) await deleteRole(r.id);
                            }}
                          />
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <CreateRoleModal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
    </>
  );
}

export default function AdminRoles() {
  return (
    <RolesProvider>
      <AdminRolesContent />
    </RolesProvider>
  );
}
