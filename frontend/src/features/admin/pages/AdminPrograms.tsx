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
  Select,
  Pagination,
} from '@/components/common';
import { adminApi, type AdminProgramItem, type AdminDepartmentItem } from '../api';
import { useDialog } from '@/provider/dialogContext';

const PAGE_SIZE = 10;

export default function AdminPrograms() {
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [programs, setPrograms] = useState<AdminProgramItem[]>([]);
  const [departments, setDepartments] = useState<AdminDepartmentItem[]>([]);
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
    durationYears: 4,
    totalFee: '',
    semesterFee: '',
    description: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [progRes, deptRes] = await Promise.allSettled([
        adminApi.getPrograms(),
        adminApi.getDepartments(),
      ]);
      if (progRes.status === 'fulfilled' && progRes.value.data) {
        setPrograms(progRes.value.data);
      }
      if (deptRes.status === 'fulfilled' && deptRes.value.data) {
        setDepartments(deptRes.value.data);
        if (deptRes.value.data.length > 0 && !formData.departmentId) {
          setFormData((prev) => ({ ...prev, departmentId: deptRes.value.data[0].id }));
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
      durationYears: 4,
      totalFee: '',
      semesterFee: '',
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
      durationYears: p.durationYears,
      totalFee: p.totalFee != null ? String(p.totalFee) : '',
      semesterFee: p.semesterFee != null ? String(p.semesterFee) : '',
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
        totalFee: formData.totalFee.trim() !== '' ? Number(formData.totalFee) : undefined,
        semesterFee: formData.semesterFee.trim() !== '' ? Number(formData.semesterFee) : undefined,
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

  const deptFilterOptions = [
    { value: 'All', label: 'All Departments' },
    ...departments.map((d) => ({ value: d.id, label: d.name })),
  ];

  const deptFormOptions = departments.map((d) => ({
    value: d.id,
    label: `${d.name} (${d.code})`,
  }));

  return (
    <>
      <PageHeader
        title="Programs"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            onClick={openCreateModal}
          >
            Add Program
          </Button>
        }
      />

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
        <div style={{ width: '100%', maxWidth: '320px', minWidth: 0, boxSizing: 'border-box' }}>
          <SearchInput
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClear={() => setSearchTerm('')}
            placeholder="Search program code or name..."
          />
        </div>

        <Select
          value={deptFilter}
          onChange={setDeptFilter}
          options={deptFilterOptions}
          style={{ minWidth: '180px' }}
        />
      </section>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="720px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '120px', padding: '12px 16px' }}>Code</TableHead>
                  <TableHead style={{ minWidth: '200px', padding: '12px 12px' }}>Program Name</TableHead>
                  <TableHead style={{ width: '180px', padding: '12px 12px' }}>Department</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 12px' }}>Sem Fee</TableHead>
                  <TableHead align="right" style={{ width: '90px', padding: '12px 12px' }}>Duration</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={6} message="Loading programs..." />
                ) : paginatedPrograms.length === 0 ? (
                  <TableEmptyState title="No programs found" colSpan={6} />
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
                        <TableCell style={{ minWidth: '200px', padding: '12px 12px' }}>
                          <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate block">
                              {p.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell style={{ width: '180px', padding: '12px 12px' }}>
                          <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">
                              {deptName}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell align="right" style={{ width: '110px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                            {p.semesterFee != null ? `$${Number(p.semesterFee).toLocaleString()}` : '—'}
                          </span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '90px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                            {p.durationYears} Yrs
                          </span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Button variant="ghost" size="icon-sm" onClick={() => openEditModal(p)} title="Edit Program">
                              <Pencil style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => handleDelete(p)}
                              title="Delete Program"
                              className="text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                            >
                              <Trash2 style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                            </Button>
                          </div>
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
        currentPage={currentPage}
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
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="program-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Program'}
            </Button>
          </div>
        }
      >
        <form
          id="program-form"
          onSubmit={handleSubmit}
          style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0, boxSizing: 'border-box' }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
            <Input
              label="Name"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <Input
              label="Code"
              required
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            />
            <Select
              label="Department"
              fullWidth
              value={formData.departmentId}
              onChange={(val) => setFormData({ ...formData, departmentId: val })}
              options={deptFormOptions}
              placeholder="Select department..."
            />
            <Input
              label="Duration (Years)"
              type="number"
              min="1"
              max="10"
              required
              value={formData.durationYears}
              onChange={(e) => setFormData({ ...formData, durationYears: parseInt(e.target.value, 10) || 4 })}
            />
            <Input
              label="Total Fee (optional)"
              type="number"
              min="0"
              step="0.01"
              value={formData.totalFee}
              onChange={(e) => setFormData({ ...formData, totalFee: e.target.value })}
            />
            <Input
              label="Semester Fee (optional)"
              type="number"
              min="0"
              step="0.01"
              value={formData.semesterFee}
              onChange={(e) => setFormData({ ...formData, semesterFee: e.target.value })}
            />
          </div>

          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </form>
      </Modal>
    </>
  );
}
