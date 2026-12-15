import { useState, useMemo, useEffect } from 'react';
import { Plus, Download, Pencil, Trash2 } from 'lucide-react';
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
import {
  adminApi,
  type AdminCourseItem,
  type AdminDepartmentItem,
  type AdminProgramItem,
} from '../api';
import { useDialog } from '@/provider/dialogContext';

const PAGE_SIZE = 10;

export default function AdminCourses() {
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [courses, setCourses] = useState<AdminCourseItem[]>([]);
  const [departments, setDepartments] = useState<AdminDepartmentItem[]>([]);
  const [programs, setPrograms] = useState<AdminProgramItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    departmentId: '',
    programId: '',
    name: '',
    code: '',
    credits: 3,
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [coursesRes, deptsRes, progsRes] = await Promise.allSettled([
        adminApi.getCourses(),
        adminApi.getDepartments(),
        adminApi.getPrograms(),
      ]);

      if (coursesRes.status === 'fulfilled' && coursesRes.value.data) {
        setCourses(coursesRes.value.data);
      }
      if (deptsRes.status === 'fulfilled' && deptsRes.value.data) {
        setDepartments(deptsRes.value.data);
      }
      if (progsRes.status === 'fulfilled' && progsRes.value.data) {
        setPrograms(progsRes.value.data);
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
      programId: programs[0]?.id || '',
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
      programId: c.programId || programs[0]?.id || '',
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
        programId: formData.programId,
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

  const deptFilterOptions = [
    { value: 'All', label: 'All Departments' },
    ...departments.map((d) => ({ value: d.code, label: d.name })),
  ];

  const deptFormOptions = departments.map((d) => ({
    value: d.id,
    label: `${d.name} (${d.code})`,
  }));

  const programFormOptions = programs.map((p) => ({
    value: p.id,
    label: `${p.name} (${p.code})`,
  }));

  return (
    <>
      <PageHeader
        title="Courses"
        actions={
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
            placeholder="Search by code or course title..."
          />
        </div>

        <Select
          value={selectedDept}
          onChange={setSelectedDept}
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
                  <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>Course Title</TableHead>
                  <TableHead style={{ width: '200px', padding: '12px 12px' }}>Department</TableHead>
                  <TableHead align="right" style={{ width: '90px', padding: '12px 12px' }}>Credits</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={5} message="Loading courses..." />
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
                        <TableCell style={{ width: '120px', padding: '12px 16px' }}>
                          <Badge variant="neutral" size="sm">
                            {c.code}
                          </Badge>
                        </TableCell>
                        <TableCell style={{ minWidth: '220px', padding: '12px 12px' }}>
                          <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate block">
                              {c.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell style={{ width: '200px', padding: '12px 12px' }}>
                          <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">
                              {deptName}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell align="right" style={{ width: '90px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                            {c.credits}.0
                          </span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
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

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredCourses.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />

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
            <Select
              label="Program"
              fullWidth
              value={formData.programId}
              onChange={(val) => setFormData({ ...formData, programId: val })}
              options={programFormOptions}
              placeholder="Select program..."
            />
            <Input
              label="Credits"
              type="number"
              min="1"
              max="12"
              required
              value={formData.credits}
              onChange={(e) => setFormData({ ...formData, credits: parseInt(e.target.value, 10) || 3 })}
            />
          </div>
        </form>
      </Modal>
    </>
  );
}
