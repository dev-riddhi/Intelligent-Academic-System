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
  FormGrid,
  FormStack,
  RowActions,
  Input,
  Pagination,
} from '@/components/common';
import { adminApi, type AdminDepartmentItem } from './api';
import { useDialog } from '@/provider/dialogContext';

const PAGE_SIZE = 10;

export default function AdminDepartments() {
  const { can } = useStaffAccess();
  const canWrite = can('academics:write');
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [departments, setDepartments] = useState<AdminDepartmentItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ name: '', code: '', description: '' });

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getDepartments();
      if (res.data) {
        setDepartments(res.data);
      }
    } catch (err) {
      console.error('Failed to load departments:', err);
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

  const openEditModal = (dept: AdminDepartmentItem) => {
    setEditingId(dept.id);
    setFormData({
      name: dept.name,
      code: dept.code,
      description: dept.description || '',
    });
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
        await adminApi.updateDepartment(editingId, payload);
      } else {
        await adminApi.createDepartment(payload);
      }
      setIsModalOpen(false);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err?.message || 'Unable to save department.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (dept: AdminDepartmentItem) => {
    const confirmed = await confirmDialog({
      title: 'Delete Department',
      message: `Delete ${dept.name} (${dept.code})?`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      await adminApi.deleteDepartment(dept.id);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Delete Failed',
        message: err?.message || 'Unable to delete department.',
        variant: 'danger',
      });
    }
  };

  const filteredDepartments = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return departments.filter((d) => {
      return (
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        (d.description && d.description.toLowerCase().includes(q))
      );
    });
  }, [departments, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filteredDepartments.length / PAGE_SIZE));
  const paginatedDepartments = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredDepartments.slice(start, start + PAGE_SIZE);
  }, [filteredDepartments, currentPage]);

  return (
    <>
      <PageHeader
        title="Departments"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            disabled={!canWrite} onClick={openCreateModal}
          >
            Add Department
          </Button>
        }
      />

      <ListToolbar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search department code or name..."
      />

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="690px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '120px', padding: '12px 16px' }}>Code</TableHead>
                  <TableHead style={{ width: '240px', padding: '12px 12px' }}>Department Name</TableHead>
                  <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>Description</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={4} message="Loading departments..." />
                ) : paginatedDepartments.length === 0 ? (
                  <TableEmptyState title="No departments found" colSpan={4} />
                ) : (
                  paginatedDepartments.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell style={{ width: '120px', padding: '12px 16px' }}>
                        <Badge variant="neutral" size="sm">
                          {d.code}
                        </Badge>
                      </TableCell>
                      <TableCell style={{ width: '240px', padding: '12px 12px' }}>
                        <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate block">
                          {d.name}
                        </span>
                      </TableCell>
                      <TableCell style={{ minWidth: '220px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate block">
                          {d.description || '—'}
                        </span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                        {canWrite && <RowActions
                          editTitle="Edit Department"
                          deleteTitle="Delete Department"
                          onEdit={() => openEditModal(d)}
                          onDelete={() => handleDelete(d)}
                        />}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Pagination
        page={currentPage}
        totalPages={totalPages}
        totalItems={filteredDepartments.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Department' : 'Add Department'}
        maxWidth="560px"
        footer={
          <ModalFooter
            formId="department-form"
            onCancel={() => setIsModalOpen(false)}
            submitLabel="Save Department"
            isSubmitting={isSubmitting}
          />
        }
      >
        <form id="department-form" onSubmit={handleSubmit}>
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
    </>
  );
}
