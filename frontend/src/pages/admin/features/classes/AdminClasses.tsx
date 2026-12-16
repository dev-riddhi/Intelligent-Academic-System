import { useState, useEffect, useMemo } from 'react';
import { Plus, Loader2, Search, Pencil, Trash2, ChevronDown } from 'lucide-react';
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
  Dropdown,
} from '@/components/common';
import {
  adminApi,
  type AdminClassItem,
  type AdminBatchItem,
  type AdminSemesterItem,
  type AdminRoomItem,
} from '@/pages/admin/api';
import { useDialog } from '@/provider/dialogContext';

export default function AdminClasses() {
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [classes, setClasses] = useState<AdminClassItem[]>([]);
  const [batches, setBatches] = useState<AdminBatchItem[]>([]);
  const [semesters, setSemesters] = useState<AdminSemesterItem[]>([]);
  const [rooms, setRooms] = useState<AdminRoomItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [batchFilter, setBatchFilter] = useState('All');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    batchId: '',
    semesterId: '',
    roomId: '',
    name: '',
    section: 'A',
    capacity: 60,
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [cRes, bRes, sRes, rRes] = await Promise.allSettled([
        adminApi.getClasses(),
        adminApi.getBatches(),
        adminApi.getSemesters(),
        adminApi.getRooms(),
      ]);
      if (cRes.status === 'fulfilled' && cRes.value.data) setClasses(cRes.value.data);
      if (bRes.status === 'fulfilled' && bRes.value.data) {
        setBatches(bRes.value.data);
        if (bRes.value.data.length > 0 && !formData.batchId) {
          setFormData((prev) => ({ ...prev, batchId: bRes.value.data[0].id }));
        }
      }
      if (sRes.status === 'fulfilled' && sRes.value.data) setSemesters(sRes.value.data);
      if (rRes.status === 'fulfilled' && rRes.value.data) setRooms(rRes.value.data);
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
      batchId: batches[0]?.id || '',
      semesterId: '',
      roomId: '',
      name: '',
      section: 'A',
      capacity: 60,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (c: AdminClassItem) => {
    setEditingId(c.id);
    setFormData({
      batchId: c.batchId,
      semesterId: c.semesterId || '',
      roomId: c.roomId || '',
      name: c.name,
      section: c.section,
      capacity: c.capacity,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.batchId || !formData.name.trim()) return;
    try {
      setIsSubmitting(true);
      const payload = {
        batchId: formData.batchId,
        semesterId: formData.semesterId || null,
        roomId: formData.roomId || null,
        name: formData.name.trim(),
        section: formData.section.trim() || 'A',
        capacity: Number(formData.capacity) || 60,
      };
      if (editingId) {
        await adminApi.updateClass(editingId, payload);
      } else {
        await adminApi.createClass(payload);
      }
      setIsModalOpen(false);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err?.message || 'Could not save class.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (c: AdminClassItem) => {
    const ok = await confirmDialog({
      title: 'Delete Class',
      message: `Delete class "${c.name} (${c.section})"?`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;
    await adminApi.deleteClass(c.id);
    await fetchData();
  };

  const filtered = useMemo(() => {
    return classes.filter((c) => {
      const matchesSearch =
        !searchTerm.trim() ||
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.section.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (c.batch?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBatch = batchFilter === 'All' || c.batchId === batchFilter;
      return matchesSearch && matchesBatch;
    });
  }, [classes, searchTerm, batchFilter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
      <section
        className="border-b border-zinc-200 dark:border-zinc-800"
        style={{
          width: '100%',
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          paddingBottom: '16px',
          boxSizing: 'border-box',
        }}
      >
        <h1 className="text-slate-900 dark:text-white font-bold tracking-tight" style={{ fontSize: '24px', lineHeight: 1.2, margin: 0 }}>
          Classes
        </h1>
        <Button
          variant="primary"
          size="md"
          leftIcon={<Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
          onClick={openCreateModal}
        >
          Add Class
        </Button>
      </section>

      <section style={{ width: '100%', minWidth: 0, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '12px', boxSizing: 'border-box' }}>
        <div
          className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', maxWidth: '300px', minWidth: 0, height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
        >
          <Search className="text-zinc-400 pointer-events-none" style={{ width: '14px', height: '14px', flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Search class, section, batch..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="text-xs text-zinc-900 dark:text-white placeholder-zinc-400 bg-transparent outline-none"
            style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
          />
        </div>

        <Dropdown
          align="left"
          width="220px"
          triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded"
          triggerStyle={{ height: '36px', padding: '6px 12px', minWidth: '180px', display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', boxSizing: 'border-box' }}
          trigger={
            <>
              <span className="truncate">
                {batchFilter === 'All' ? 'All Batches' : batches.find((b) => b.id === batchFilter)?.name || 'All Batches'}
              </span>
              <ChevronDown style={{ width: '14px', height: '14px', flexShrink: 0 }} />
            </>
          }
          items={[
            { label: 'All Batches', checked: batchFilter === 'All', onClick: () => setBatchFilter('All') },
            ...batches.map((b) => ({
              label: b.name,
              checked: batchFilter === b.id,
              onClick: () => setBatchFilter(b.id),
            })),
          ]}
        />
      </section>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="680px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '180px', padding: '12px 16px' }}>Class Name</TableHead>
                  <TableHead style={{ width: '100px', padding: '12px 12px' }}>Section</TableHead>
                  <TableHead style={{ minWidth: '180px', padding: '12px 12px' }}>Batch</TableHead>
                  <TableHead style={{ width: '130px', padding: '12px 12px' }}>Room</TableHead>
                  <TableHead style={{ width: '100px', padding: '12px 12px' }}>Capacity</TableHead>
                  <TableHead style={{ width: '110px', padding: '12px 16px', textAlign: 'right' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} style={{ padding: '40px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }} className="text-xs text-zinc-500">
                        <Loader2 className="animate-spin" style={{ width: '16px', height: '16px' }} />
                        <span>Loading classes...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filtered.length === 0 ? (
                  <TableEmptyState colSpan={6} title="No classes found" description="Create a class assigned to a batch." />
                ) : (
                  filtered.map((c) => (
                    <TableRow key={c.id}>
                      <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{c.name}</span>
                      </TableCell>
                      <TableCell style={{ width: '100px', padding: '12px 12px' }}>
                        <Badge variant="neutral">Sec {c.section}</Badge>
                      </TableCell>
                      <TableCell style={{ minWidth: '180px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">{c.batch?.name || '—'}</span>
                      </TableCell>
                      <TableCell style={{ width: '130px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300">{c.room ? `${c.room.roomNumber}` : '—'}</span>
                      </TableCell>
                      <TableCell style={{ width: '100px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300">{c.capacity}</span>
                      </TableCell>
                      <TableCell style={{ width: '110px', padding: '12px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Button variant="ghost" size="sm" onClick={() => openEditModal(c)}>
                            <Pencil style={{ width: '14px', height: '14px' }} />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(c)}>
                            <Trash2 style={{ width: '14px', height: '14px' }} />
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

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Edit Class' : 'Add Class'}>
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Batch</label>
            <Dropdown
              align="left"
              width="100%"
              triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md"
              triggerStyle={{ width: '100%', height: '36px', padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', boxSizing: 'border-box' }}
              trigger={
                <>
                  <span className="truncate">
                    {batches.find((b) => b.id === formData.batchId)?.name || 'Select Batch'}
                  </span>
                  <ChevronDown style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                </>
              }
              items={batches.map((b) => ({
                label: b.name,
                checked: formData.batchId === b.id,
                onClick: () => setFormData({ ...formData, batchId: b.id, semesterId: '' }),
              }))}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Class Name</label>
              <input
                type="text"
                required
                placeholder="e.g. CSE-A"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Section</label>
              <input
                type="text"
                required
                value={formData.section}
                onChange={(e) => setFormData({ ...formData, section: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Capacity</label>
              <input
                type="number"
                min={1}
                value={formData.capacity}
                onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value, 10) || 60 })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Semester (Optional)</label>
              <Dropdown
                align="left"
                width="220px"
                triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md"
                triggerStyle={{ width: '100%', height: '36px', padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', boxSizing: 'border-box' }}
                trigger={
                  <>
                    <span className="truncate">
                      {semesters.find((s) => s.id === formData.semesterId)?.name || 'None'}
                    </span>
                    <ChevronDown style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                  </>
                }
                items={[
                  { label: 'None', checked: !formData.semesterId, onClick: () => setFormData({ ...formData, semesterId: '' }) },
                  ...semesters
                    .filter((s) => !formData.batchId || s.batchId === formData.batchId)
                    .map((s) => ({
                      label: s.name,
                      checked: formData.semesterId === s.id,
                      onClick: () => setFormData({ ...formData, semesterId: s.id }),
                    })),
                ]}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Room (Optional)</label>
              <Dropdown
                align="left"
                width="220px"
                triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md"
                triggerStyle={{ width: '100%', height: '36px', padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', boxSizing: 'border-box' }}
                trigger={
                  <>
                    <span className="truncate">
                      {(() => {
                        const r = rooms.find((rm) => rm.id === formData.roomId);
                        return r ? `${r.name} (${r.roomNumber})` : 'None';
                      })()}
                    </span>
                    <ChevronDown style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                  </>
                }
                items={[
                  { label: 'None', checked: !formData.roomId, onClick: () => setFormData({ ...formData, roomId: '' }) },
                  ...rooms.map((r) => ({
                    label: `${r.name} (${r.roomNumber})`,
                    checked: formData.roomId === r.id,
                    onClick: () => setFormData({ ...formData, roomId: r.id }),
                  })),
                ]}
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '8px' }}>
            <Button type="button" variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : editingId ? 'Update Class' : 'Create Class'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
