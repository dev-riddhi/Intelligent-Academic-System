import { useState, useEffect, useMemo } from 'react';
import { Plus, Loader2, Search, Pencil, Trash2 } from 'lucide-react';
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
  Modal,
} from '@/components/common';
import {
  adminApi,
  type AdminBatchItem,
  type AdminProgramItem,
  type AdminAcademicYearItem,
} from '../api';
import { useDialog } from '@/provider/dialogContext';

export default function AdminBatches() {
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [batches, setBatches] = useState<AdminBatchItem[]>([]);
  const [programs, setPrograms] = useState<AdminProgramItem[]>([]);
  const [years, setYears] = useState<AdminAcademicYearItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [programFilter, setProgramFilter] = useState('All');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    programId: '',
    academicYearId: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [batchRes, progRes, yearRes] = await Promise.allSettled([
        adminApi.getBatches(),
        adminApi.getPrograms(),
        adminApi.getYears(),
      ]);
      if (batchRes.status === 'fulfilled' && batchRes.value.data) {
        setBatches(batchRes.value.data);
      }
      if (progRes.status === 'fulfilled' && progRes.value.data) {
        setPrograms(progRes.value.data);
        if (progRes.value.data.length > 0 && !formData.programId) {
          setFormData((prev) => ({ ...prev, programId: progRes.value.data[0].id }));
        }
      }
      if (yearRes.status === 'fulfilled' && yearRes.value.data) {
        setYears(yearRes.value.data);
        if (yearRes.value.data.length > 0 && !formData.academicYearId) {
          setFormData((prev) => ({ ...prev, academicYearId: yearRes.value.data[0].id }));
        }
      }
    } catch (err) {
      console.error('Failed to load batches:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({
      name: '',
      programId: programs[0]?.id || '',
      academicYearId: years[0]?.id || '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (b: AdminBatchItem) => {
    setEditingId(b.id);
    setFormData({
      name: b.name,
      programId: b.programId,
      academicYearId: b.academicYearId,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.programId || !formData.academicYearId) return;
    try {
      setIsSubmitting(true);
      if (editingId) {
        await adminApi.updateBatch(editingId, {
          name: formData.name.trim(),
          programId: formData.programId,
          academicYearId: formData.academicYearId,
        });
      } else {
        await adminApi.createBatch({
          name: formData.name.trim(),
          programId: formData.programId,
          academicYearId: formData.academicYearId,
        });
      }
      setIsModalOpen(false);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err.message || 'Could not save batch.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (b: AdminBatchItem) => {
    const confirmed = await confirmDialog({
      title: 'Delete Batch',
      message: `Are you sure you want to delete "${b.name}"?`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!confirmed) return;
    try {
      await adminApi.deleteBatch(b.id);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Delete Failed',
        message: err.message || 'Could not delete batch.',
        variant: 'danger',
      });
    }
  };

  const filtered = useMemo(() => {
    return batches.filter((b) => {
      const matchesSearch =
        !searchTerm.trim() ||
        b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (b.program?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesProgram =
        programFilter === 'All' || b.programId === programFilter;
      return matchesSearch && matchesProgram;
    });
  }, [batches, searchTerm, programFilter]);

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
          Batches
        </h1>
        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
          onClick={openCreateModal}
        >
          Add Batch
        </Button>
      </section>

      <section style={{ width: '100%', minWidth: 0, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '12px', boxSizing: 'border-box' }}>
        <div
          className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 focus-within:border-black dark:focus-within:border-white transition-colors"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', maxWidth: '300px', minWidth: 0, height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
        >
          <Search className="text-zinc-400 pointer-events-none" style={{ width: '14px', height: '14px', flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Search batch or program..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="text-xs text-zinc-900 dark:text-white placeholder-zinc-400 bg-transparent outline-none"
            style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
          />
        </div>

        <select
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
          className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded outline-none cursor-pointer"
          style={{ height: '36px', padding: '6px 12px', minWidth: '180px', boxSizing: 'border-box' }}
        >
          <option value="All">All Programs</option>
          {programs.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name} ({p.code})
            </option>
          ))}
        </select>
      </section>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="640px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '220px', padding: '12px 16px' }}>Batch Name</TableHead>
                  <TableHead style={{ minWidth: '200px', padding: '12px 12px' }}>Program</TableHead>
                  <TableHead style={{ width: '160px', padding: '12px 12px' }}>Academic Year</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 16px', textAlign: 'right' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} style={{ padding: '40px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }} className="text-xs text-zinc-500">
                        <Loader2 className="animate-spin" style={{ width: '16px', height: '16px' }} />
                        <span>Loading batches...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableEmptyState colSpan={4} title="No batches found" description="Create a batch for a program." />
                ) : (
                  filtered.map((b) => (
                    <TableRow key={b.id}>
                      <TableCell style={{ width: '220px', padding: '12px 16px' }}>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{b.name}</span>
                      </TableCell>
                      <TableCell style={{ minWidth: '200px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">
                          {b.program?.name || '—'} {b.program?.code ? `(${b.program.code})` : ''}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '160px', padding: '12px 12px' }}>
                        <Badge variant="neutral">{b.academicYear?.name || '—'}</Badge>
                      </TableCell>
                      <TableCell style={{ width: '120px', padding: '12px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Button variant="ghost" size="sm" onClick={() => openEditModal(b)}>
                            <Pencil style={{ width: '14px', height: '14px' }} />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(b)}>
                            <Trash2 style={{ width: '14px', height: '14px' }} />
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
        title={editingId ? 'Edit Batch' : 'Add Batch'}
      >
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Program</label>
            <select
              required
              value={formData.programId}
              onChange={(e) => setFormData({ ...formData, programId: e.target.value })}
              className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md outline-none"
              style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
            >
              {programs.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.code})
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Academic Year</label>
            <select
              required
              value={formData.academicYearId}
              onChange={(e) => setFormData({ ...formData, academicYearId: e.target.value })}
              className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md outline-none"
              style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
            >
              {years.map((y) => (
                <option key={y.id} value={y.id}>
                  {y.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Batch Name</label>
            <input
              type="text"
              required
              placeholder="e.g. Batch 2026-2030"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none"
              style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '8px' }}>
            <Button type="button" variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : editingId ? 'Update Batch' : 'Create Batch'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
