import { useState, useEffect, useMemo } from 'react';
import { Plus, Loader2, Search, Pencil, Trash2, Building2 } from 'lucide-react';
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
  type AdminBuildingItem,
  type AdminRoomItem,
} from '../api';
import { useDialog } from '@/provider/dialogContext';

export default function AdminRooms() {
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [buildings, setBuildings] = useState<AdminBuildingItem[]>([]);
  const [rooms, setRooms] = useState<AdminRoomItem[]>([]);
  const [activeTab, setActiveTab] = useState<'rooms' | 'buildings'>('rooms');
  const [searchTerm, setSearchTerm] = useState('');
  const [buildingFilter, setBuildingFilter] = useState('All');

  // Building modal
  const [isBuildingModalOpen, setIsBuildingModalOpen] = useState(false);
  const [editingBuildingId, setEditingBuildingId] = useState<string | null>(null);
  const [isSavingBuilding, setIsSavingBuilding] = useState(false);
  const [buildingForm, setBuildingForm] = useState({
    name: '',
    code: '',
    address: '',
    floors: 1,
    description: '',
  });

  // Room modal
  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [isSavingRoom, setIsSavingRoom] = useState(false);
  const [roomForm, setRoomForm] = useState({
    buildingId: '',
    name: '',
    roomNumber: '',
    floor: 1,
    capacity: 40,
    roomType: 'CLASSROOM',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [bRes, rRes] = await Promise.allSettled([
        adminApi.getBuildings(),
        adminApi.getRooms(),
      ]);
      if (bRes.status === 'fulfilled' && bRes.value.data) {
        setBuildings(bRes.value.data);
        if (bRes.value.data.length > 0 && !roomForm.buildingId) {
          setRoomForm((prev) => ({ ...prev, buildingId: bRes.value.data[0].id }));
        }
      }
      if (rRes.status === 'fulfilled' && rRes.value.data) {
        setRooms(rRes.value.data);
      }
    } catch (err) {
      console.error('Failed to load buildings & rooms:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSaveBuilding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buildingForm.name.trim() || !buildingForm.code.trim()) return;
    try {
      setIsSavingBuilding(true);
      if (editingBuildingId) {
        await adminApi.updateBuilding(editingBuildingId, {
          name: buildingForm.name.trim(),
          code: buildingForm.code.trim(),
          address: buildingForm.address.trim() || undefined,
          floors: Number(buildingForm.floors) || 1,
          description: buildingForm.description.trim() || undefined,
        });
      } else {
        await adminApi.createBuilding({
          name: buildingForm.name.trim(),
          code: buildingForm.code.trim(),
          address: buildingForm.address.trim() || undefined,
          floors: Number(buildingForm.floors) || 1,
          description: buildingForm.description.trim() || undefined,
        });
      }
      setIsBuildingModalOpen(false);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err.message || 'Could not save building.',
        variant: 'danger',
      });
    } finally {
      setIsSavingBuilding(false);
    }
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!roomForm.buildingId || !roomForm.name.trim() || !roomForm.roomNumber.trim()) return;
    try {
      setIsSavingRoom(true);
      if (editingRoomId) {
        await adminApi.updateRoom(editingRoomId, {
          buildingId: roomForm.buildingId,
          name: roomForm.name.trim(),
          roomNumber: roomForm.roomNumber.trim(),
          floor: Number(roomForm.floor) || 0,
          capacity: Number(roomForm.capacity) || 30,
          roomType: roomForm.roomType,
        });
      } else {
        await adminApi.createRoom({
          buildingId: roomForm.buildingId,
          name: roomForm.name.trim(),
          roomNumber: roomForm.roomNumber.trim(),
          floor: Number(roomForm.floor) || 0,
          capacity: Number(roomForm.capacity) || 30,
          roomType: roomForm.roomType,
        });
      }
      setIsRoomModalOpen(false);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err.message || 'Could not save room.',
        variant: 'danger',
      });
    } finally {
      setIsSavingRoom(false);
    }
  };

  const handleDeleteBuilding = async (b: AdminBuildingItem) => {
    const confirmed = await confirmDialog({
      title: 'Delete Building',
      message: `Delete building "${b.name}" (${b.code}) and all its rooms?`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!confirmed) return;
    try {
      await adminApi.deleteBuilding(b.id);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Delete Failed',
        message: err.message || 'Could not delete building.',
        variant: 'danger',
      });
    }
  };

  const handleDeleteRoom = async (r: AdminRoomItem) => {
    const confirmed = await confirmDialog({
      title: 'Delete Room',
      message: `Delete room "${r.name}" (${r.roomNumber})?`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!confirmed) return;
    try {
      await adminApi.deleteRoom(r.id);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Delete Failed',
        message: err.message || 'Could not delete room.',
        variant: 'danger',
      });
    }
  };

  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      const matchesSearch =
        !searchTerm.trim() ||
        r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.roomNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.building?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesBuilding =
        buildingFilter === 'All' || r.buildingId === buildingFilter;
      return matchesSearch && matchesBuilding;
    });
  }, [rooms, searchTerm, buildingFilter]);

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
          Buildings &amp; Rooms
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <Button
            variant="secondary"
            size="md"
            leftIcon={<Building2 style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            onClick={() => {
              setEditingBuildingId(null);
              setBuildingForm({ name: '', code: '', address: '', floors: 1, description: '' });
              setIsBuildingModalOpen(true);
            }}
          >
            Add Building
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            onClick={() => {
              setEditingRoomId(null);
              setRoomForm({
                buildingId: buildings[0]?.id || '',
                name: '',
                roomNumber: '',
                floor: 1,
                capacity: 40,
                roomType: 'CLASSROOM',
              });
              setIsRoomModalOpen(true);
            }}
          >
            Add Room
          </Button>
        </div>
      </section>

      <section style={{ width: '100%', minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Button
            variant={activeTab === 'rooms' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('rooms')}
          >
            Rooms ({rooms.length})
          </Button>
          <Button
            variant={activeTab === 'buildings' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveTab('buildings')}
          >
            Buildings ({buildings.length})
          </Button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div
            className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 focus-within:border-black dark:focus-within:border-white transition-colors"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', maxWidth: '300px', minWidth: 0, height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
          >
            <Search className="text-zinc-400 pointer-events-none" style={{ width: '14px', height: '14px', flexShrink: 0 }} />
            <input
              type="text"
              placeholder={activeTab === 'rooms' ? 'Search room, number, building...' : 'Search building, code...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs text-zinc-900 dark:text-white placeholder-zinc-400 bg-transparent outline-none"
              style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
            />
          </div>

          {activeTab === 'rooms' && (
            <select
              value={buildingFilter}
              onChange={(e) => setBuildingFilter(e.target.value)}
              className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded outline-none cursor-pointer"
              style={{ height: '36px', padding: '6px 12px', minWidth: '180px', boxSizing: 'border-box' }}
            >
              <option value="All">All Buildings ({buildings.length})</option>
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
          )}
        </div>
      </section>

      {activeTab === 'buildings' ? (
        <Card>
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="640px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '200px', padding: '12px 16px' }}>Building Name</TableHead>
                    <TableHead style={{ width: '110px', padding: '12px 12px' }}>Code</TableHead>
                    <TableHead style={{ minWidth: '180px', padding: '12px 12px' }}>Address</TableHead>
                    <TableHead style={{ width: '100px', padding: '12px 12px' }}>Floors</TableHead>
                    <TableHead style={{ width: '110px', padding: '12px 16px', textAlign: 'right' }}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={5} style={{ padding: '40px 16px', textAlign: 'center' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }} className="text-xs text-zinc-500">
                          <Loader2 className="animate-spin" style={{ width: '16px', height: '16px' }} />
                          <span>Loading buildings...</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : buildings.filter((b) =>
                      !searchTerm.trim() ||
                      b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      b.code.toLowerCase().includes(searchTerm.toLowerCase())
                    ).length === 0 ? (
                    <TableEmptyState colSpan={5} title="No buildings found" description="Click Add Building to create one." />
                  ) : (
                    buildings
                      .filter((b) =>
                        !searchTerm.trim() ||
                        b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        b.code.toLowerCase().includes(searchTerm.toLowerCase())
                      )
                      .map((b) => (
                        <TableRow key={b.id}>
                          <TableCell style={{ width: '200px', padding: '12px 16px' }}>
                            <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{b.name}</span>
                          </TableCell>
                          <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                            <Badge variant="neutral">{b.code}</Badge>
                          </TableCell>
                          <TableCell style={{ minWidth: '180px', padding: '12px 12px' }}>
                            <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">{b.address || '—'}</span>
                          </TableCell>
                          <TableCell style={{ width: '100px', padding: '12px 12px' }}>
                            <span className="text-xs text-zinc-700 dark:text-zinc-300">{b.floors}</span>
                          </TableCell>
                          <TableCell style={{ width: '110px', padding: '12px 16px', textAlign: 'right' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  setEditingBuildingId(b.id);
                                  setBuildingForm({
                                    name: b.name,
                                    code: b.code,
                                    address: b.address || '',
                                    floors: b.floors,
                                    description: b.description || '',
                                  });
                                  setIsBuildingModalOpen(true);
                                }}
                              >
                                <Pencil style={{ width: '14px', height: '14px' }} />
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => handleDeleteBuilding(b)}>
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
      ) : (
      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="720px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '180px', padding: '12px 16px' }}>Room</TableHead>
                  <TableHead style={{ width: '110px', padding: '12px 12px' }}>Number</TableHead>
                  <TableHead style={{ minWidth: '160px', padding: '12px 12px' }}>Building</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Type</TableHead>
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
                        <span>Loading buildings &amp; rooms...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredRooms.length === 0 ? (
                  <TableEmptyState colSpan={6} title="No rooms found" description="Add a building first, then create rooms." />
                ) : (
                  filteredRooms.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{r.name}</span>
                      </TableCell>
                      <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300">{r.roomNumber}</span>
                      </TableCell>
                      <TableCell style={{ minWidth: '160px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">
                          {r.building?.name || '—'} {r.building?.code ? `(${r.building.code})` : ''}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                        <Badge variant="neutral">{r.roomType}</Badge>
                      </TableCell>
                      <TableCell style={{ width: '100px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300">{r.capacity} seats</span>
                      </TableCell>
                      <TableCell style={{ width: '110px', padding: '12px 16px', textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setEditingRoomId(r.id);
                              setRoomForm({
                                buildingId: r.buildingId,
                                name: r.name,
                                roomNumber: r.roomNumber,
                                floor: r.floor,
                                capacity: r.capacity,
                                roomType: r.roomType,
                              });
                              setIsRoomModalOpen(true);
                            }}
                          >
                            <Pencil style={{ width: '14px', height: '14px' }} />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDeleteRoom(r)}>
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
      )}

      <Modal
        isOpen={isBuildingModalOpen}
        onClose={() => setIsBuildingModalOpen(false)}
        title={editingBuildingId ? 'Edit Building' : 'Add Building'}
      >
        <form onSubmit={handleSaveBuilding} style={{ display: 'flex', flexDirection: 'column', gap: '14px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Building Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Science Block"
                value={buildingForm.name}
                onChange={(e) => setBuildingForm({ ...buildingForm, name: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Code</label>
              <input
                type="text"
                required
                placeholder="e.g. SCI"
                value={buildingForm.code}
                onChange={(e) => setBuildingForm({ ...buildingForm, code: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Address / Location</label>
              <input
                type="text"
                placeholder="North Campus"
                value={buildingForm.address}
                onChange={(e) => setBuildingForm({ ...buildingForm, address: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Floors</label>
              <input
                type="number"
                min={1}
                value={buildingForm.floors}
                onChange={(e) => setBuildingForm({ ...buildingForm, floors: parseInt(e.target.value, 10) || 1 })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '8px' }}>
            <Button type="button" variant="secondary" size="md" onClick={() => setIsBuildingModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" disabled={isSavingBuilding}>
              {isSavingBuilding ? 'Saving...' : 'Save Building'}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isRoomModalOpen}
        onClose={() => setIsRoomModalOpen(false)}
        title={editingRoomId ? 'Edit Room' : 'Add Room'}
      >
        <form onSubmit={handleSaveRoom} style={{ display: 'flex', flexDirection: 'column', gap: '14px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Building</label>
            <select
              required
              value={roomForm.buildingId}
              onChange={(e) => setRoomForm({ ...roomForm, buildingId: e.target.value })}
              className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md outline-none"
              style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
            >
              {buildings.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Room Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Lecture Hall A"
                value={roomForm.name}
                onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Room Number</label>
              <input
                type="text"
                required
                placeholder="e.g. 101"
                value={roomForm.roomNumber}
                onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              />
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Floor</label>
              <input
                type="number"
                min={0}
                value={roomForm.floor}
                onChange={(e) => setRoomForm({ ...roomForm, floor: parseInt(e.target.value, 10) || 0 })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Capacity</label>
              <input
                type="number"
                min={1}
                value={roomForm.capacity}
                onChange={(e) => setRoomForm({ ...roomForm, capacity: parseInt(e.target.value, 10) || 30 })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Type</label>
              <select
                value={roomForm.roomType}
                onChange={(e) => setRoomForm({ ...roomForm, roomType: e.target.value })}
                className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md outline-none"
                style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              >
                <option value="CLASSROOM">Classroom</option>
                <option value="LAB">Lab</option>
                <option value="AUDITORIUM">Auditorium</option>
                <option value="SEMINAR">Seminar</option>
              </select>
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '8px' }}>
            <Button type="button" variant="secondary" size="md" onClick={() => setIsRoomModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" disabled={isSavingRoom}>
              {isSavingRoom ? 'Saving...' : 'Save Room'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
