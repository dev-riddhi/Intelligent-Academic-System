import { useState, useEffect, useMemo } from 'react';
import { Plus, Building2 } from 'lucide-react';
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
} from '@/components/common';
import {
  adminApi,
  type AdminBuildingItem,
  type AdminRoomItem,
} from './api';
import { useDialog } from '@/provider/dialogContext';

const ROOM_TYPE_OPTIONS = [
  { value: 'CLASSROOM', label: 'Classroom' },
  { value: 'LAB', label: 'Lab' },
  { value: 'AUDITORIUM', label: 'Auditorium' },
  { value: 'SEMINAR', label: 'Seminar' },
];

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
      const payload = {
        name: buildingForm.name.trim(),
        code: buildingForm.code.trim(),
        address: buildingForm.address.trim() || undefined,
        floors: Number(buildingForm.floors) || 1,
        description: buildingForm.description.trim() || undefined,
      };
      if (editingBuildingId) {
        await adminApi.updateBuilding(editingBuildingId, payload);
      } else {
        await adminApi.createBuilding(payload);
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
      const payload = {
        buildingId: roomForm.buildingId,
        name: roomForm.name.trim(),
        roomNumber: roomForm.roomNumber.trim(),
        floor: Number(roomForm.floor) || 0,
        capacity: Number(roomForm.capacity) || 30,
        roomType: roomForm.roomType,
      };
      if (editingRoomId) {
        await adminApi.updateRoom(editingRoomId, payload);
      } else {
        await adminApi.createRoom(payload);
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

  const filteredBuildings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return buildings.filter(
      (b) => !q || b.name.toLowerCase().includes(q) || b.code.toLowerCase().includes(q)
    );
  }, [buildings, searchTerm]);

  const filteredRooms = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return rooms.filter((r) => {
      const matchesSearch =
        !q ||
        r.name.toLowerCase().includes(q) ||
        r.roomNumber.toLowerCase().includes(q) ||
        (r.building?.name || '').toLowerCase().includes(q);
      const matchesBuilding =
        buildingFilter === 'All' || r.buildingId === buildingFilter;
      return matchesSearch && matchesBuilding;
    });
  }, [rooms, searchTerm, buildingFilter]);

  return (
    <>
      <PageHeader
        title="Buildings & Rooms"
        actions={
          <>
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
          </>
        }
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
            width: '100%',
            minWidth: 0,
            boxSizing: 'border-box',
          }}
        >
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
      </PageHeader>

      <ListToolbar
        searchValue={searchTerm}
        onSearchChange={setSearchTerm}
        searchPlaceholder={
          activeTab === 'rooms'
            ? 'Search room, number, building...'
            : 'Search building, code...'
        }
        filters={
          activeTab === 'rooms'
            ? [
                {
                  value: buildingFilter,
                  onChange: setBuildingFilter,
                  ariaLabel: 'Filter by building',
                  minWidth: '180px',
                  options: [
                    { value: 'All', label: `All Buildings (${buildings.length})` },
                    ...buildings.map((b) => ({
                      value: b.id,
                      label: `${b.name} (${b.code})`,
                    })),
                  ],
                },
              ]
            : undefined
        }
      />

      {activeTab === 'buildings' ? (
        <Card>
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="640px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '180px', padding: '12px 16px' }}>Building Name</TableHead>
                    <TableHead style={{ width: '90px', padding: '12px 12px' }}>Code</TableHead>
                    <TableHead style={{ minWidth: '150px', padding: '12px 12px' }}>Address</TableHead>
                    <TableHead style={{ width: '90px', padding: '12px 12px' }}>Floors</TableHead>
                    <TableHead align="right" style={{ width: '100px', padding: '12px 16px' }}>
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={5} message="Loading buildings..." />
                  ) : filteredBuildings.length === 0 ? (
                    <TableEmptyState
                      colSpan={5}
                      title="No buildings found"
                      description="Click Add Building to create one."
                    />
                  ) : (
                    filteredBuildings.map((b) => (
                      <TableRow key={b.id}>
                        <TableCell style={{ width: '200px', padding: '12px 16px' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                            {b.name}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                          <Badge variant="neutral">{b.code}</Badge>
                        </TableCell>
                        <TableCell style={{ minWidth: '180px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">
                            {b.address || '—'}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: '100px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300">
                            {b.floors}
                          </span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                          <RowActions
                            editTitle="Edit Building"
                            deleteTitle="Delete Building"
                            onEdit={() => {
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
                            onDelete={() => handleDeleteBuilding(b)}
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
      ) : (
        <Card>
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="680px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '150px', padding: '12px 16px' }}>Room</TableHead>
                    <TableHead style={{ width: '90px', padding: '12px 12px' }}>Number</TableHead>
                    <TableHead style={{ minWidth: '130px', padding: '12px 12px' }}>Building</TableHead>
                    <TableHead style={{ width: '110px', padding: '12px 12px' }}>Type</TableHead>
                    <TableHead style={{ width: '80px', padding: '12px 12px' }}>Capacity</TableHead>
                    <TableHead align="right" style={{ width: '100px', padding: '12px 16px' }}>
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={6} message="Loading buildings & rooms..." />
                  ) : filteredRooms.length === 0 ? (
                    <TableEmptyState
                      colSpan={6}
                      title="No rooms found"
                      description="Add a building first, then create rooms."
                    />
                  ) : (
                    filteredRooms.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                            {r.name}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300">
                            {r.roomNumber}
                          </span>
                        </TableCell>
                        <TableCell style={{ minWidth: '160px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">
                            {r.building?.name || '—'}{' '}
                            {r.building?.code ? `(${r.building.code})` : ''}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                          <Badge variant="neutral">{r.roomType}</Badge>
                        </TableCell>
                        <TableCell style={{ width: '100px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300">
                            {r.capacity} seats
                          </span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                          <RowActions
                            editTitle="Edit Room"
                            deleteTitle="Delete Room"
                            onEdit={() => {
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
                            onDelete={() => handleDeleteRoom(r)}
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
      )}

      <Modal
        isOpen={isBuildingModalOpen}
        onClose={() => setIsBuildingModalOpen(false)}
        title={editingBuildingId ? 'Edit Building' : 'Add Building'}
        maxWidth="560px"
        footer={
          <ModalFooter
            formId="building-form"
            onCancel={() => setIsBuildingModalOpen(false)}
            submitLabel="Save Building"
            isSubmitting={isSavingBuilding}
          />
        }
      >
        <form id="building-form" onSubmit={handleSaveBuilding}>
          <FormStack>
            <FormGrid>
              <FormField label="Building Name" required>
                <Input
                  required
                  placeholder="e.g. Science Block"
                  value={buildingForm.name}
                  onChange={(e) => setBuildingForm({ ...buildingForm, name: e.target.value })}
                />
              </FormField>

              <FormField label="Code" required>
                <Input
                  required
                  placeholder="e.g. SCI"
                  value={buildingForm.code}
                  onChange={(e) => setBuildingForm({ ...buildingForm, code: e.target.value })}
                />
              </FormField>

              <FormField label="Address / Location">
                <Input
                  placeholder="North Campus"
                  value={buildingForm.address}
                  onChange={(e) => setBuildingForm({ ...buildingForm, address: e.target.value })}
                />
              </FormField>

              <FormField label="Floors">
                <Input
                  type="number"
                  min={1}
                  value={buildingForm.floors}
                  onChange={(e) =>
                    setBuildingForm({
                      ...buildingForm,
                      floors: parseInt(e.target.value, 10) || 1,
                    })
                  }
                />
              </FormField>
            </FormGrid>
          </FormStack>
        </form>
      </Modal>

      <Modal
        isOpen={isRoomModalOpen}
        onClose={() => setIsRoomModalOpen(false)}
        title={editingRoomId ? 'Edit Room' : 'Add Room'}
        maxWidth="600px"
        footer={
          <ModalFooter
            formId="room-form"
            onCancel={() => setIsRoomModalOpen(false)}
            submitLabel="Save Room"
            isSubmitting={isSavingRoom}
          />
        }
      >
        <form id="room-form" onSubmit={handleSaveRoom}>
          <FormStack>
            <FormField label="Building" required>
              <Select
                required
                value={roomForm.buildingId}
                onChange={(e) => setRoomForm({ ...roomForm, buildingId: e.target.value })}
                options={buildings.map((b) => ({
                  value: b.id,
                  label: `${b.name} (${b.code})`,
                }))}
              />
            </FormField>

            <FormGrid>
              <FormField label="Room Name" required>
                <Input
                  required
                  placeholder="e.g. Lecture Hall A"
                  value={roomForm.name}
                  onChange={(e) => setRoomForm({ ...roomForm, name: e.target.value })}
                />
              </FormField>

              <FormField label="Room Number" required>
                <Input
                  required
                  placeholder="e.g. 101"
                  value={roomForm.roomNumber}
                  onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })}
                />
              </FormField>
            </FormGrid>

            <FormGrid columns={3}>
              <FormField label="Floor">
                <Input
                  type="number"
                  min={0}
                  value={roomForm.floor}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, floor: parseInt(e.target.value, 10) || 0 })
                  }
                />
              </FormField>

              <FormField label="Capacity">
                <Input
                  type="number"
                  min={1}
                  value={roomForm.capacity}
                  onChange={(e) =>
                    setRoomForm({ ...roomForm, capacity: parseInt(e.target.value, 10) || 30 })
                  }
                />
              </FormField>

              <FormField label="Type">
                <Select
                  value={roomForm.roomType}
                  onChange={(e) => setRoomForm({ ...roomForm, roomType: e.target.value })}
                  options={ROOM_TYPE_OPTIONS}
                />
              </FormField>
            </FormGrid>
          </FormStack>
        </form>
      </Modal>
    </>
  );
}
