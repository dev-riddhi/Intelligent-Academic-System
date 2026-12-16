import { useState } from 'react';
import { Plus, Loader2, Trash2 } from 'lucide-react';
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
} from '@/components/common';
import { useDialog } from '@/provider/dialogContext';
import { RolesProvider, useRolesContext } from './provider/RolesContext';
import { CreateRoleModal } from './components/CreateRoleModal';

function AdminRolesContent() {
  const { confirm: confirmDialog } = useDialog();
  const { roles, loading, deleteRole } = useRolesContext();
  const [isCreateOpen, setIsCreateOpen] = useState(false);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
      <section
        className="border-b border-zinc-200 dark:border-zinc-800"
        style={{
          width: '100%',
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          paddingBottom: '16px',
          boxSizing: 'border-box',
        }}
      >
        <h1 className="text-slate-900 dark:text-white font-bold tracking-tight" style={{ fontSize: '24px', lineHeight: 1.2, margin: 0 }}>
          Roles &amp; Permissions
        </h1>
        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
          onClick={() => setIsCreateOpen(true)}
        >
          Create Role
        </Button>
      </section>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="600px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '200px', padding: '12px 16px' }}>Role Name</TableHead>
                  <TableHead style={{ minWidth: '240px', padding: '12px 12px' }}>Permissions</TableHead>
                  <TableHead style={{ width: '110px', padding: '12px 12px' }}>Type</TableHead>
                  <TableHead style={{ width: '100px', padding: '12px 16px', textAlign: 'right' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} style={{ padding: '40px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }} className="text-xs text-zinc-500">
                        <Loader2 className="animate-spin" style={{ width: '16px', height: '16px' }} />
                        <span>Loading roles...</span>
                      </div>
                    </TableCell>
                  </TableRow>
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
                      <TableCell style={{ width: '100px', padding: '12px 16px', textAlign: 'right' }}>
                        {!r.isSystem && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={async () => {
                              const ok = await confirmDialog({
                                title: 'Delete Role',
                                message: `Delete role "${r.name}"?`,
                                confirmText: 'Delete',
                                variant: 'danger',
                              });
                              if (ok) await deleteRole(r.id);
                            }}
                          >
                            <Trash2 style={{ width: '14px', height: '14px' }} />
                          </Button>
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
    </div>
  );
}

export default function AdminRoles() {
  return (
    <RolesProvider>
      <AdminRolesContent />
    </RolesProvider>
  );
}
