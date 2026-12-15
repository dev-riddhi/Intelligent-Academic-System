import { useState, useEffect, useMemo } from 'react';
import { Plus, Loader2, Search, Pencil, Trash2, Layers } from 'lucide-react';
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
import { adminApi, type AdminProgramItem, type AdminDepartmentItem, type AdminBatchItem, type AdminAcademicYearItem } from '../api';
import { useDialog } from '@/provider/dialogContext';

const PAGE_SIZE = 10;

export default function AdminPrograms() {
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
    durationYears: 4,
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
      durationYears: 4,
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

  const startIndex = filteredPrograms.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(currentPage * PAGE_SIZE, filteredPrograms.length);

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
          Programs
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <Button
            variant="secondary"
            size="md"
            leftIcon={<Layers style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            onClick={() => setIsBatchModalOpen(true)}
          >
            Manage Batches
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            onClick={openCreateModal}
          >
            Add Program
          </Button>
        </div>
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
          <Search className="text-zinc-400 pointer-events-none" style={{ width: '14px', height: '14px', flexShrink: 0 }} />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search program code or name..."
            className="text-xs text-zinc-900 dark:text-white placeholder-zinc-400 bg-transparent outline-none"
            style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
          />
        </div>

        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded outline-none cursor-pointer"
          style={{ height: '36px', padding: '6px 12px', minWidth: '160px', boxSizing: 'border-box' }}
        >
          <option value="All">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </section>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="720px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '120px', padding: '12px 16px' }}>Code</TableHead>
                  <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>Program Name</TableHead>
                  <TableHead style={{ width: '200px', padding: '12px 12px' }}>Department</TableHead>
                  <TableHead align="right" style={{ width: '100px', padding: '12px 12px' }}>Duration</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <div
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 0', gap: '8px', boxSizing: 'border-box' }}
                        className="text-zinc-500 text-xs"
                      >
                        <Loader2 style={{ width: '16px', height: '16px', flexShrink: 0 }} className="animate-spin text-zinc-400" />
                        <span>Loading programs...</span>
                      </div>
                    </TableCell>
                  </TableRow>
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
                        <TableCell style={{ padding: '12px 16px' }}>
                          <Badge variant="neutral" size="sm">
                            {p.code}
                          </Badge>
                        </TableCell>
                        <TableCell style={{ padding: '12px 12px' }}>
                          <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate block">
                            {p.name}
                          </span>
                        </TableCell>
                        <TableCell style={{ padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">
                            {deptName}
                          </span>
                        </TableCell>
                        <TableCell align="right" style={{ padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                            {p.durationYears} Yrs
                          </span>
                        </TableCell>
                        <TableCell align="right" style={{ padding: '12px 16px' }}>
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
          Showing {startIndex}–{endIndex} of {filteredPrograms.length}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', boxSizing: 'border-box' }}>
          <Button variant="secondary" size="sm" disabled={currentPage <= 1} onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}>
            Previous
          </Button>
          <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400" style={{ padding: '0 8px' }}>
            {currentPage} / {totalPages}
          </span>
          <Button variant="secondary" size="sm" disabled={currentPage >= totalPages} onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}>
            Next
          </Button>
        </div>
      </section>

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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none"
                style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Code</label>
              <input
                type="text"
                required
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none"
                style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Department</label>
              <select
                required
                value={formData.departmentId}
                onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md outline-none cursor-pointer"
                style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Duration (Years)</label>
              <input
                type="number"
                min="1"
                max="10"
                required
                value={formData.durationYears}
                onChange={(e) => setFormData({ ...formData, durationYears: parseInt(e.target.value, 10) || 4 })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none"
                style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Description</label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none"
              style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
            />
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isBatchModalOpen}
        onClose={() => setIsBatchModalOpen(false)}
        title="Program Batches"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
          <form
            onSubmit={async (e) => {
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
            }}
            className="border border-zinc-200 dark:border-zinc-800 rounded-md bg-zinc-50/50 dark:bg-zinc-900/50"
            style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', boxSizing: 'border-box' }}
          >
            <div className="text-xs font-semibold text-zinc-900 dark:text-white">Create Batch for Program</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
              <select
                required
                value={batchProgramId}
                onChange={(e) => setBatchProgramId(e.target.value)}
                className="text-xs bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md outline-none"
                style={{ height: '36px', padding: '6px 10px', boxSizing: 'border-box' }}
              >
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.code})
                  </option>
                ))}
              </select>
              <select
                required
                value={batchYearId}
                onChange={(e) => setBatchYearId(e.target.value)}
                className="text-xs bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md outline-none"
                style={{ height: '36px', padding: '6px 10px', boxSizing: 'border-box' }}
              >
                {years.map((y) => (
                  <option key={y.id} value={y.id}>
                    {y.name}
                  </option>
                ))}
              </select>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="text"
                required
                placeholder="Batch name (e.g. Batch 2026-2030)"
                value={batchName}
                onChange={(e) => setBatchName(e.target.value)}
                className="text-xs text-zinc-900 dark:text-white bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ flex: 1, minWidth: 0, height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              />
              <Button type="submit" variant="primary" size="md" disabled={isSavingBatch}>
                {isSavingBatch ? 'Creating...' : 'Add Batch'}
              </Button>
            </div>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div className="text-xs font-semibold text-zinc-900 dark:text-white">Existing Batches ({batches.length})</div>
            {batches.length === 0 ? (
              <div className="text-xs text-zinc-500">No batches created yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
                {batches.map((b) => (
                  <div
                    key={b.id}
                    className="border border-zinc-200 dark:border-zinc-800 rounded-md"
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '10px 12px', boxSizing: 'border-box' }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                      <div className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{b.name}</div>
                      <div className="text-[11px] text-zinc-500 truncate">
                        {b.program?.name || 'Program'} • {b.academicYear?.name || 'Academic Year'}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={async () => {
                        await adminApi.deleteBatch(b.id);
                        await fetchData();
                      }}
                    >
                      <Trash2 style={{ width: '14px', height: '14px' }} />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}
