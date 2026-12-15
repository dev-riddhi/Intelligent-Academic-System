import { useState, useEffect, useMemo } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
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
  SearchInput,
  Pagination,
} from '@/components/common';
import { adminApi, type AdminSchoolItem } from '../api';
import { useDialog } from '@/provider/dialogContext';

const PAGE_SIZE = 10;

export default function AdminInstitutes() {
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [institutes, setInstitutes] = useState<AdminSchoolItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ name: '', code: '', description: '' });

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getSchools();
      if (res.data) setInstitutes(res.data);
    } catch (err) {
      console.error('Failed to load institutes:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ name: '', code: '', description: '' });
    setIsModalOpen(true);
  };

  const openEditModal = (inst: AdminSchoolItem) => {
    setEditingId(inst.id);
    setFormData({ name: inst.name, code: inst.code, description: inst.description || '' });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const payload = {
        name: formData.name.trim(),
        code: formData.code.trim(),
        description: formData.description.trim() || undefined,
      };
      if (editingId) {
        await adminApi.updateSchool(editingId, payload);
      } else {
        await adminApi.createSchool(payload);
      }
      setIsModalOpen(false);
      await fetchData();
    } catch (err: any) {
      await alertDialog({ title: 'Save Failed', message: err?.message || 'Unable to save institute.', variant: 'danger' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (inst: AdminSchoolItem) => {
    const confirmed = await confirmDialog({
      title: 'Delete Institute',
      message: `Delete ${inst.name} (${inst.code})?`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      await adminApi.deleteSchool(inst.id);
      await fetchData();
    } catch (err: any) {
      await alertDialog({ title: 'Delete Failed', message: err?.message || 'Unable to delete institute.', variant: 'danger' });
    }
  };

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return institutes.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        (s.description && s.description.toLowerCase().includes(q))
    );
  }, [institutes, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  return (
    <>
      <PageHeader
        title="Institutes"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            onClick={openCreateModal}
          >
            Add Institute
          </Button>
        }
      />

      <section style={{ width: '100%', minWidth: 0, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '16px', boxSizing: 'border-box' }}>
        <div style={{ width: '100%', maxWidth: '320px', minWidth: 0, boxSizing: 'border-box' }}>
          <SearchInput
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClear={() => setSearchTerm('')}
            placeholder="Search institute code or name..."
          />
        </div>
      </section>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="680px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '120px', padding: '12px 16px' }}>Code</TableHead>
                  <TableHead style={{ width: '240px', padding: '12px 12px' }}>Institute Name</TableHead>
                  <TableHead style={{ minWidth: '210px', padding: '12px 12px' }}>Description</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={4} message="Loading institutes..." />
                ) : paginated.length === 0 ? (
                  <TableEmptyState title="No institutes found" colSpan={4} />
                ) : (
                  paginated.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell style={{ width: '120px', padding: '12px 16px' }}>
                        <Badge variant="neutral" size="sm">{s.code}</Badge>
                      </TableCell>
                      <TableCell style={{ width: '240px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate block">{s.name}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ minWidth: '210px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate block">{s.description || '—'}</span>
                        </div>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Button variant="ghost" size="icon-sm" onClick={() => openEditModal(s)} title="Edit Institute">
                            <Pencil style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleDelete(s)}
                            title="Delete Institute"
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

      <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setCurrentPage} />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Institute' : 'Add Institute'}
        maxWidth="520px"
        footer={
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" form="institute-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Institute'}
            </Button>
          </div>
        }
      >
        <form id="institute-form" onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0, boxSizing: 'border-box' }}>
          <div className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
            <Input label="Institute Name" required value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            <Input label="Code" required value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} />
          </div>
          <Input label="Description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
        </form>
      </Modal>
    </>
  );
}
