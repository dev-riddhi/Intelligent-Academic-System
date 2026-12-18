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
  TableLoadingState,
  Modal,
  ModalFooter,
  PageHeader,
  ListToolbar,
  FormField,
  FormStack,
  Select,
  RowActions,
  Input,
} from '@/components/common';
import {
  adminApi,
  type AdminBatchItem,
  type AdminProgramItem,
  type AdminAcademicYearItem,
} from './api';
import { useDialog } from '@/provider/dialogContext';

export default function AdminBatches() {
  const { can } = useStaffAccess();
  const canWrite = can('academics:write');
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
    totalFee: '0',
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
      totalFee: '0',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (b: AdminBatchItem) => {
    setEditingId(b.id);
    setFormData({
      name: b.name,
      programId: b.programId,
      academicYearId: b.academicYearId,
      totalFee: String(b.totalFee ?? '0'),
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.programId || !formData.academicYearId) return;
    const totalFee = Number(formData.totalFee || 0);
    if (Number.isNaN(totalFee) || totalFee < 0) return;
    try {
      setIsSubmitting(true);
      if (editingId) {
        await adminApi.updateBatch(editingId, {
          name: formData.name.trim(),
          programId: formData.programId,
          academicYearId: formData.academicYearId,
          totalFee,
        });
      } else {
        await adminApi.createBatch({
          name: formData.name.trim(),
          programId: formData.programId,
          academicYearId: formData.academicYearId,
          totalFee,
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
  const selectedProgram = programs.find((program) => program.id === formData.programId);

  return (
    <>
      <PageHeader
        title="Batches"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            disabled={!canWrite} onClick={openCreateModal}
          >
            Add Batch
          </Button>
        }
      />

      <ListToolbar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search batch or program..."
        filters={[
          {
            value: programFilter,
            onChange: setProgramFilter,
            ariaLabel: 'Filter by program',
            minWidth: '180px',
            options: [
              { value: 'All', label: 'All Programs' },
              ...programs.map((p) => ({ value: p.id, label: `${p.name} (${p.code})` })),
            ],
          },
        ]}
      />

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="850px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '220px', padding: '12px 16px' }}>Batch Name</TableHead>
                  <TableHead style={{ minWidth: '200px', padding: '12px 12px' }}>Program</TableHead>
                  <TableHead style={{ width: '160px', padding: '12px 12px' }}>Academic Year</TableHead>
                  <TableHead style={{ width: '160px', padding: '12px 12px' }}>Total Fee</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={5} message="Loading batches..." />
                ) : filtered.length === 0 ? (
                  <TableEmptyState
                    colSpan={5}
                    title="No batches found"
                    description="Create a batch for a program."
                  />
                ) : (
                  filtered.map((b) => {
                    const totalFeeNum = Number(b.totalFee || 0);
                    const semCount = b.semesters?.length || 0;
                    const perSem = semCount > 0 ? totalFeeNum / semCount : 0;
                    return (
                    <TableRow key={b.id}>
                      <TableCell style={{ width: '220px', padding: '12px 16px' }}>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                          {b.name}
                        </span>
                      </TableCell>
                      <TableCell style={{ minWidth: '200px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">
                          {b.program?.name || '—'} {b.program?.code ? `(${b.program.code})` : ''}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '160px', padding: '12px 12px' }}>
                        <Badge variant="neutral">{b.academicYear?.name || '—'}</Badge>
                      </TableCell>
                      <TableCell style={{ width: '160px', padding: '12px 12px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                            ₹{totalFeeNum.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                          {semCount > 0 && (
                            <span className="text-[11px] text-zinc-500 truncate">
                              ₹{perSem.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / sem
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                        {canWrite && <RowActions
                          editTitle="Edit Batch"
                          deleteTitle="Delete Batch"
                          onEdit={() => openEditModal(b)}
                          onDelete={() => handleDelete(b)}
                        />}
                      </TableCell>
                    </TableRow>
                    );
                  })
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
        maxWidth="560px"
        footer={
          <ModalFooter
            formId="batch-form"
            onCancel={() => setIsModalOpen(false)}
            submitLabel={editingId ? 'Update Batch' : 'Create Batch'}
            isSubmitting={isSubmitting}
          />
        }
      >
        <form id="batch-form" onSubmit={handleSave}>
          <FormStack>
            <FormField
              label="Program"
              required
              helperText={
                selectedProgram
                  ? `Saving will synchronize this batch to ${selectedProgram.durationYears * 2} semesters based on ${selectedProgram.name} duration.`
                  : 'Semesters are generated automatically based on the selected program duration.'
              }
            >
              <Select
                required
                value={formData.programId}
                onChange={(e) => setFormData({ ...formData, programId: e.target.value })}
                options={programs.map((p) => ({ value: p.id, label: `${p.name} (${p.code})` }))}
              />
            </FormField>

            <FormField label="Academic Year" required>
              <Select
                required
                value={formData.academicYearId}
                onChange={(e) => setFormData({ ...formData, academicYearId: e.target.value })}
                options={years.map((y) => ({ value: y.id, label: y.name }))}
              />
            </FormField>

            <FormField label="Batch Name" required>
              <Input
                required
                placeholder="e.g. Batch 2026-2030"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </FormField>

            <FormField
              label="Total Batch Fee (Full Program, ₹)"
              required
              helperText={
                selectedProgram && selectedProgram.durationYears > 0
                  ? `Per-semester fee: ₹${(Number(formData.totalFee || 0) / (selectedProgram.durationYears * 2)).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} across ${selectedProgram.durationYears * 2} semesters.`
                  : 'Enter the full program fee for this batch.'
              }
            >
              <Input
                type="number"
                min="0"
                step="0.01"
                required
                placeholder="e.g. 400000"
                value={formData.totalFee}
                onChange={(e) => setFormData({ ...formData, totalFee: e.target.value })}
              />
            </FormField>
          </FormStack>
        </form>
      </Modal>
    </>
  );
}
