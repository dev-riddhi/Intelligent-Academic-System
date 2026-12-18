import { useStaffAccess } from '@/pages/employee/provider/StaffAccess';
import { useState, useEffect, useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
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
  TableLoadingState,
  PageHeader,
  ListToolbar,
  Pagination,
} from '@/components/common';
import { adminApi, type AdminBackupItem } from './api';
import { useDialog } from '@/provider/dialogContext';

const PAGE_SIZE = 10;

export default function AdminBackups() {
  const { can } = useStaffAccess();
  const canWrite = can('backups:write');
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [backups, setBackups] = useState<AdminBackupItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const fetchBackups = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getBackups();
      if (res.data) {
        setBackups(res.data);
      }
    } catch (err) {
      console.error('Failed to load backups:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBackups();
  }, []);

  const handleCreateSnapshot = async () => {
    const isConfirmed = await confirmDialog({
      title: 'Initiate Database Snapshot',
      message: 'Create an immediate full database snapshot?',
      confirmText: 'Create Snapshot',
      cancelText: 'Cancel',
      variant: 'primary',
    });

    if (!isConfirmed) return;

    try {
      setCreating(true);
      await adminApi.createBackup();
      await fetchBackups();
    } catch (err) {
      console.error('Snapshot creation failed:', err);
      await alertDialog({
        title: 'Snapshot Error',
        message: 'Failed to initiate database snapshot.',
        variant: 'danger',
      });
    } finally {
      setCreating(false);
    }
  };

  const filteredBackups = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return backups.filter((b) => {
      const matchesSearch =
        !q ||
        b.id.toLowerCase().includes(q) ||
        (b.type && b.type.toLowerCase().includes(q));
      const matchesStatus =
        statusFilter === 'All' || b.status.toUpperCase() === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [backups, searchTerm, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredBackups.length / PAGE_SIZE));
  const paginatedBackups = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredBackups.slice(start, start + PAGE_SIZE);
  }, [filteredBackups, currentPage]);

  return (
    <>
      <PageHeader
        title="Backups"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={
              creating ? (
                <RefreshCw
                  style={{ width: '14px', height: '14px', flexShrink: 0 }}
                  className="animate-spin"
                />
              ) : (
                <RefreshCw style={{ width: '14px', height: '14px', flexShrink: 0 }} />
              )
            }
            onClick={handleCreateSnapshot}
            disabled={!canWrite || creating}
          >
            {creating ? 'Creating...' : 'Create Snapshot'}
          </Button>
        }
      />

      <ListToolbar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search snapshot ID or type..."
        filters={[
          {
            value: statusFilter,
            onChange: setStatusFilter,
            ariaLabel: 'Filter by backup status',
            minWidth: '140px',
            options: [
              { value: 'All', label: 'All Statuses' },
              { value: 'VERIFIED', label: 'Verified' },
            ],
          },
        ]}
      />

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="680px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '140px', padding: '12px 16px' }}>Snapshot ID</TableHead>
                  <TableHead style={{ width: '170px', padding: '12px 12px' }}>Timestamp</TableHead>
                  <TableHead style={{ width: '100px', padding: '12px 12px' }}>Size</TableHead>
                  <TableHead style={{ minWidth: '140px', padding: '12px 12px' }}>Type</TableHead>
                  <TableHead align="right" style={{ width: '100px', padding: '12px 16px' }}>
                    Status
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={5} message="Loading snapshots..." />
                ) : paginatedBackups.length === 0 ? (
                  <TableEmptyState title="No backup snapshots found" colSpan={5} />
                ) : (
                  paginatedBackups.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell style={{ width: '140px', padding: '12px 16px' }}>
                        <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white truncate block">
                          {s.id}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '170px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400 truncate block">
                          {s.timestamp || s.createdAt
                            ? new Date(s.timestamp || s.createdAt!).toLocaleString()
                            : '—'}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '100px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                          {s.sizeMb
                            ? `${s.sizeMb.toFixed(1)} MB`
                            : s.sizeBytes
                              ? `${(s.sizeBytes / 1048576).toFixed(1)} MB`
                              : '—'}
                        </span>
                      </TableCell>
                      <TableCell style={{ minWidth: '140px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">
                          {s.type ? s.type.replace(/_/g, ' ') : 'Database Snapshot'}
                        </span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '100px', padding: '12px 16px' }}>
                        <Badge
                          variant={s.status.toUpperCase() === 'VERIFIED' ? 'success' : 'neutral'}
                          size="sm"
                          hasDot
                        >
                          {s.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Pagination
        page={currentPage}
        totalPages={totalPages}
        totalItems={filteredBackups.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />
    </>
  );
}
