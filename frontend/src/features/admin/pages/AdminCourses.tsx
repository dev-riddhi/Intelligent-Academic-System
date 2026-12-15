import { useState, useMemo, useEffect } from 'react';
import { Plus, Download, Search, Loader2, Pencil, Trash2 } from 'lucide-react';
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
  type AdminCourseItem,
  type AdminDepartmentItem,
  type AdminBatchItem,
  type AdminSemesterItem,
} from '../api';
import { useDialog } from '@/provider/dialogContext';

const PAGE_SIZE = 10;

export default function AdminCourses() {
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<AdminCourseItem[]>([]);
  const [departments, setDepartments] = useState<AdminDepartmentItem[]>([]);
  const [batches, setBatches] = useState<AdminBatchItem[]>([]);
  const [semesters, setSemesters] = useState<AdminSemesterItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    departmentId: '',
    batchId: '',
    semesterId: '',
    name: '',
    code: '',
    credits: 3,
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [coursesRes, deptsRes, batchesRes, semsRes] = await Promise.allSettled([
        adminApi.getCourses(),
        adminApi.getDepartments(),
        adminApi.getBatches(),
        adminApi.getSemesters(),
      ]);

      if (coursesRes.status === 'fulfilled' && coursesRes.value.data) {
        setCourses(coursesRes.value.data);
      }
      if (deptsRes.status === 'fulfilled' && deptsRes.value.data) {
        setDepartments(deptsRes.value.data);
      }
      if (batchesRes.status === 'fulfilled' && batchesRes.value.data) {
        setBatches(batchesRes.value.data);
      }
      if (semsRes.status === 'fulfilled' && semsRes.value.data) {
        setSemesters(semsRes.value.data);
      }
    } catch (err) {
      console.error('Failed to load courses:', err);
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
      batchId: '',
      semesterId: '',
      name: '',
      code: '',
      credits: 3,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (c: AdminCourseItem) => {
    setEditingId(c.id);
    setFormData({
      departmentId: c.departmentId || departments[0]?.id || '',
      batchId: c.batchId || '',
      semesterId: c.semesterId || '',
      name: c.name,
      code: c.code,
      credits: c.credits || 3,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const payload = {
        departmentId: formData.departmentId,
        batchId: formData.batchId || null,
        semesterId: formData.semesterId || null,
        name: formData.name.trim(),
        code: formData.code.trim(),
        credits: Number(formData.credits) || 3,
      };
      if (editingId) {
        await adminApi.updateCourse(editingId, payload);
      } else {
        await adminApi.createCourse(payload);
      }
      setIsModalOpen(false);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err?.message || 'Unable to save course.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (c: AdminCourseItem) => {
    const confirmed = await confirmDialog({
      title: 'Delete Course',
      message: `Delete ${c.name} (${c.code})?`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      await adminApi.deleteCourse(c.id);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Delete Failed',
        message: err?.message || 'Unable to delete course.',
        variant: 'danger',
      });
    }
  };

  const filteredCourses = useMemo(() => {
    return courses.filter((c) => {
      const q = searchTerm.toLowerCase();
      const matchesSearch =
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        (c.department?.name && c.department.name.toLowerCase().includes(q));

      const matchesDept =
        selectedDept === 'All' ||
        c.department?.code === selectedDept ||
        c.departmentId === selectedDept;

      return matchesSearch && matchesDept;
    });
  }, [courses, searchTerm, selectedDept]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedDept]);

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / PAGE_SIZE));
  const paginatedCourses = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredCourses.slice(start, start + PAGE_SIZE);
  }, [filteredCourses, currentPage]);

  const startIndex = filteredCourses.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(currentPage * PAGE_SIZE, filteredCourses.length);

  const handleExportCSV = () => {
    const headers = ['Code', 'Course Name', 'Credits', 'Department'];
    const rows = filteredCourses.map((c) => [
      c.code,
      `"${c.name}"`,
      c.credits,
      `"${c.department?.name || ''}"`,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'courses_catalog.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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
          Courses
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', boxSizing: 'border-box' }}>
          <Button
            variant="outline"
            size="md"
            leftIcon={<Download style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            onClick={handleExportCSV}
          >
            Export
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            onClick={openCreateModal}
          >
            Add Course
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
            placeholder="Search by code or course title..."
            className="text-xs text-zinc-900 dark:text-white placeholder-zinc-400 bg-transparent outline-none"
            style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
          />
        </div>

        <select
          value={selectedDept}
          onChange={(e) => setSelectedDept(e.target.value)}
          className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded outline-none cursor-pointer"
          style={{ height: '36px', padding: '6px 12px', minWidth: '160px', boxSizing: 'border-box' }}
        >
          <option value="All">All Departments</option>
          {departments.map((d) => (
            <option key={d.id} value={d.code}>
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
                  <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>Course Title</TableHead>
                  <TableHead style={{ width: '200px', padding: '12px 12px' }}>Department</TableHead>
                  <TableHead align="right" style={{ width: '90px', padding: '12px 12px' }}>Credits</TableHead>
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
                        <span>Loading courses...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : paginatedCourses.length === 0 ? (
                  <TableEmptyState title="No courses found" colSpan={5} />
                ) : (
                  paginatedCourses.map((c) => {
                    const deptName =
                      typeof c.department === 'object' && c.department !== null
                        ? c.department.name
                        : departments.find((d) => d.id === c.departmentId)?.name || '—';
                    return (
                      <TableRow key={c.id}>
                        <TableCell style={{ padding: '12px 16px' }}>
                          <Badge variant="neutral" size="sm">
                            {c.code}
                          </Badge>
                        </TableCell>
                        <TableCell style={{ padding: '12px 12px' }}>
                          <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate block">
                            {c.name}
                          </span>
                        </TableCell>
                        <TableCell style={{ padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">
                            {deptName}
                          </span>
                        </TableCell>
                        <TableCell align="right" style={{ padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                            {c.credits}.0
                          </span>
                        </TableCell>
                        <TableCell align="right" style={{ padding: '12px 16px' }}>
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            <Button variant="ghost" size="icon-sm" onClick={() => openEditModal(c)} title="Edit Course">
                              <Pencil style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => handleDelete(c)}
                              title="Delete Course"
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
          Showing {startIndex}–{endIndex} of {filteredCourses.length}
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
        title={editingId ? 'Edit Course' : 'Add Course'}
        maxWidth="560px"
        footer={
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="course-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Course'}
            </Button>
          </div>
        }
      >
        <form
          id="course-form"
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

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                <label className="text-xs font-semibold text-zinc-900 dark:text-white">Batch</label>
                <select
                  value={formData.batchId}
                  onChange={(e) => setFormData({ ...formData, batchId: e.target.value, semesterId: '' })}
                  className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md outline-none cursor-pointer"
                  style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                >
                  <option value="">Select Batch (Optional)</option>
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                <label className="text-xs font-semibold text-zinc-900 dark:text-white">Semester</label>
                <select
                  value={formData.semesterId}
                  onChange={(e) => setFormData({ ...formData, semesterId: e.target.value })}
                  className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md outline-none cursor-pointer"
                  style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                >
                  <option value="">Select Semester (Optional)</option>
                  {semesters
                    .filter((s) => !formData.batchId || s.batchId === formData.batchId)
                    .map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} (Sem {s.number})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Credits</label>
              <input
                type="number"
                min="1"
                max="12"
                required
                value={formData.credits}
                onChange={(e) => setFormData({ ...formData, credits: parseInt(e.target.value, 10) || 3 })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none"
                style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
              />
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
