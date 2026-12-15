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
import { adminApi, type AdminAcademicYearItem } from '../api';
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

  const yearFilterOptions = [
    { value: 'All', label: 'All Years' },
    { value: 'Current', label: 'Current' },
    { value: 'Past', label: 'Inactive' },
  ];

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
            placeholder="Search academic year..."
          />
        </div>

        <Select
          value={currentFilter}
          onChange={setCurrentFilter}
          options={yearFilterOptions}
          style={{ minWidth: '150px' }}
        />
      </section>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="720px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ minWidth: '200px', padding: '12px 16px' }}>Academic Year</TableHead>
                  <TableHead style={{ width: '140px', padding: '12px 12px' }}>Start Date</TableHead>
                  <TableHead style={{ width: '140px', padding: '12px 12px' }}>End Date</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Status</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Actions</TableHead>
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
                      <TableCell style={{ minWidth: '200px', padding: '12px 16px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate block">
                            {y.name}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
                          {y.startDate?.slice(0, 10) || '—'}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">
                          {y.endDate?.slice(0, 10) || '—'}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                        <Badge variant={y.isCurrent ? 'success' : 'neutral'} size="sm" hasDot>
                          {y.isCurrent ? 'Current' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Button variant="ghost" size="icon-sm" onClick={() => openEditModal(y)} title="Edit Year">
                            <Pencil style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleDelete(y)}
                            title="Delete Year"
                            className="text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                          >
                            <Trash2 style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                          </Button>
                        </div>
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
        currentPage={currentPage}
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
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="year-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Year'}
            </Button>
          </div>
        }
      >
        <form
          id="year-form"
          onSubmit={handleSubmit}
          style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0, boxSizing: 'border-box' }}
        >
          <div className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
            <Input
              label="Name"
              required
              placeholder="Academic year name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '20px' }}>
              <label className="cursor-pointer" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  checked={formData.isCurrent}
                  onChange={(e) => setFormData({ ...formData, isCurrent: e.target.checked })}
                />
                <span className="text-xs font-medium text-zinc-900 dark:text-white">Current Academic Year</span>
              </label>
            </div>

            <Input
              label="Start Date"
              type="date"
              required
              value={formData.startDate}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
            />

            <Input
              label="End Date"
              type="date"
              required
              value={formData.endDate}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </>
  );
}
