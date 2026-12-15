import { useState, useEffect } from 'react';
import { Users, Calendar, ArrowLeftRight, Plus } from 'lucide-react';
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
  type TeacherSectionItem,
  type ClassRoutineItem,
  type CourseRegistrationItem,
} from '../api';
import { useDialog } from '@/provider/dialogContext';
import { useAuth } from '@/features/auth';

type HodTab = 'assignments' | 'routines' | 'credit-transfers';

export default function HodWorkspace() {
  const { user, getScopedDepartmentIds, hasPermission } = useAuth();
  const canApproveRoutine = hasPermission('routine:approve') || user?.role === 'admin' || user?.employeeType === 'hod';
  const scopedDeptIds = getScopedDepartmentIds();
  const { alert: alertDialog } = useDialog();
  const [activeTab, setActiveTab] = useState<HodTab>('assignments');
  const [loading, setLoading] = useState(true);
  const [assignments, setAssignments] = useState<TeacherSectionItem[]>([]);
  const [routines, setRoutines] = useState<ClassRoutineItem[]>([]);
  const [transfers, setTransfers] = useState<CourseRegistrationItem[]>([]);

  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [assignForm, setAssignForm] = useState({
    employeeId: '',
    subjectId: '',
    classId: '',
    academicYearId: '',
    assignmentRole: 'PRIMARY_FACULTY' as 'PRIMARY_FACULTY' | 'CO_FACULTY' | 'TA' | 'LAB_INSTRUCTOR',
    isPrimary: true,
  });

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [asgRes, rtnRes, trRes] = await Promise.allSettled([
        employeeApi.getHodAssignments(),
        employeeApi.getHodRoutines(),
        employeeApi.getHodCreditTransfers(),
      ]);
      if (asgRes.status === 'fulfilled' && Array.isArray(asgRes.value.data)) setAssignments(asgRes.value.data);
      if (rtnRes.status === 'fulfilled' && Array.isArray(rtnRes.value.data)) setRoutines(rtnRes.value.data);
      if (trRes.status === 'fulfilled' && Array.isArray(trRes.value.data)) setTransfers(trRes.value.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleRoutineAction = async (id: string, action: 'approve' | 'reject') => {
    try {
      if (action === 'approve') {
        await employeeApi.approveHodRoutine(id);
      } else {
        await employeeApi.rejectHodRoutine(id);
      }
      await fetchAll();
    } catch (err: any) {
      await alertDialog({
        title: 'Routine Action Failed',
        message: err?.message || 'Unable to update routine.',
        variant: 'danger',
      });
    }
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await employeeApi.createHodAssignment({
        employeeId: assignForm.employeeId.trim(),
        subjectId: assignForm.subjectId.trim(),
        classId: assignForm.classId.trim(),
        academicYearId: assignForm.academicYearId.trim(),
        assignmentRole: assignForm.assignmentRole,
        isPrimary: assignForm.isPrimary,
      });
      setIsAssignOpen(false);
      await fetchAll();
    } catch (err: any) {
      await alertDialog({
        title: 'Assignment Failed',
        message: err?.message || 'Unable to assign course.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const deptBadgeLabel =
    user?.department ||
    (scopedDeptIds.length > 0 ? `Dept: ${scopedDeptIds[0].slice(0, 8)}` : 'Department Scope');

  const matchesDeptScope = (item: any) => {
    if (scopedDeptIds.length === 0) return true;
    const itemDeptId = item?.departmentId || item?.subject?.departmentId || item?.class?.departmentId;
    return !itemDeptId || scopedDeptIds.includes(itemDeptId);
  };

  const visibleAssignments = assignments.filter(matchesDeptScope);
  const visibleRoutines = routines.filter(matchesDeptScope);
  const visibleTransfers = transfers.filter(matchesDeptScope);

  return (
    <>
      <PageHeader
        title="Head of Department"
        badge={deptBadgeLabel}
        badgeVariant="scholar"
        actions={
          activeTab === 'assignments' ? (
            <Button variant="primary" size="md" leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />} onClick={() => setIsAssignOpen(true)}>
              Assign Course
            </Button>
          ) : null
        }
      />

      <Tabs
        tabs={[
          { id: 'assignments', label: `Assignments (${visibleAssignments.length})`, icon: <Users style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
          { id: 'routines', label: `Routine Review (${visibleRoutines.length})`, icon: <Calendar style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
          { id: 'credit-transfers', label: `Credit Transfers (${visibleTransfers.length})`, icon: <ArrowLeftRight style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
        ]}
        activeTab={activeTab}
        onChange={(id) => setActiveTab(id as HodTab)}
      />

      {activeTab === 'assignments' && (
        <Card>
          <CardHeader title="Faculty & TA Course Assignments" actions={<Badge variant="neutral">{visibleAssignments.length} Assigned</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="680px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '180px', padding: '12px 16px' }}>Course</TableHead>
                    <TableHead style={{ minWidth: '160px', padding: '12px 12px' }}>Class / Section</TableHead>
                    <TableHead align="right" style={{ width: '180px', padding: '12px 16px' }}>Assignment Role</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={3} message="Loading assignments..." />
                  ) : visibleAssignments.length === 0 ? (
                    <TableEmptyState colSpan={3} title="No faculty assignments" />
                  ) : (
                    visibleAssignments.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                            {a.subject?.code ? `${a.subject.code} — ${a.subject.name}` : a.subjectId || a.id}
                          </span>
                        </TableCell>
                        <TableCell style={{ minWidth: '160px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">{a.class?.name || a.classId || '—'}</span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '180px', padding: '12px 16px' }}>
                          <Badge variant={a.isPrimary ? 'success' : 'neutral'} size="sm">
                            {a.assignmentRole || (a.isPrimary ? 'PRIMARY_FACULTY' : 'CO_FACULTY')}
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

      {activeTab === 'routines' && (
        <Card>
          <CardHeader title="Class Routine Approval" actions={<Badge variant="neutral">{visibleRoutines.length} Slots</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="760px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '140px', padding: '12px 16px' }}>Day & Time</TableHead>
                    <TableHead style={{ minWidth: '200px', padding: '12px 12px' }}>Subject</TableHead>
                    <TableHead style={{ width: '130px', padding: '12px 12px' }}>Room</TableHead>
                    <TableHead style={{ width: '150px', padding: '12px 12px' }}>Status</TableHead>
                    <TableHead align="right" style={{ width: '160px', padding: '12px 16px' }}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={5} message="Loading routines..." />
                  ) : visibleRoutines.length === 0 ? (
                    <TableEmptyState colSpan={5} title="No class routines" />
                  ) : (
                    visibleRoutines.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell style={{ width: '140px', padding: '12px 16px' }}>
                          <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">{r.dayOfWeek.slice(0, 3)} {r.startTime.slice(0, 5)}</span>
                        </TableCell>
                        <TableCell style={{ minWidth: '200px', padding: '12px 12px' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{r.subject?.name || r.subjectId.slice(0, 8)}</span>
                        </TableCell>
                        <TableCell style={{ width: '130px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{r.roomNumber || r.room?.roomNumber || '—'}</span>
                        </TableCell>
                        <TableCell style={{ width: '150px', padding: '12px 12px' }}>
                          <Badge variant={r.status === 'APPROVED' ? 'success' : r.status === 'PENDING_HOD_APPROVAL' ? 'warning' : 'neutral'} size="sm">
                            {r.status}
                          </Badge>
                        </TableCell>
                        <TableCell align="right" style={{ width: '160px', padding: '12px 16px' }}>
                          {r.status === 'PENDING_HOD_APPROVAL' && canApproveRoutine && (
                            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                              <Button variant="primary" size="sm" onClick={() => handleRoutineAction(r.id, 'approve')}>Approve</Button>
                              <Button variant="danger" size="sm" onClick={() => handleRoutineAction(r.id, 'reject')}>Reject</Button>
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

      {activeTab === 'credit-transfers' && (
        <Card>
          <CardHeader title="Credit-Transferred Registrations" actions={<Badge variant="neutral">{visibleTransfers.length} Records</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="640px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '180px', padding: '12px 16px' }}>Student</TableHead>
                    <TableHead style={{ minWidth: '200px', padding: '12px 12px' }}>Subject</TableHead>
                    <TableHead align="right" style={{ width: '160px', padding: '12px 16px' }}>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={3} message="Loading credit transfers..." />
                  ) : visibleTransfers.length === 0 ? (
                    <TableEmptyState colSpan={3} title="No credit transfers" />
                  ) : (
                    visibleTransfers.map((t) => (
                      <TableRow key={t.id}>
                        <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                            {t.student ? `${t.student.firstName || ''} ${t.student.lastName || ''}`.trim() : t.studentId || t.id}
                          </span>
                        </TableCell>
                        <TableCell style={{ minWidth: '200px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">{t.subject?.name || t.subjectId}</span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '160px', padding: '12px 16px' }}>
                          <Badge variant="success" size="sm">{t.status}</Badge>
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
        isOpen={isAssignOpen}
        onClose={() => setIsAssignOpen(false)}
        title="Assign Course to Faculty / TA"
        maxWidth="560px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsAssignOpen(false)}>Cancel</Button>
            <Button type="submit" form="hod-assign-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Assigning...' : 'Assign Course'}
            </Button>
          </div>
        }
      >
        <form id="hod-assign-form" onSubmit={handleAssign} className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
          <Input label="Employee ID (UUID)" required value={assignForm.employeeId} onChange={(e) => setAssignForm({ ...assignForm, employeeId: e.target.value })} />
          <Input label="Subject ID (UUID)" required value={assignForm.subjectId} onChange={(e) => setAssignForm({ ...assignForm, subjectId: e.target.value })} />
          <Input label="Class ID (UUID)" required value={assignForm.classId} onChange={(e) => setAssignForm({ ...assignForm, classId: e.target.value })} />
          <Input label="Academic Year ID (UUID)" required value={assignForm.academicYearId} onChange={(e) => setAssignForm({ ...assignForm, academicYearId: e.target.value })} />
          <Select
            label="Assignment Role"
            fullWidth
            value={assignForm.assignmentRole}
            onChange={(val) => setAssignForm({ ...assignForm, assignmentRole: val as any, isPrimary: val === 'PRIMARY_FACULTY' })}
            options={[
              { value: 'PRIMARY_FACULTY', label: 'Primary Faculty' },
              { value: 'CO_FACULTY', label: 'Co-Faculty' },
              { value: 'TA', label: 'Teaching Assistant (TA)' },
              { value: 'LAB_INSTRUCTOR', label: 'Lab Instructor' },
            ]}
          />
        </form>
      </Modal>
    </>
  );
}
