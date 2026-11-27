import { useState, useEffect, useMemo } from 'react';
import { Plus, Loader2, Search, Pencil, Trash2 } from 'lucide-react';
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

  const startIndex = filteredYears.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(currentPage * PAGE_SIZE, filteredYears.length);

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
          Academic Years
        </h1>
        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
          onClick={openCreateModal}
        >
          Add Year
        </Button>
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
            placeholder="Search academic year..."
            className="text-xs text-zinc-900 dark:text-white placeholder-zinc-400 bg-transparent outline-none"
            style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
          />
        </div>

        <select
          value={currentFilter}
          onChange={(e) => setCurrentFilter(e.target.value)}
          className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded outline-none cursor-pointer"
          style={{ height: '36px', padding: '6px 12px', minWidth: '140px', boxSizing: 'border-box' }}
        >
          <option value="All">All Years</option>
          <option value="Current">Current</option>
          <option value="Past">Inactive</option>
        </select>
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
                  <TableRow>
                    <TableCell colSpan={5}>
                      <div
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 0', gap: '8px', boxSizing: 'border-box' }}
                        className="text-zinc-500 text-xs"
                      >
                        <Loader2 style={{ width: '16px', height: '16px', flexShrink: 0 }} className="animate-spin text-zinc-400" />
                        <span>Loading academic years...</span>
                      </div>
                    </TableCell>
                  </TableRow>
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
          Showing {startIndex}–{endIndex} of {filteredYears.length}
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Name</label>
              <input
                type="text"
                required
                placeholder="Academic year name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none"
                style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '24px' }}>
              <label className="cursor-pointer" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <input
                  type="checkbox"
                  checked={formData.isCurrent}
                  onChange={(e) => setFormData({ ...formData, isCurrent: e.target.checked })}
                />
                <span className="text-xs font-medium text-zinc-900 dark:text-white">Current Academic Year</span>
              </label>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Start Date</label>
              <input
                type="date"
                required
                value={formData.startDate}
                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none"
                style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">End Date</label>
              <input
                type="date"
                required
                value={formData.endDate}
                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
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
