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
  type AdminSemesterItem,
  type AdminBatchItem,
} from '../api';
import { useDialog } from '@/provider/dialogContext';

export default function AdminSemesters() {
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [semesters, setSemesters] = useState<AdminSemesterItem[]>([]);
  const [batches, setBatches] = useState<AdminBatchItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [batchFilter, setBatchFilter] = useState('All');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    batchId: '',
    name: '',
    number: 1,
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [semRes, batchRes] = await Promise.allSettled([
        adminApi.getSemesters(),
        adminApi.getBatches(),
      ]);
      if (semRes.status === 'fulfilled' && semRes.value.data) {
        setSemesters(semRes.value.data);
      }
      if (batchRes.status === 'fulfilled' && batchRes.value.data) {
        setBatches(batchRes.value.data);
        if (batchRes.value.data.length > 0 && !formData.batchId) {
          setFormData((prev) => ({ ...prev, batchId: batchRes.value.data[0].id }));
        }
      }
    } catch (err) {
      console.error('Failed to load semesters:', err);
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
      batchId: batches[0]?.id || '',
      name: '',
      number: 1,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (s: AdminSemesterItem) => {
    setEditingId(s.id);
    setFormData({
      batchId: s.batchId || batches[0]?.id || '',
      name: s.name,
      number: s.number,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.batchId || !formData.name.trim()) return;
    try {
      setIsSubmitting(true);
      if (editingId) {
        await adminApi.updateSemester(editingId, {
          batchId: formData.batchId,
          name: formData.name.trim(),
          number: Number(formData.number) || 1,
        });
      } else {
        await adminApi.createSemester({
          batchId: formData.batchId,
          name: formData.name.trim(),
          number: Number(formData.number) || 1,
        });
      }
      setIsModalOpen(false);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err.message || 'Could not save semester.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (s: AdminSemesterItem) => {
    const confirmed = await confirmDialog({
      title: 'Delete Semester',
      message: `Are you sure you want to delete "${s.name}"?`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!confirmed) return;
    try {
      await adminApi.deleteSemester(s.id);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Delete Failed',
        message: err.message || 'Could not delete semester.',
        variant: 'danger',
      });
    }
  };

  const filtered = useMemo(() => {
    return semesters.filter((s) => {
      const matchesSearch =
        !searchTerm.trim() ||
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (s.batch?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBatch =
        batchFilter === 'All' || s.batchId === batchFilter;
      return matchesSearch && matchesBatch;
    });
  }, [semesters, searchTerm, batchFilter]);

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
          Semesters
        </h1>
        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
          onClick={openCreateModal}
        >
          Add Semester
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
            placeholder="Search semester or batch..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="text-xs text-zinc-900 dark:text-white placeholder-zinc-400 bg-transparent outline-none"
            style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
          />
        </div>

        <select
          value={batchFilter}
          onChange={(e) => setBatchFilter(e.target.value)}
          className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded outline-none cursor-pointer"
          style={{ height: '36px', padding: '6px 12px', minWidth: '180px', boxSizing: 'border-box' }}
        >
          <option value="All">All Batches</option>
          {batches.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
      </section>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="600px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '200px', padding: '12px 16px' }}>Semester Name</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Number</TableHead>
                  <TableHead style={{ minWidth: '180px', padding: '12px 12px' }}>Batch</TableHead>
                  <TableHead style={{ width: '110px', padding: '12px 16px', textAlign: 'right' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} style={{ padding: '40px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }} className="text-xs text-zinc-500">
                        <Loader2 className="animate-spin" style={{ width: '16px', height: '16px' }} />
                        <span>Loading semesters...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableEmptyState colSpan={4} title="No semesters found" description="Create a semester assigned to a batch." />
                ) : (
                  filtered.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell style={{ width: '200px', padding: '12px 16px' }}>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{s.name}</span>
                      </TableCell>
                      <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                        <Badge variant="neutral">Sem {s.number}</Badge>
                      </TableCell>
                      <TableCell style={{ minWidth: '180px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">{s.batch?.name || '—'}</span>
                      </TableCell>
                      <TableCell style={{ width: '110px', padding: '12px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Button variant="ghost" size="sm" onClick={() => openEditModal(s)}>
                            <Pencil style={{ width: '14px', height: '14px' }} />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(s)}>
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
        title={editingId ? 'Edit Semester' : 'Add Semester'}
      >
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Batch</label>
            <select
              required
              value={formData.batchId}
              onChange={(e) => setFormData({ ...formData, batchId: e.target.value })}
              className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md outline-none"
              style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
            >
              {batches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Semester Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Semester 1"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none"
                style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Number</label>
              <input
                type="number"
                min={1}
                required
                value={formData.number}
                onChange={(e) => setFormData({ ...formData, number: parseInt(e.target.value, 10) || 1 })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none"
                style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '8px' }}>
            <Button type="button" variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : editingId ? 'Update Semester' : 'Create Semester'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
