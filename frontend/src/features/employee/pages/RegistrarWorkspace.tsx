import { useState, useEffect } from 'react';
import { DoorOpen, UserPlus, CheckCircle2, Plus } from 'lucide-react';
import {
  PageHeader,
  Badge,
  Button,
  Card,
  CardHeader,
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
  Tabs,
  Modal,
  Input,
  Select,
} from '@/components/common';
import {
  employeeApi,
  type RoomItem,
  type EnrollmentItem,
  type CourseRegistrationItem,
} from '../api';
import { useDialog } from '@/provider/dialogContext';

type RegistrarTab = 'registrations' | 'enrollments' | 'rooms';

export default function RegistrarWorkspace() {
  const { alert: alertDialog } = useDialog();
  const [activeTab, setActiveTab] = useState<RegistrarTab>('registrations');
  const [loading, setLoading] = useState(true);
  const [rooms, setRooms] = useState<RoomItem[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentItem[]>([]);
  const [registrations, setRegistrations] = useState<CourseRegistrationItem[]>([]);

  const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [roomForm, setRoomForm] = useState({
    building: '',
    roomNumber: '',
    capacity: '40',
    roomType: 'CLASSROOM' as 'CLASSROOM' | 'LAB' | 'EXAM_HALL' | 'AUDITORIUM',
  });

  const [enrollForm, setEnrollForm] = useState({
    studentId: '',
    programId: '',
    academicYearId: '',
    semesterId: '',
    classId: '',
    enrollmentDate: new Date().toISOString().split('T')[0],
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [regRes, enrRes, roomRes] = await Promise.allSettled([
        employeeApi.getRegistrarRegistrations(),
        employeeApi.getRegistrarEnrollments(),
        employeeApi.getRegistrarRooms(),
      ]);
      if (regRes.status === 'fulfilled' && Array.isArray(regRes.value.data)) {
        setRegistrations(regRes.value.data);
      }
      if (enrRes.status === 'fulfilled' && Array.isArray(enrRes.value.data)) {
        setEnrollments(enrRes.value.data);
      }
      if (roomRes.status === 'fulfilled' && Array.isArray(roomRes.value.data)) {
        setRooms(roomRes.value.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleConfirmRegistration = async (id: string, status: 'REGISTERED' | 'CREDIT_TRANSFERRED') => {
    try {
      await employeeApi.confirmRegistrarRegistration(id, { status });
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Confirmation Failed',
        message: err?.message || 'Unable to confirm course registration.',
        variant: 'danger',
      });
    }
  };

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await employeeApi.createRegistrarRoom({
        building: roomForm.building.trim(),
        roomNumber: roomForm.roomNumber.trim(),
        capacity: Math.max(1, parseInt(roomForm.capacity, 10) || 40),
        roomType: roomForm.roomType,
        isAvailable: true,
      });
      setIsRoomModalOpen(false);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err?.message || 'Unable to create room.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await employeeApi.createRegistrarEnrollment({
        studentId: enrollForm.studentId.trim(),
        programId: enrollForm.programId.trim(),
        academicYearId: enrollForm.academicYearId.trim(),
        semesterId: enrollForm.semesterId.trim() || undefined,
        classId: enrollForm.classId.trim() || undefined,
        enrollmentDate: enrollForm.enrollmentDate,
      });
      setIsEnrollModalOpen(false);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Enrollment Failed',
        message: err?.message || 'Unable to enroll student.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Registrar Office"
        badge="Admissions & Registry"
        badgeVariant="scholar"
        actions={
          activeTab === 'rooms' ? (
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
              onClick={() => setIsRoomModalOpen(true)}
            >
              Add Room
            </Button>
          ) : activeTab === 'enrollments' ? (
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
              onClick={() => setIsEnrollModalOpen(true)}
            >
              New Enrollment
            </Button>
          ) : null
        }
      />

      <Tabs
        tabs={[
          {
            id: 'registrations',
            label: `Registrations (${registrations.length})`,
            icon: <CheckCircle2 style={{ width: '14px', height: '14px', flexShrink: 0 }} />,
          },
          {
            id: 'enrollments',
            label: `Enrollments (${enrollments.length})`,
            icon: <UserPlus style={{ width: '14px', height: '14px', flexShrink: 0 }} />,
          },
          {
            id: 'rooms',
            label: `Rooms (${rooms.length})`,
            icon: <DoorOpen style={{ width: '14px', height: '14px', flexShrink: 0 }} />,
          },
        ]}
        activeTab={activeTab}
        onChange={(id) => setActiveTab(id as RegistrarTab)}
      />

      {activeTab === 'registrations' && (
        <Card>
          <CardHeader title="Final Course Registration Confirmation" actions={<Badge variant="neutral">{registrations.length} Total</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="760px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '180px', padding: '12px 16px' }}>Student</TableHead>
                    <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>Subject</TableHead>
                    <TableHead style={{ width: '160px', padding: '12px 12px' }}>Status</TableHead>
                    <TableHead align="right" style={{ width: '200px', padding: '12px 16px' }}>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={4} message="Loading registrations..." />
                  ) : registrations.length === 0 ? (
                    <TableEmptyState colSpan={4} title="No registrations" />
                  ) : (
                    registrations.map((r) => {
                      const stu = r.student || r.enrollment?.student;
                      return (
                        <TableRow key={r.id}>
                          <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                            <div style={{ minWidth: 0, overflow: 'hidden' }}>
                              <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                                {stu ? `${stu.firstName || ''} ${stu.lastName || ''}`.trim() : r.studentId || '—'}
                              </span>
                              <span className="font-mono text-[11px] text-zinc-500 truncate block">{stu?.rollNumber || '—'}</span>
                            </div>
                          </TableCell>
                          <TableCell style={{ minWidth: '220px', padding: '12px 12px' }}>
                            <div style={{ minWidth: 0, overflow: 'hidden' }}>
                              <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                                {r.subject?.name || r.subjectId}
                              </span>
                              <span className="font-mono text-[11px] text-zinc-500 truncate block">{r.subject?.code || '—'}</span>
                            </div>
                          </TableCell>
                          <TableCell style={{ width: '160px', padding: '12px 12px' }}>
                            <Badge variant={r.status === 'REGISTERED' ? 'success' : r.status === 'ADVISOR_APPROVED' ? 'warning' : 'neutral'} size="sm">
                              {r.status}
                            </Badge>
                          </TableCell>
                          <TableCell align="right" style={{ width: '200px', padding: '12px 16px' }}>
                            {r.status === 'ADVISOR_APPROVED' && (
                              <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                <Button variant="primary" size="sm" onClick={() => handleConfirmRegistration(r.id, 'REGISTERED')}>
                                  Register
                                </Button>
                                <Button variant="secondary" size="sm" onClick={() => handleConfirmRegistration(r.id, 'CREDIT_TRANSFERRED')}>
                                  Transfer
                                </Button>
                              </div>
                            )}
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
      )}

      {activeTab === 'enrollments' && (
        <Card>
          <CardHeader title="Student Program Enrollments" actions={<Badge variant="neutral">{enrollments.length} Active</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="680px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '200px', padding: '12px 16px' }}>Student</TableHead>
                    <TableHead style={{ minWidth: '200px', padding: '12px 12px' }}>Program</TableHead>
                    <TableHead style={{ width: '140px', padding: '12px 12px' }}>Date</TableHead>
                    <TableHead align="right" style={{ width: '120px', padding: '12px 16px' }}>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={4} message="Loading enrollments..." />
                  ) : enrollments.length === 0 ? (
                    <TableEmptyState colSpan={4} title="No enrollments recorded" />
                  ) : (
                    enrollments.map((e) => (
                      <TableRow key={e.id}>
                        <TableCell style={{ width: '200px', padding: '12px 16px' }}>
                          <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                              {e.student ? `${e.student.firstName || ''} ${e.student.lastName || ''}`.trim() : e.studentId}
                            </span>
                            <span className="font-mono text-[11px] text-zinc-500 truncate block">{e.student?.rollNumber || '—'}</span>
                          </div>
                        </TableCell>
                        <TableCell style={{ minWidth: '200px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-800 dark:text-zinc-200 truncate block">
                            {e.program?.name || e.programId}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{e.enrollmentDate}</span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '120px', padding: '12px 16px' }}>
                          <Badge variant="success" size="sm">{e.status || 'ACTIVE'}</Badge>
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

      {activeTab === 'rooms' && (
        <Card>
          <CardHeader title="Rooms Inventory" actions={<Badge variant="neutral">{rooms.length} Rooms</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="640px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '180px', padding: '12px 16px' }}>Building</TableHead>
                    <TableHead style={{ width: '140px', padding: '12px 12px' }}>Room</TableHead>
                    <TableHead style={{ width: '140px', padding: '12px 12px' }}>Type</TableHead>
                    <TableHead align="right" style={{ width: '90px', padding: '12px 12px' }}>Capacity</TableHead>
                    <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={5} message="Loading rooms..." />
                  ) : rooms.length === 0 ? (
                    <TableEmptyState colSpan={5} title="No rooms registered" />
                  ) : (
                    rooms.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{r.building}</span>
                        </TableCell>
                        <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white">{r.roomNumber}</span>
                        </TableCell>
                        <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                          <Badge variant="neutral" size="sm">{r.roomType}</Badge>
                        </TableCell>
                        <TableCell align="right" style={{ width: '90px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">{r.capacity}</span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                          <Badge variant={r.isAvailable ? 'success' : 'warning'} size="sm" hasDot>
                            {r.isAvailable ? 'Available' : 'Occupied'}
                          </Badge>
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
        isOpen={isRoomModalOpen}
        onClose={() => setIsRoomModalOpen(false)}
        title="Add Room"
        maxWidth="520px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsRoomModalOpen(false)}>Cancel</Button>
            <Button type="submit" form="reg-room-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Create Room'}
            </Button>
          </div>
        }
      >
        <form id="reg-room-form" onSubmit={handleCreateRoom} className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
          <Input label="Building" required value={roomForm.building} onChange={(e) => setRoomForm({ ...roomForm, building: e.target.value })} />
          <Input label="Room Number" required value={roomForm.roomNumber} onChange={(e) => setRoomForm({ ...roomForm, roomNumber: e.target.value })} />
          <Input label="Capacity" type="number" min="1" required value={roomForm.capacity} onChange={(e) => setRoomForm({ ...roomForm, capacity: e.target.value })} />
          <Select
            label="Room Type"
            fullWidth
            value={roomForm.roomType}
            onChange={(val) => setRoomForm({ ...roomForm, roomType: val as any })}
            options={[
              { value: 'CLASSROOM', label: 'Classroom' },
              { value: 'LAB', label: 'Laboratory' },
              { value: 'EXAM_HALL', label: 'Exam Hall' },
              { value: 'AUDITORIUM', label: 'Auditorium' },
            ]}
          />
        </form>
      </Modal>

      <Modal
        isOpen={isEnrollModalOpen}
        onClose={() => setIsEnrollModalOpen(false)}
        title="New Student Enrollment"
        maxWidth="580px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsEnrollModalOpen(false)}>Cancel</Button>
            <Button type="submit" form="reg-enroll-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Enrolling...' : 'Enroll Student'}
            </Button>
          </div>
        }
      >
        <form id="reg-enroll-form" onSubmit={handleCreateEnrollment} className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
          <Input label="Student ID (UUID)" required value={enrollForm.studentId} onChange={(e) => setEnrollForm({ ...enrollForm, studentId: e.target.value })} />
          <Input label="Program ID (UUID)" required value={enrollForm.programId} onChange={(e) => setEnrollForm({ ...enrollForm, programId: e.target.value })} />
          <Input label="Academic Year ID (UUID)" required value={enrollForm.academicYearId} onChange={(e) => setEnrollForm({ ...enrollForm, academicYearId: e.target.value })} />
          <Input label="Enrollment Date" type="date" required value={enrollForm.enrollmentDate} onChange={(e) => setEnrollForm({ ...enrollForm, enrollmentDate: e.target.value })} />
          <Input label="Semester ID (UUID, optional)" value={enrollForm.semesterId} onChange={(e) => setEnrollForm({ ...enrollForm, semesterId: e.target.value })} />
          <Input label="Class ID (UUID, optional)" value={enrollForm.classId} onChange={(e) => setEnrollForm({ ...enrollForm, classId: e.target.value })} />
        </form>
      </Modal>
    </>
  );
}
