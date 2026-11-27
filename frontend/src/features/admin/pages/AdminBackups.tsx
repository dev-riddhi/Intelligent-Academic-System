import { useState, useEffect, useMemo } from 'react';
import { RefreshCw, Loader2, Search } from 'lucide-react';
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
import { adminApi, type AdminBackupItem } from '../api';
import { useDialog } from '@/provider/dialogContext';

const PAGE_SIZE = 10;

export default function AdminBackups() {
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

  const startIndex = filteredBackups.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(currentPage * PAGE_SIZE, filteredBackups.length);

  return (
    <>
      <section
        className="border-b border-zinc-200 dark:border-zinc-800"
        style={{
          width: '100%',
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          paddingBottom: '16px',
          boxSizing: 'border-box',
        }}
      >
        <h1
          className="text-slate-900 dark:text-white font-bold tracking-tight"
          style={{ fontSize: '24px', lineHeight: 1.2, margin: 0 }}
        >
          Backups
        </h1>
        <Button
          variant="primary"
          size="md"
          leftIcon={
            creating ? (
              <Loader2 style={{ width: '14px', height: '14px', flexShrink: 0 }} className="animate-spin" />
            ) : (
              <RefreshCw style={{ width: '14px', height: '14px', flexShrink: 0 }} />
            )
          }
          onClick={handleCreateSnapshot}
          disabled={creating}
        >
          {creating ? 'Creating...' : 'Create Snapshot'}
        </Button>
      </section>

      <section
        style={{
          width: '100%',
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          boxSizing: 'border-box',
        }}
      >
        <div
          className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 focus-within:border-black dark:focus-within:border-white transition-colors"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            width: '100%',
            maxWidth: '320px',
            minWidth: 0,
            height: '36px',
            padding: '8px 14px',
            boxSizing: 'border-box',
          }}
        >
          <Search
            className="text-zinc-400 pointer-events-none"
            style={{ width: '14px', height: '14px', flexShrink: 0 }}
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search snapshot ID or type..."
            className="text-xs text-zinc-900 dark:text-white placeholder-zinc-400 bg-transparent outline-none"
            style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded outline-none cursor-pointer"
          style={{ height: '36px', padding: '6px 12px', minWidth: '140px', boxSizing: 'border-box' }}
        >
          <option value="All">All Statuses</option>
          <option value="VERIFIED">Verified</option>
        </select>
      </section>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="720px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '180px', padding: '12px 16px' }}>Snapshot ID</TableHead>
                  <TableHead style={{ width: '200px', padding: '12px 12px' }}>Timestamp</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Size</TableHead>
                  <TableHead style={{ minWidth: '160px', padding: '12px 12px' }}>Type</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '32px 0',
                          gap: '8px',
                          boxSizing: 'border-box',
                        }}
                        className="text-zinc-500 text-xs"
                      >
                        <Loader2 style={{ width: '16px', height: '16px', flexShrink: 0 }} className="animate-spin text-zinc-400" />
                        <span>Loading snapshots...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : paginatedBackups.length === 0 ? (
                  <TableEmptyState title="No backup snapshots found" colSpan={5} />
                ) : (
                  paginatedBackups.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell style={{ padding: '12px 16px' }}>
                        <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white truncate block">
                          {s.id}
                        </span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400 truncate block">
                          {s.timestamp || s.createdAt
                            ? new Date(s.timestamp || s.createdAt!).toLocaleString()
                            : '—'}
                        </span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                          {s.sizeMb
                            ? `${s.sizeMb.toFixed(1)} MB`
                            : s.sizeBytes
                              ? `${(s.sizeBytes / 1048576).toFixed(1)} MB`
                              : '—'}
                        </span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">
                          {s.type ? s.type.replace(/_/g, ' ') : 'Database Snapshot'}
                        </span>
                      </TableCell>
                      <TableCell align="right" style={{ padding: '12px 16px' }}>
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

      <section
        style={{
          width: '100%',
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          boxSizing: 'border-box',
        }}
      >
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          Showing {startIndex}–{endIndex} of {filteredBackups.length}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', boxSizing: 'border-box' }}>
          <Button
            variant="secondary"
            size="sm"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400" style={{ padding: '0 8px' }}>
            {currentPage} / {totalPages}
          </span>
          <Button
            variant="secondary"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      </section>
    </>
  );
}
