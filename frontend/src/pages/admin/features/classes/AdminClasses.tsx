import { useStaffAccess } from '@/pages/employee/provider/StaffAccess';
import { useState, useEffect, useMemo } from 'react';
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
  Modal,
  PageHeader,
  TableLoadingState,
  Input,
  Select,
  ListToolbar,
  FormStack,
  FormField,
  FormGrid,
  ModalFooter,
  RowActions,
} from '@/components/common';
import {
  adminApi,
  type AdminClassItem,
  type AdminBatchItem,
} from '@/pages/admin/api';
import { useDialog } from '@/provider/dialogContext';

export default function AdminClasses() {
  const { can } = useStaffAccess();
  const canWrite = can('academics:write');
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState<AdminClassItem[]>([]);
  const [batches, setBatches] = useState<AdminBatchItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [batchFilter, setBatchFilter] = useState('All');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    batchId: '',
    name: '',
    section: 'A',
    capacity: 60,
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [cRes, bRes] = await Promise.allSettled([
        adminApi.getClasses(),
        adminApi.getBatches(),
      ]);
      if (cRes.status === 'fulfilled' && cRes.value.data) setClasses(cRes.value.data);
      if (bRes.status === 'fulfilled' && bRes.value.data) {
        setBatches(bRes.value.data);
        if (bRes.value.data.length > 0 && !formData.batchId) {
          setFormData((prev) => ({ ...prev, batchId: bRes.value.data[0].id }));
        }
      }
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
      section: 'A',
      capacity: 60,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (c: AdminClassItem) => {
    setEditingId(c.id);
    setFormData({
      batchId: c.batchId,
      name: c.name,
      section: c.section,
      capacity: c.capacity,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.batchId || !formData.name.trim()) return;
    try {
      setIsSubmitting(true);
      const payload = {
        batchId: formData.batchId,
        name: formData.name.trim(),
        section: formData.section.trim() || 'A',
        capacity: Number(formData.capacity) || 60,
      };
      if (editingId) {
        await adminApi.updateClass(editingId, payload);
      } else {
        await adminApi.createClass(payload);
      }
      setIsModalOpen(false);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err?.message || 'Could not save class.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (c: AdminClassItem) => {
    const ok = await confirmDialog({
      title: 'Delete Class',
      message: `Delete class "${c.name} (${c.section})"?`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;
    await adminApi.deleteClass(c.id);
    await fetchData();
  };

  const filtered = useMemo(() => {
    return classes.filter((c) => {
      const matchesSearch =
        !searchTerm.trim() ||
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.section.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.batch?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBatch = batchFilter === 'All' || c.batchId === batchFilter;
      return matchesSearch && matchesBatch;
    });
  }, [classes, searchTerm, batchFilter]);

  const batchOptions = batches.map((batch) => ({ value: batch.id, label: batch.name }));

  return (
    <>
      <PageHeader
        title="Classes"
        actions={
          <Button leftIcon={<Plus size={14} />} disabled={!canWrite} onClick={openCreateModal}>
            Add Class
          </Button>
        }
      />

      <ListToolbar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search class, section, batch..."
        filters={[{
          ariaLabel: 'Filter by batch',
          value: batchFilter,
          onChange: setBatchFilter,
          options: [{ value: 'All', label: 'All Batches' }, ...batchOptions],
        }]}
      />

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="800px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '180px', padding: '12px 16px' }}>Class Name</TableHead>
                  <TableHead style={{ width: '100px', padding: '12px 12px' }}>Section</TableHead>
                  <TableHead style={{ minWidth: '180px', padding: '12px 12px' }}>Batch</TableHead>
                  <TableHead style={{ width: '100px', padding: '12px 12px' }}>Capacity</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={5} message="Loading classes..." />
                ) : filtered.length === 0 ? (
                  <TableEmptyState colSpan={5} title="No classes found" description="Create a class assigned to a batch." />
                ) : (
                  filtered.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{c.name}</span>
                      </TableCell>
                      <TableCell style={{ width: '100px', padding: '12px 12px' }}>
                        <Badge variant="neutral">Sec {c.section}</Badge>
                      </TableCell>
                      <TableCell style={{ minWidth: '180px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">{c.batch?.name || '—'}</span>
                      </TableCell>
                      <TableCell style={{ width: '100px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300">{c.capacity}</span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                        {canWrite && <RowActions onEdit={() => openEditModal(c)} onDelete={() => handleDelete(c)} />}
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
        title={editingId ? 'Edit Class' : 'Add Class'}
        maxWidth="640px"
        footer={
          <ModalFooter
            formId="class-form"
            onCancel={() => setIsModalOpen(false)}
            isSubmitting={isSubmitting}
            submitLabel={editingId ? 'Update Class' : 'Create Class'}
          />
        }
      >
        <form id="class-form" onSubmit={handleSave}>
          <FormStack>
            <FormField label="Batch" htmlFor="class-batch" required helperText="Every class belongs to a batch. Its timetable is managed separately by class.">
              <Select
                id="class-batch"
                required
                placeholder="Select Batch"
                value={formData.batchId}
                options={batchOptions}
                onChange={(e) => setFormData({ ...formData, batchId: e.target.value })}
              />
            </FormField>
            <FormGrid columns={3}>
              <FormField label="Class Name" htmlFor="class-name" required>
                <Input
                  id="class-name"
                  required
                  placeholder="e.g. CSE-A"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </FormField>
              <FormField label="Section" htmlFor="class-section" required>
                <Input
                  id="class-section"
                  required
                  value={formData.section}
                  onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                />
              </FormField>
              <FormField label="Capacity" htmlFor="class-capacity">
                <Input
                  id="class-capacity"
                  type="number"
                  min={1}
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value, 10) || 60 })}
                />
              </FormField>
            </FormGrid>
          </FormStack>
        </form>
      </Modal>
    </>
  );
}
