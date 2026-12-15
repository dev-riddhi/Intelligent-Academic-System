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
import { adminApi, type AdminRoomItem } from '../api';
import { useDialog } from '@/provider/dialogContext';

const PAGE_SIZE = 10;

export default function AdminRooms() {
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [rooms, setRooms] = useState<AdminRoomItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    building: '',
    roomNumber: '',
    capacity: '40',
    roomType: 'CLASSROOM' as AdminRoomItem['roomType'],
    isAvailable: true,
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await adminApi.getRooms();
      if (res.data) setRooms(res.data);
    } catch (err) {
      console.error('Failed to load rooms:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingId(null);
    setFormData({ building: '', roomNumber: '', capacity: '40', roomType: 'CLASSROOM', isAvailable: true });
    setIsModalOpen(true);
  };

  const openEditModal = (r: AdminRoomItem) => {
    setEditingId(r.id);
    setFormData({
      building: r.building,
      roomNumber: r.roomNumber,
      capacity: String(r.capacity),
      roomType: r.roomType,
      isAvailable: r.isAvailable,
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      const payload = {
        building: formData.building.trim(),
        roomNumber: formData.roomNumber.trim(),
        capacity: Math.max(1, parseInt(formData.capacity, 10) || 40),
        roomType: formData.roomType,
        isAvailable: formData.isAvailable,
      };
      if (editingId) {
        await adminApi.updateRoom(editingId, payload);
      } else {
        await adminApi.createRoom(payload);
      }
      setIsModalOpen(false);
      await fetchData();
    } catch (err: any) {
      await alertDialog({ title: 'Save Failed', message: err?.message || 'Unable to save room.', variant: 'danger' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (r: AdminRoomItem) => {
    const confirmed = await confirmDialog({
      title: 'Delete Room',
      message: `Delete ${r.building} - ${r.roomNumber}?`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      variant: 'danger',
    });
    if (!confirmed) return;

    try {
      await adminApi.deleteRoom(r.id);
      await fetchData();
    } catch (err: any) {
      await alertDialog({ title: 'Delete Failed', message: err?.message || 'Unable to delete room.', variant: 'danger' });
    }
  };

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return rooms.filter(
      (r) =>
        !q ||
        r.building.toLowerCase().includes(q) ||
        r.roomNumber.toLowerCase().includes(q) ||
        r.roomType.toLowerCase().includes(q)
    );
  }, [rooms, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  return (
    <>
      <PageHeader
        title="Buildings & Rooms"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            onClick={openCreateModal}
          >
            Add Room
          </Button>
        }
      />

      <section style={{ width: '100%', minWidth: 0, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '16px', boxSizing: 'border-box' }}>
        <div style={{ width: '100%', maxWidth: '320px', minWidth: 0, boxSizing: 'border-box' }}>
          <SearchInput
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onClear={() => setSearchTerm('')}
            placeholder="Search building, room, or type..."
          />
        </div>
      </section>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="720px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '180px', padding: '12px 16px' }}>Building</TableHead>
                  <TableHead style={{ width: '130px', padding: '12px 12px' }}>Room</TableHead>
                  <TableHead style={{ width: '140px', padding: '12px 12px' }}>Type</TableHead>
                  <TableHead align="right" style={{ width: '100px', padding: '12px 12px' }}>Capacity</TableHead>
                  <TableHead style={{ width: '110px', padding: '12px 12px' }}>Status</TableHead>
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={6} message="Loading rooms..." />
                ) : paginated.length === 0 ? (
                  <TableEmptyState title="No rooms found" colSpan={6} />
                ) : (
                  paginated.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate block">{r.building}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '130px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white">{r.roomNumber}</span>
                      </TableCell>
                      <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                        <Badge variant="neutral" size="sm">{r.roomType}</Badge>
                      </TableCell>
                      <TableCell align="right" style={{ width: '100px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">{r.capacity}</span>
                      </TableCell>
                      <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                        <Badge variant={r.isAvailable ? 'success' : 'warning'} size="sm" hasDot>
                          {r.isAvailable ? 'Available' : 'In Use'}
                        </Badge>
                      </TableCell>
                      <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Button variant="ghost" size="icon-sm" onClick={() => openEditModal(r)} title="Edit Room">
                            <Pencil style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleDelete(r)}
                            title="Delete Room"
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

      <Pagination currentPage={currentPage} totalPages={totalPages} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setCurrentPage} />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingId ? 'Edit Room' : 'Add Room'}
        maxWidth="540px"
        footer={
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" form="room-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Room'}
            </Button>
          </div>
        }
      >
        <form id="room-form" onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0, boxSizing: 'border-box' }}>
          <div className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
            <Input label="Building" required value={formData.building} onChange={(e) => setFormData({ ...formData, building: e.target.value })} />
            <Input label="Room Number" required value={formData.roomNumber} onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })} />
            <Input label="Capacity" type="number" min="1" required value={formData.capacity} onChange={(e) => setFormData({ ...formData, capacity: e.target.value })} />
            <Select
              label="Room Type"
              fullWidth
              value={formData.roomType}
              onChange={(val) => setFormData({ ...formData, roomType: val as AdminRoomItem['roomType'] })}
              options={[
                { value: 'CLASSROOM', label: 'Classroom' },
                { value: 'LAB', label: 'Laboratory' },
                { value: 'EXAM_HALL', label: 'Exam Hall' },
                { value: 'AUDITORIUM', label: 'Auditorium' },
              ]}
            />
          </div>
          <label className="cursor-pointer" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input
              type="checkbox"
              checked={formData.isAvailable}
              onChange={(e) => setFormData({ ...formData, isAvailable: e.target.checked })}
              style={{ flexShrink: 0 }}
            />
            <span className="text-xs font-medium text-zinc-900 dark:text-white">Available for scheduling</span>
          </label>
        </form>
      </Modal>
    </>
  );
}
