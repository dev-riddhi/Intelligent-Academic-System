import { useStaffAccess } from '@/pages/employee/provider/StaffAccess';
import { useState, useEffect, useMemo } from 'react';
import { Plus, Layers } from 'lucide-react';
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
  FormGrid,
  FormStack,
  Select,
  RowActions,
  Input,
  Pagination,
} from '@/components/common';
import {
  adminApi,
  type AdminProgramItem,
  type AdminDepartmentItem,
  type AdminBatchItem,
  type AdminAcademicYearItem,
} from './api';
import { useDialog } from '@/provider/dialogContext';

const PAGE_SIZE = 10;

export default function AdminPrograms() {
  const { can } = useStaffAccess();
  const canWrite = can('academics:write');
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [programs, setPrograms] = useState<AdminProgramItem[]>([]);
  const [departments, setDepartments] = useState<AdminDepartmentItem[]>([]);
  const [batches, setBatches] = useState<AdminBatchItem[]>([]);
  const [years, setYears] = useState<AdminAcademicYearItem[]>([]);
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false);
  const [batchProgramId, setBatchProgramId] = useState('');
  const [batchYearId, setBatchYearId] = useState('');
  const [batchName, setBatchName] = useState('');
  const [isSavingBatch, setIsSavingBatch] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [deptFilter, setDeptFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    departmentId: '',
    name: '',
    code: '',
    durationYears: '4',
    description: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [progRes, deptRes, batchRes, yearRes] = await Promise.allSettled([
        adminApi.getPrograms(),
        adminApi.getDepartments(),
        adminApi.getBatches(),
        adminApi.getYears(),
      ]);
      if (progRes.status === 'fulfilled' && progRes.value.data) {
        setPrograms(progRes.value.data);
        if (progRes.value.data.length > 0 && !batchProgramId) {
          setBatchProgramId(progRes.value.data[0].id);
        }
      }
      if (deptRes.status === 'fulfilled' && deptRes.value.data) {
        setDepartments(deptRes.value.data);
        if (deptRes.value.data.length > 0 && !formData.departmentId) {
          setFormData((prev) => ({ ...prev, departmentId: deptRes.value.data[0].id }));
        }
      }
      if (batchRes.status === 'fulfilled' && batchRes.value.data) {
        setBatches(batchRes.value.data);
      }
      if (yearRes.status === 'fulfilled' && yearRes.value.data) {
        setYears(yearRes.value.data);
        if (yearRes.value.data.length > 0 && !batchYearId) {
          setBatchYearId(yearRes.value.data[0].id);
        }
      }
    } catch (err) {
      console.error('Failed to load programs:', err);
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
      departmentId: departments[0]?.id || '',
      name: '',
      code: '',
      durationYears: '4',
      description: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (p: AdminProgramItem) => {
    setEditingId(p.id);
    setFormData({
      departmentId: p.departmentId,
      name: p.name,
      code: p.code,
      durationYears: String(p.durationYears),
      description: p.description || '',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const payload = {
        departmentId: formData.departmentId,
        name: formData.name.trim(),
        code: formData.code.trim(),
        durationYears: Number(formData.durationYears) || 4,
        description: formData.description.trim() || undefined,
      };
      if (editingId) {
        await adminApi.updateProgram(editingId, payload);
      } else {
        await adminApi.createProgram(payload);
      }
      setIsModalOpen(false);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err?.message || 'Unable to save program.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (p: AdminProgramItem) => {
    const confirmed = await confirmDialog({
      title: 'Delete Program',
      message: `Delete ${p.name} (${p.code})?`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      await adminApi.deleteProgram(p.id);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Delete Failed',
        message: err?.message || 'Unable to delete program.',
        variant: 'danger',
      });
    }
  };

  const handleCreateBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchName.trim() || !batchProgramId || !batchYearId) return;
    try {
      setIsSavingBatch(true);
      await adminApi.createBatch({
        name: batchName.trim(),
        programId: batchProgramId,
        academicYearId: batchYearId,
      });
      setBatchName('');
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Batch Creation Failed',
        message: err.message || 'Could not create batch.',
        variant: 'danger',
      });
    } finally {
      setIsSavingBatch(false);
    }
  };

  const filteredPrograms = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return programs.filter((p) => {
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        (p.department?.name && p.department.name.toLowerCase().includes(q));
      const matchesDept = deptFilter === 'All' || p.departmentId === deptFilter;
      return matchesSearch && matchesDept;
    });
  }, [programs, searchTerm, deptFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, deptFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredPrograms.length / PAGE_SIZE));
  const paginatedPrograms = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredPrograms.slice(start, start + PAGE_SIZE);
  }, [filteredPrograms, currentPage]);

  return (
    <>
      <PageHeader
        title="Programs"
        actions={
          <>
            <Button
              variant="secondary"
              size="md"
              leftIcon={<Layers style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
              disabled={!canWrite} onClick={() => setIsBatchModalOpen(true)}
            >
              Manage Batches
            </Button>
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
              disabled={!canWrite} onClick={openCreateModal}
            >
              Add Program
            </Button>
          </>
        }
      />

      <ListToolbar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search program code or name..."
        filters={[
          {
            value: deptFilter,
            onChange: setDeptFilter,
            ariaLabel: 'Filter by department',
            minWidth: '160px',
            options: [
              { value: 'All', label: 'All Departments' },
              ...departments.map((d) => ({ value: d.id, label: d.name })),
            ],
          },
        ]}
      />

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="750px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '120px', padding: '12px 16px' }}>Code</TableHead>
                  <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>Program Name</TableHead>
                  <TableHead style={{ width: '200px', padding: '12px 12px' }}>Department</TableHead>
                  <TableHead align="right" style={{ width: '100px', padding: '12px 12px' }}>
                    Duration
                  </TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={5} message="Loading programs..." />
                ) : paginatedPrograms.length === 0 ? (
                  <TableEmptyState title="No programs found" colSpan={5} />
                ) : (
                  paginatedPrograms.map((p) => {
                    const deptName =
                      typeof p.department === 'object' && p.department !== null
                        ? p.department.name
                        : departments.find((d) => d.id === p.departmentId)?.name || '—';
                    return (
                      <TableRow key={p.id}>
                        <TableCell style={{ width: '120px', padding: '12px 16px' }}>
                          <Badge variant="neutral" size="sm">
                            {p.code}
                          </Badge>
                        </TableCell>
                        <TableCell style={{ minWidth: '220px', padding: '12px 12px' }}>
                          <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate block">
                            {p.name}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: '200px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">
                            {deptName}
                          </span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '100px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                            {p.durationYears} Yrs
                          </span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                          {canWrite && <RowActions
                            editTitle="Edit Program"
                            deleteTitle="Delete Program"
                            onEdit={() => openEditModal(p)}
                            onDelete={() => handleDelete(p)}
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

      <Pagination
        page={currentPage}
        totalPages={totalPages}
        totalItems={filteredPrograms.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Program' : 'Add Program'}
        maxWidth="560px"
        footer={
          <ModalFooter
            formId="program-form"
            onCancel={() => setIsModalOpen(false)}
            submitLabel="Save Program"
            isSubmitting={isSubmitting}
          />
        }
      >
        <form id="program-form" onSubmit={handleSubmit}>
          <FormStack>
            <FormGrid>
              <FormField label="Name" required>
                <Input
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </FormField>

              <FormField label="Code" required>
                <Input
                  required
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                />
              </FormField>

              <FormField label="Department" required>
                <Select
                  required
                  value={formData.departmentId}
                  onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                  options={departments.map((d) => ({
                    value: d.id,
                    label: `${d.name} (${d.code})`,
                  }))}
                />
              </FormField>

              <FormField
                label="Duration (Years)"
                required
                helperText="Enter a whole number or a half-year value, such as 2.5 or 3.5."
              >
                <Input
                  type="number"
                  min="1"
                  max="10"
                  step="0.5"
                  required
                  value={formData.durationYears}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      durationYears: e.target.value,
                    })
                  }
                />
              </FormField>
            </FormGrid>

            <FormField label="Description">
              <Input
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </FormField>
          </FormStack>
        </form>
      </Modal>

      <Modal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        title="Program Batches"
        maxWidth="600px"
      >
        <FormStack>
          <form
            onSubmit={handleCreateBatch}
            className="border border-zinc-200 dark:border-zinc-800 rounded-md bg-zinc-50/50 dark:bg-zinc-900/50"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              padding: '16px',
              width: '100%',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            <div className="text-xs font-semibold text-zinc-900 dark:text-white">
              Create Batch for Program
            </div>

            <FormGrid>
              <Select
                required
                value={batchProgramId}
                onChange={(e) => setBatchProgramId(e.target.value)}
                options={programs.map((p) => ({
                  value: p.id,
                  label: `${p.name} (${p.code})`,
                }))}
                aria-label="Batch program"
              />
              <Select
                required
                value={batchYearId}
                onChange={(e) => setBatchYearId(e.target.value)}
                options={years.map((y) => ({ value: y.id, label: y.name }))}
                aria-label="Batch academic year"
              />
            </FormGrid>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                width: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <div style={{ flex: 1, minWidth: 0, boxSizing: 'border-box' }}>
                <Input
                  required
                  placeholder="Batch name (e.g. Batch 2026-2030)"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                />
              </div>
              <Button type="submit" variant="primary" size="md" disabled={isSavingBatch}>
                {isSavingBatch ? 'Creating...' : 'Add Batch'}
              </Button>
            </div>
          </form>

          <FormField label={`Existing Batches (${batches.length})`}>
            {batches.length === 0 ? (
              <div className="text-xs text-zinc-500">No batches created yet.</div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  maxHeight: '220px',
                  overflowY: 'auto',
                  width: '100%',
                  minWidth: 0,
                  boxSizing: 'border-box',
                }}
              >
                {batches.map((b) => (
                  <div
                    key={b.id}
                    className="border border-zinc-200 dark:border-zinc-800 rounded-md"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      padding: '10px 12px',
                      width: '100%',
                      minWidth: 0,
                      boxSizing: 'border-box',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                      <div className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                        {b.name}
                      </div>
                      <div className="text-[11px] text-zinc-500 truncate">
                        {b.program?.name || 'Program'} • {b.academicYear?.name || 'Academic Year'}
                      </div>
                    </div>
                    {canWrite && <RowActions
                      deleteTitle="Delete Batch"
                      onDelete={async () => {
                        await adminApi.deleteBatch(b.id);
                        await fetchData();
                      }}
                    />}
                  </div>
                ))}
              </div>
            )}
          </FormField>
        </FormStack>
      </Modal>
    </>
  );
}
