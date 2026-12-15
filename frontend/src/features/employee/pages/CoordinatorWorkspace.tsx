import { useState, useEffect } from 'react';
import { Calendar, CheckCircle2, Plus, Send } from 'lucide-react';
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
  type ClassRoutineItem,
  type CourseRegistrationItem,
} from '../api';
import { useDialog } from '@/provider/dialogContext';
import { useAuth } from '@/features/auth';

type CoordinatorTab = 'routines' | 'registrations';

export default function CoordinatorWorkspace() {
  const { user, getScopedDepartmentIds } = useAuth();
  const scopedDeptIds = getScopedDepartmentIds();
  const { alert: alertDialog } = useDialog();
  const [activeTab, setActiveTab] = useState<CoordinatorTab>('routines');
  const [loading, setLoading] = useState(true);
  const [routines, setRoutines] = useState<ClassRoutineItem[]>([]);
  const [registrations, setRegistrations] = useState<CourseRegistrationItem[]>([]);

  const [isRoutineOpen, setIsRoutineOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [routineForm, setRoutineForm] = useState({
    classId: '',
    subjectId: '',
    facultyId: '',
    academicYearId: '',
    roomId: '',
    roomNumber: '',
    dayOfWeek: 'MONDAY',
    startTime: '09:00',
    endTime: '10:00',
  });

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [rtnRes, regRes] = await Promise.allSettled([
        employeeApi.getCoordinatorRoutines(),
        employeeApi.getCoordinatorRegistrations(),
      ]);
      if (rtnRes.status === 'fulfilled' && Array.isArray(rtnRes.value.data)) setRoutines(rtnRes.value.data);
      if (regRes.status === 'fulfilled' && Array.isArray(regRes.value.data)) setRegistrations(regRes.value.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const runAction = async (fn: () => Promise<any>, failTitle: string) => {
    try {
      await fn();
      await fetchAll();
    } catch (err: any) {
      await alertDialog({
        title: failTitle,
        message: err?.message || 'Action failed.',
        variant: 'danger',
      });
    }
  };

  const handleCreateRoutine = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await runAction(async () => {
      await employeeApi.createCoordinatorRoutine({
        classId: routineForm.classId.trim(),
        subjectId: routineForm.subjectId.trim(),
        facultyId: routineForm.facultyId.trim(),
        academicYearId: routineForm.academicYearId.trim(),
        roomId: routineForm.roomId.trim() || undefined,
        roomNumber: routineForm.roomNumber.trim() || undefined,
        dayOfWeek: routineForm.dayOfWeek,
        startTime: routineForm.startTime,
        endTime: routineForm.endTime,
      });
      setIsRoutineOpen(false);
    }, 'Create Routine Failed');
    setIsSubmitting(false);
  };

  const deptBadgeLabel =
    user?.department ||
    (scopedDeptIds.length > 0 ? `Dept: ${scopedDeptIds[0].slice(0, 8)}` : 'Department Scope');

  return (
    <>
      <PageHeader
        title="Program Coordinator"
        badge={deptBadgeLabel}
        badgeVariant="scholar"
        actions={
          activeTab === 'routines' ? (
            <Button variant="primary" size="md" leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />} onClick={() => setIsRoutineOpen(true)}>
              Draft Routine
            </Button>
          ) : null
        }
      />

      <Tabs
        tabs={[
          { id: 'routines', label: `Class Routines (${routines.length})`, icon: <Calendar style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
          { id: 'registrations', label: `Course Advising (${registrations.length})`, icon: <CheckCircle2 style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
        ]}
        activeTab={activeTab}
        onChange={(id) => setActiveTab(id as CoordinatorTab)}
      />

      {activeTab === 'routines' && (
        <Card>
          <CardHeader title="Draft & Submitted Class Routines" actions={<Badge variant="neutral">{routines.length} Slots</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="740px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '150px', padding: '12px 16px' }}>Day & Time</TableHead>
                    <TableHead style={{ minWidth: '200px', padding: '12px 12px' }}>Subject</TableHead>
                    <TableHead style={{ width: '120px', padding: '12px 12px' }}>Room</TableHead>
                    <TableHead style={{ width: '150px', padding: '12px 12px' }}>Status</TableHead>
                    <TableHead align="right" style={{ width: '120px', padding: '12px 16px' }}>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={5} message="Loading class routines..." />
                  ) : routines.length === 0 ? (
                    <TableEmptyState colSpan={5} title="No routine slots" />
                  ) : (
                    routines.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell style={{ width: '150px', padding: '12px 16px' }}>
                          <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">{r.dayOfWeek.slice(0, 3)} {r.startTime.slice(0, 5)}–{r.endTime.slice(0, 5)}</span>
                        </TableCell>
                        <TableCell style={{ minWidth: '200px', padding: '12px 12px' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{r.subject?.name || r.subjectId.slice(0, 8)}</span>
                        </TableCell>
                        <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{r.roomNumber || r.room?.roomNumber || '—'}</span>
                        </TableCell>
                        <TableCell style={{ width: '150px', padding: '12px 12px' }}>
                          <Badge variant={r.status === 'APPROVED' ? 'success' : r.status === 'PENDING_HOD_APPROVAL' ? 'warning' : 'neutral'} size="sm">
                            {r.status}
                          </Badge>
                        </TableCell>
                        <TableCell align="right" style={{ width: '120px', padding: '12px 16px' }}>
                          {r.status === 'DRAFT' && (
                            <Button
                              variant="primary"
                              size="sm"
                              leftIcon={<Send style={{ width: '11px', height: '11px', flexShrink: 0 }} />}
                              onClick={() => runAction(() => employeeApi.submitCoordinatorRoutine(r.id), 'Submit Failed')}
                            >
                              Submit
                            </Button>
                          )}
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

      {activeTab === 'registrations' && (
        <Card>
          <CardHeader title="Course Advising Queue" actions={<Badge variant="neutral">{registrations.length} Requests</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="740px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '180px', padding: '12px 16px' }}>Student</TableHead>
                    <TableHead style={{ minWidth: '200px', padding: '12px 12px' }}>Subject</TableHead>
                    <TableHead style={{ width: '150px', padding: '12px 12px' }}>Status</TableHead>
                    <TableHead align="right" style={{ width: '170px', padding: '12px 16px' }}>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={4} message="Loading advising queue..." />
                  ) : registrations.length === 0 ? (
                    <TableEmptyState colSpan={4} title="No pending registrations" />
                  ) : (
                    registrations.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                            {r.student ? `${r.student.firstName || ''} ${r.student.lastName || ''}`.trim() : r.studentId || r.id.slice(0, 8)}
                          </span>
                        </TableCell>
                        <TableCell style={{ minWidth: '200px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">{r.subject?.name || r.subjectId}</span>
                        </TableCell>
                        <TableCell style={{ width: '150px', padding: '12px 12px' }}>
                          <Badge variant={r.status === 'ADVISOR_APPROVED' ? 'success' : r.status === 'ADVISOR_PENDING' ? 'warning' : 'neutral'} size="sm">
                            {r.status}
                          </Badge>
                        </TableCell>
                        <TableCell align="right" style={{ width: '170px', padding: '12px 16px' }}>
                          {r.status === 'ADVISOR_PENDING' && (
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              <Button variant="primary" size="sm" onClick={() => runAction(() => employeeApi.approveCoordinatorRegistration(r.id), 'Approve Failed')}>
                                Approve
                              </Button>
                              <Button variant="danger" size="sm" onClick={() => runAction(() => employeeApi.dropCoordinatorRegistration(r.id), 'Drop Failed')}>
                                Drop
                              </Button>
                            </div>
                          )}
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
        isOpen={isRoutineOpen}
        onClose={() => setIsRoutineOpen(false)}
        title="Draft Class Routine Slot"
        maxWidth="580px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsRoutineOpen(false)}>Cancel</Button>
            <Button type="submit" form="coord-rtn-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Create Draft'}
            </Button>
          </div>
        }
      >
        <form id="coord-rtn-form" onSubmit={handleCreateRoutine} className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
          <Input label="Class ID (UUID)" required value={routineForm.classId} onChange={(e) => setRoutineForm({ ...routineForm, classId: e.target.value })} />
          <Input label="Subject ID (UUID)" required value={routineForm.subjectId} onChange={(e) => setRoutineForm({ ...routineForm, subjectId: e.target.value })} />
          <Input label="Faculty ID (UUID)" required value={routineForm.facultyId} onChange={(e) => setRoutineForm({ ...routineForm, facultyId: e.target.value })} />
          <Input label="Academic Year ID (UUID)" required value={routineForm.academicYearId} onChange={(e) => setRoutineForm({ ...routineForm, academicYearId: e.target.value })} />
          <Select
            label="Day of Week"
            fullWidth
            value={routineForm.dayOfWeek}
            onChange={(val) => setRoutineForm({ ...routineForm, dayOfWeek: val })}
            options={['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'].map((d) => ({ value: d, label: d }))}
          />
          <Input label="Room Number (optional)" value={routineForm.roomNumber} onChange={(e) => setRoutineForm({ ...routineForm, roomNumber: e.target.value })} />
          <Input label="Start Time" type="time" required value={routineForm.startTime} onChange={(e) => setRoutineForm({ ...routineForm, startTime: e.target.value })} />
          <Input label="End Time" type="time" required value={routineForm.endTime} onChange={(e) => setRoutineForm({ ...routineForm, endTime: e.target.value })} />
        </form>
      </Modal>
    </>
  );
}
