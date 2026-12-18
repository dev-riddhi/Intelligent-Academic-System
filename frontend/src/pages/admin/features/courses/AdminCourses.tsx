import { useStaffAccess } from '@/pages/employee/provider/StaffAccess';
import { useState, useMemo, useEffect } from 'react';
import { Plus, Download } from 'lucide-react';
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
  type AdminCourseItem,
  type AdminDepartmentItem,
  type AdminBatchItem,
  type AdminSemesterItem,
} from './api';
import { useDialog } from '@/provider/dialogContext';

const PAGE_SIZE = 10;

export default function AdminCourses() {
  const { canAny } = useStaffAccess();
  const canWrite = canAny('courses:write', 'academics:write');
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
      const [coursesRes, optionsRes] = await Promise.allSettled([
        adminApi.getCourses(),
        adminApi.getCourseOptions(),
      ]);

      if (coursesRes.status === 'fulfilled' && coursesRes.value.data) {
        setCourses(coursesRes.value.data);
      }
      if (optionsRes.status === 'fulfilled' && optionsRes.value.data) {
        setDepartments(optionsRes.value.data.departments || []);
        setBatches(optionsRes.value.data.batches || []);
        setSemesters(optionsRes.value.data.semesters || []);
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
    const q = searchTerm.trim().toLowerCase();
    return courses.filter((c) => {
      const matchesSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        (c.department?.name && c.department.name.toLowerCase().includes(q));

      const matchesDept =
        selectedDept === 'All' ||
        c.departmentId === selectedDept ||
        c.department?.code === selectedDept;

      return matchesSearch && matchesDept;
    });
  }, [courses, searchTerm, selectedDept]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, selectedDept]);

  const availableSemesters = useMemo(() => {
    const selectedBatch = batches.find((b) => b.id === formData.batchId);
    const matching = semesters.filter(
      (s) => !formData.batchId || s.batchId === formData.batchId || s.batch?.id === formData.batchId
    );
    const list = matching.length > 0
      ? matching
      : (selectedBatch?.semesters || []).map((s) => ({
          id: s.id,
          batchId: selectedBatch?.id || null,
          name: s.name,
          number: s.number,
        }));
    return [...list].sort((a, b) => a.number - b.number);
  }, [semesters, batches, formData.batchId]);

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

  return (
    <>
      <PageHeader
        title="Courses"
        actions={
          <>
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
              disabled={!canWrite} onClick={openCreateModal}
            >
              Add Course
            </Button>
          </>
        }
      />

      <ListToolbar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search by code or course title..."
        filters={[
          {
            value: selectedDept,
            onChange: setSelectedDept,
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
            <Table minWidth="740px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '120px', padding: '12px 16px' }}>Code</TableHead>
                  <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>Course Title</TableHead>
                  <TableHead style={{ width: '200px', padding: '12px 12px' }}>Department</TableHead>
                  <TableHead align="right" style={{ width: '90px', padding: '12px 12px' }}>
                    Credits
                  </TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>
                    Actions
                  </TableHead>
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
                          <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate block">
                            {c.name}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: '200px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">
                            {deptName}
                          </span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '90px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                            {c.credits}.0
                          </span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                          {canWrite && <RowActions
                            editTitle="Edit Course"
                            deleteTitle="Delete Course"
                            onEdit={() => openEditModal(c)}
                            onDelete={() => handleDelete(c)}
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
          <ModalFooter
            formId="course-form"
            onCancel={() => setIsModalOpen(false)}
            submitLabel="Save Course"
            isSubmitting={isSubmitting}
          />
        }
      >
        <form id="course-form" onSubmit={handleSubmit}>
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

              <FormField label="Credits" required>
                <Input
                  type="number"
                  min="1"
                  max="12"
                  required
                  value={formData.credits}
                  onChange={(e) =>
                    setFormData({ ...formData, credits: parseInt(e.target.value, 10) || 3 })
                  }
                />
              </FormField>

              <FormField label="Batch">
                <Select
                  value={formData.batchId}
                  onChange={(e) =>
                    setFormData({ ...formData, batchId: e.target.value, semesterId: '' })
                  }
                  placeholder="Select Batch (Optional)"
                  options={batches.map((b) => ({ value: b.id, label: b.name }))}
                />
              </FormField>

              <FormField label="Semester">
                <Select
                  value={formData.semesterId}
                  onChange={(e) => setFormData({ ...formData, semesterId: e.target.value })}
                  placeholder={formData.batchId && availableSemesters.length === 0 ? 'No semesters for this batch' : 'Select Semester (Optional)'}
                  options={availableSemesters.map((s) => ({
                    value: s.id,
                    label: `${s.name} (Sem ${s.number})`,
                  }))}
                />
              </FormField>
            </FormGrid>
          </FormStack>
        </form>
      </Modal>
    </>
  );
}
