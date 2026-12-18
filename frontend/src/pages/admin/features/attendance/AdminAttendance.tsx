import { useStaffAccess } from '@/pages/employee/provider/StaffAccess';
import { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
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
  PageHeader,
  TableLoadingState,
  Tabs,
  Input,
  Select,
  ListToolbar,
  Notice,
} from '@/components/common';
import {
  adminApi,
  type AdminBatchItem,
  type AdminSemesterItem,
} from '@/pages/admin/api';
import { useDialog } from '@/provider/dialogContext';

const statuses = ['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'] as const;
type AttendanceStatus = typeof statuses[number];
const statusOptions = statuses.map((value) => ({ value, label: value }));

export default function AdminAttendance() {
  const { can } = useStaffAccess();
  const canWrite = can('attendance:write');
  const { alert: alertDialog } = useDialog();
  const [activeSection, setActiveSection] = useState<'students' | 'employees'>('students');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Student section state
  const [directory, setStudents] = useState<any[]>([]);
  const [batches, setBatches] = useState<AdminBatchItem[]>([]);
  const [semesters, setSemesters] = useState<AdminSemesterItem[]>([]);
  const [subjects, setSubjects] = useState<Array<{ id: string; name: string; code: string }>>([]);
  const [batchId, setBatchId] = useState('');
  const [semesterId, setSemesterId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [studentStatuses, setStudentStatuses] = useState<Record<string, AttendanceStatus>>({});

  // Employee section state
  const [employees, setEmployees] = useState<any[]>([]);
  const [employeeStatuses, setEmployeeStatuses] = useState<Record<string, AttendanceStatus>>({});

  const students = directory.filter(s => s.enrollments.some(
    (row: { batchId: string; status: string }) => row.batchId === batchId && row.status === 'ACTIVE'
  ));
  const [error, setError] = useState('');
  const [loadingRecords, setLoadingRecords] = useState(false);
  const incomplete = !date || (activeSection === 'students' && (!batchId || !semesterId || !subjectId));

  useEffect(() => {
    let current = true;
    Promise.all([
      adminApi.getAttendanceStudentsDirectory(), adminApi.getAttendanceEmployeesDirectory(),
      adminApi.getAttendanceOptions(),
    ]).then(([s, e, { data }]) => {
      if (!current) return;
      setStudents(s.data);
      setEmployees(e.data);
      setBatches(data.batches);
      setSemesters(data.semesters);
      setSubjects(data.subjects);
      const batch = data.batches[0]?.id || '';
      setBatchId(batch);
      setSemesterId(data.semesters.find(term => term.batchId === batch)?.id || '');
      setSubjectId(data.subjects[0]?.id || '');
    }).catch(() => { if (current) setError('Could not load the attendance directory.'); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, []);

  useEffect(() => {
    if (loading || !directory.length && !employees.length) return;
    let current = true;
    setStudentStatuses({});
    setEmployeeStatuses({});
    setError('');
    setLoadingRecords(!incomplete);
    if (incomplete) return;
    const isStudent = activeSection === 'students';
    const records = isStudent
      ? adminApi.getStudentAttendance({ batchId, semesterId, subjectId, date })
      : adminApi.getEmployeeAttendance(date);
    records.then(({ data }) => {
      if (!current) return;
      const statuses = Object.fromEntries(data.map(row => [isStudent ? row.studentId : row.employeeId, row.status]));
      if (isStudent) setStudentStatuses(statuses);
      else setEmployeeStatuses(statuses);
    }).catch(() => { if (current) setError('Could not load saved attendance.'); })
      .finally(() => { if (current) setLoadingRecords(false); });
    return () => { current = false; };
  }, [loading, directory.length, employees.length, incomplete, activeSection, batchId, semesterId, subjectId, date]);

  const handleSaveStudentAttendance = async () => {
    if (!batchId || !semesterId || !subjectId || students.length === 0) {
      await alertDialog({
        title: 'Missing Selection',
        message: 'Please select Batch, Semester, and Subject.',
        variant: 'warning',
      });
      return;
    }
    try {
      setSaving(true);
      await adminApi.markStudentAttendance({
        batchId,
        semesterId,
        subjectId,
        date,
        records: students.map((s) => ({
          studentId: s.id,
          status: studentStatuses[s.id] || 'PRESENT',
        })),
      });
      await alertDialog({
        title: 'Saved',
        message: `Student attendance saved for ${date}.`,
        variant: 'info',
      });
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err?.message || 'Failed to save student attendance.',
        variant: 'danger',
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEmployeeAttendance = async () => {
    if (employees.length === 0) return;
    try {
      setSaving(true);
      await adminApi.markEmployeeAttendance({
        date,
        records: employees.map((emp) => ({
          employeeId: emp.id,
          status: employeeStatuses[emp.id] || 'PRESENT',
        })),
      });
      await alertDialog({
        title: 'Saved',
        message: `Employee attendance saved for ${date}.`,
        variant: 'info',
      });
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err?.message || 'Failed to save employee attendance.',
        variant: 'danger',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Attendance"
        actions={
          <Tabs
            activeTab={activeSection}
            onChange={(id) => setActiveSection(id === 'students' ? 'students' : 'employees')}
            tabs={[
              { id: 'students', label: 'Student Attendance' },
              { id: 'employees', label: 'Employee Attendance' },
            ]}
          />
        }
      />

      <ListToolbar>
        <Input
          type="date"
          aria-label="Attendance date"
          fullWidth={false}
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        {activeSection === 'students' && (
          <>
            <Select
              aria-label="Batch"
              placeholder="Select Batch"
              style={{ width: '180px', maxWidth: '100%' }}
              value={batchId}
              onChange={(e) => {
                setBatchId(e.target.value);
                setSemesterId('');
              }}
              options={batches.map((b) => ({ value: b.id, label: b.name }))}
            />
            <Select
              aria-label="Semester"
              placeholder="Select Semester"
              style={{ width: '160px', maxWidth: '100%' }}
              value={semesterId}
              onChange={(e) => setSemesterId(e.target.value)}
              options={semesters
                .filter((s) => !batchId || s.batchId === batchId)
                .map((s) => ({ value: s.id, label: s.name }))}
            />
            <Select
              aria-label="Subject"
              placeholder="Select Subject"
              style={{ width: '220px', maxWidth: '100%' }}
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              options={subjects.map((s) => ({ value: s.id, label: `${s.name} (${s.code})` }))}
            />
          </>
        )}

        <Button
          variant="primary"
          size="md"
          isLoading={saving}
          disabled={!canWrite || loading || loadingRecords || !!error || !!incomplete || !(activeSection === 'students' ? students : employees).length}
          leftIcon={<Check size={14} />}
          onClick={activeSection === 'students' ? handleSaveStudentAttendance : handleSaveEmployeeAttendance}
        >
          {saving ? 'Saving...' : 'Save Attendance'}
        </Button>
      </ListToolbar>

      {error && <Notice variant="error">{error}</Notice>}
      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="700px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '220px', padding: '12px 16px' }}>
                    {activeSection === 'students' ? 'Student' : 'Employee'}
                  </TableHead>
                  <TableHead style={{ width: '140px', padding: '12px 12px' }}>Code</TableHead>
                  <TableHead style={{ minWidth: '160px', padding: '12px 12px' }}>
                    {activeSection === 'students' ? 'Roll Number' : 'Department'}
                  </TableHead>
                  <TableHead align="right" style={{ width: '180px', padding: '12px 16px' }}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading || loadingRecords ? (
                  <TableLoadingState colSpan={4} message="Loading directory..." />
                ) : activeSection === 'students' ? (
                  students.length === 0 ? (
                    <TableEmptyState colSpan={4} title="No students found" description="Enroll students in the selected batch to mark attendance." />
                  ) : (
                    students.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell style={{ width: '220px', padding: '12px 16px' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                            {s.user ? `${s.user.firstName} ${s.user.lastName}` : s.studentCode}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                          <Badge variant="neutral">{s.studentCode}</Badge>
                        </TableCell>
                        <TableCell style={{ minWidth: '160px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-600 dark:text-zinc-400">{s.rollNumber}</span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '180px', padding: '12px 16px' }}>
                          <Select
                            disabled={!canWrite || !!incomplete || !!error || saving} placeholder="Unmarked" aria-label={`Attendance for ${s.studentCode}`}
                            selectSize="sm"
                            value={studentStatuses[s.id] || (canWrite && !error && !incomplete ? 'PRESENT' : '')}
                            options={statusOptions}
                            onChange={(e) => setStudentStatuses((prev) => ({ ...prev, [s.id]: e.target.value as AttendanceStatus }))}
                          />
                        </TableCell>
                      </TableRow>
                    ))
                  )
                ) : employees.length === 0 ? (
                  <TableEmptyState colSpan={4} title="No employees found" description="Add employees to mark attendance." />
                ) : (
                  employees.map((emp) => (
                    <TableRow key={emp.id}>
                      <TableCell style={{ width: '220px', padding: '12px 16px' }}>
                        <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                          {emp.user ? `${emp.user.firstName} ${emp.user.lastName}` : emp.employeeCode}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                        <Badge variant="neutral">{emp.employeeCode}</Badge>
                      </TableCell>
                      <TableCell style={{ minWidth: '160px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-600 dark:text-zinc-400">{emp.department?.name || emp.designation}</span>
                      </TableCell>
                      <TableCell align="right" style={{ width: '180px', padding: '12px 16px' }}>
                        <Select
                          disabled={!canWrite || !!incomplete || !!error || saving} placeholder="Unmarked" aria-label={`Attendance for ${emp.employeeCode}`}
                          selectSize="sm"
                          value={employeeStatuses[emp.id] || (canWrite && !error && !incomplete ? 'PRESENT' : '')}
                          options={statusOptions}
                          onChange={(e) => setEmployeeStatuses((prev) => ({ ...prev, [emp.id]: e.target.value as AttendanceStatus }))}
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
    </>
  );
}
