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
import { adminApi, type AdminAcademicYearItem } from './api';
import { useDialog } from '@/provider/dialogContext';

const PAGE_SIZE = 10;

export default function AdminYears() {
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [years, setYears] = useState<AdminAcademicYearItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentFilter, setCurrentFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getYears();
      if (res.data) {
        setYears(res.data);
      }
    } catch (err) {
      console.error('Failed to load academic years:', err);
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
      startDate: new Date().toISOString().split('T')[0],
      endDate: new Date(Date.now() + 270 * 86400000).toISOString().split('T')[0],
      isCurrent: false,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (y: AdminAcademicYearItem) => {
    setEditingId(y.id);
    setFormData({
      name: y.name,
      startDate: y.startDate?.slice(0, 10) || '',
      endDate: y.endDate?.slice(0, 10) || '',
      isCurrent: Boolean(y.isCurrent),
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const payload = {
        name: formData.name.trim(),
        startDate: formData.startDate,
        endDate: formData.endDate,
        isCurrent: formData.isCurrent,
      };
      if (editingId) {
        await adminApi.updateYear(editingId, payload);
      } else {
        await adminApi.createYear(payload);
      }
      setIsModalOpen(false);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err?.message || 'Unable to save academic year.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (y: AdminAcademicYearItem) => {
    const confirmed = await confirmDialog({
      title: 'Delete Academic Year',
      message: `Delete ${y.name}?`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      await adminApi.deleteYear(y.id);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Delete Failed',
        message: err?.message || 'Unable to delete academic year.',
        variant: 'danger',
      });
    }
  };

  const filteredYears = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return years.filter((y) => {
      const matchesSearch = !q || y.name.toLowerCase().includes(q);
      const matchesCurrent =
        currentFilter === 'All' ||
        (currentFilter === 'Current' && y.isCurrent) ||
        (currentFilter === 'Past' && !y.isCurrent);
      return matchesSearch && matchesCurrent;
    });
  }, [years, searchTerm, currentFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, currentFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredYears.length / PAGE_SIZE));
  const paginatedYears = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredYears.slice(start, start + PAGE_SIZE);
  }, [filteredYears, currentPage]);

  return (
    <>
      <PageHeader
        title="Academic Years"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            onClick={openCreateModal}
          >
            Add Year
          </Button>
        }
      />

      <ListToolbar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder="Search academic year..."
        filters={[
          {
            value: currentFilter,
            onChange: setCurrentFilter,
            ariaLabel: 'Filter by status',
            minWidth: '140px',
            options: [
              { value: 'All', label: 'All Years' },
              { value: 'Current', label: 'Current' },
              { value: 'Past', label: 'Inactive' },
            ],
          },
        ]}
      />

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="680px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '170px', padding: '12px 16px' }}>Academic Year</TableHead>
                  <TableHead style={{ width: '130px', padding: '12px 12px' }}>Start Date</TableHead>
                  <TableHead style={{ width: '130px', padding: '12px 12px' }}>End Date</TableHead>
                  <TableHead style={{ width: '110px', padding: '12px 12px' }}>Status</TableHead>
                  <TableHead align="right" style={{ width: '100px', padding: '12px 16px' }}>
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={5} message="Loading academic years..." />
                ) : paginatedYears.length === 0 ? (
                  <TableEmptyState title="No academic years found" colSpan={5} />
                ) : (
                  paginatedYears.map((y) => (
                    <TableRow key={y.id}>
                      <TableCell style={{ padding: '12px 16px' }}>
                        <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate block">
                          {y.name}
                        </span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
                          {y.startDate?.slice(0, 10) || '—'}
                        </span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
                          {y.endDate?.slice(0, 10) || '—'}
                        </span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <Badge variant={y.isCurrent ? 'success' : 'neutral'} size="sm" hasDot>
                          {y.isCurrent ? 'Current' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell align="right" style={{ padding: '12px 16px' }}>
                        <RowActions
                          editTitle="Edit Year"
                          deleteTitle="Delete Year"
                          onEdit={() => openEditModal(y)}
                          onDelete={() => handleDelete(y)}
                        />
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
        totalItems={filteredYears.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Academic Year' : 'Add Academic Year'}
        maxWidth="560px"
        footer={
          <ModalFooter
            formId="year-form"
            onCancel={() => setIsModalOpen(false)}
            submitLabel="Save Year"
            isSubmitting={isSubmitting}
          />
        }
      >
        <form id="year-form" onSubmit={handleSubmit}>
          <FormStack>
            <FormGrid>
              <FormField label="Name" required>
                <Input
                  required
                  placeholder="Academic year name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </FormField>

              <FormField label="Current Academic Year">
                <label
                  className="cursor-pointer"
                  style={{ display: 'flex', alignItems: 'center', gap: '8px', height: '36px', minWidth: 0 }}
                >
                  <input
                    type="checkbox"
                    checked={formData.isCurrent}
                    onChange={(e) => setFormData({ ...formData, isCurrent: e.target.checked })}
                    style={{ flexShrink: 0 }}
                  />
                  <span className="text-xs font-medium text-zinc-900 dark:text-white truncate">
                    Mark as current
                  </span>
                </label>
              </FormField>

              <FormField label="Start Date" required>
                <Input
                  type="date"
                  required
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                />
              </FormField>

              <FormField label="End Date" required>
                <Input
                  type="date"
                  required
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </FormField>
            </FormGrid>
          </FormStack>
        </form>
      </Modal>
    </>
  );
}
