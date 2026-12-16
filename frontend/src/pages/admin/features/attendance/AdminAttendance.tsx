import { useState, useEffect } from 'react';
import { Check, Loader2, ChevronDown } from 'lucide-react';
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
  Dropdown,
} from '@/components/common';
import {
  adminApi,
  type AdminBatchItem,
  type AdminSemesterItem,
} from '@/pages/admin/api';
import { useDialog } from '@/provider/dialogContext';

type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';

export default function AdminAttendance() {
  const { alert: alertDialog } = useDialog();
  const [activeSection, setActiveSection] = useState<'students' | 'employees'>('students');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Student section state
  const [students, setStudents] = useState<any[]>([]);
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

  const loadData = async () => {
    try {
      setLoading(true);
      const [sDir, eDir, bRes, semRes, subRes] = await Promise.allSettled([
        adminApi.getAttendanceStudentsDirectory(),
        adminApi.getAttendanceEmployeesDirectory(),
        adminApi.getBatches(),
        adminApi.getSemesters(),
        adminApi.getTimetableSubjects(),
      ]);

      if (sDir.status === 'fulfilled' && sDir.value.data) {
        setStudents(sDir.value.data);
        const init: Record<string, AttendanceStatus> = {};
        for (const s of sDir.value.data) init[s.id] = 'PRESENT';
        setStudentStatuses(init);
      }
      if (eDir.status === 'fulfilled' && eDir.value.data) {
        setEmployees(eDir.value.data);
        const init: Record<string, AttendanceStatus> = {};
        for (const emp of eDir.value.data) init[emp.id] = 'PRESENT';
        setEmployeeStatuses(init);
      }
      if (bRes.status === 'fulfilled' && bRes.value.data) {
        setBatches(bRes.value.data);
        if (bRes.value.data.length > 0 && !batchId) setBatchId(bRes.value.data[0].id);
      }
      if (semRes.status === 'fulfilled' && semRes.value.data) {
        setSemesters(semRes.value.data);
        if (semRes.value.data.length > 0 && !semesterId) setSemesterId(semRes.value.data[0].id);
      }
      if (subRes.status === 'fulfilled' && subRes.value.data) {
        setSubjects(subRes.value.data);
        if (subRes.value.data.length > 0 && !subjectId) setSubjectId(subRes.value.data[0].id);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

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
          Attendance
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Button
            variant={activeSection === 'students' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveSection('students')}
          >
            Student Attendance
          </Button>
          <Button
            variant={activeSection === 'employees' ? 'primary' : 'secondary'}
            size="sm"
            onClick={() => setActiveSection('employees')}
          >
            Employee Attendance
          </Button>
        </div>
      </section>

      <section style={{ width: '100%', minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded outline-none"
            style={{ height: '36px', padding: '6px 12px', boxSizing: 'border-box' }}
          />
          {activeSection === 'students' && (
            <>
              <Dropdown
                align="left"
                width="200px"
                triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded"
                triggerStyle={{ height: '36px', padding: '6px 12px', minWidth: '160px', display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', boxSizing: 'border-box' }}
                trigger={
                  <>
                    <span className="truncate">{batches.find((b) => b.id === batchId)?.name || 'Select Batch'}</span>
                    <ChevronDown style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                  </>
                }
                items={batches.map((b) => ({
                  label: b.name,
                  checked: batchId === b.id,
                  onClick: () => setBatchId(b.id),
                }))}
              />
              <Dropdown
                align="left"
                width="180px"
                triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded"
                triggerStyle={{ height: '36px', padding: '6px 12px', minWidth: '140px', display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', boxSizing: 'border-box' }}
                trigger={
                  <>
                    <span className="truncate">{semesters.find((s) => s.id === semesterId)?.name || 'Select Semester'}</span>
                    <ChevronDown style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                  </>
                }
                items={semesters
                  .filter((s) => !batchId || s.batchId === batchId)
                  .map((s) => ({
                    label: s.name,
                    checked: semesterId === s.id,
                    onClick: () => setSemesterId(s.id),
                  }))}
              />
              <Dropdown
                align="left"
                width="220px"
                triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded"
                triggerStyle={{ height: '36px', padding: '6px 12px', minWidth: '180px', display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', boxSizing: 'border-box' }}
                trigger={
                  <>
                    <span className="truncate">
                      {(() => {
                        const sub = subjects.find((x) => x.id === subjectId);
                        return sub ? `${sub.name} (${sub.code})` : 'Select Subject';
                      })()}
                    </span>
                    <ChevronDown style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                  </>
                }
                items={subjects.map((sub) => ({
                  label: `${sub.name} (${sub.code})`,
                  checked: subjectId === sub.id,
                  onClick: () => setSubjectId(sub.id),
                }))}
              />
            </>
          )}
        </div>

        <Button
          variant="primary"
          size="md"
          disabled={saving || loading}
          leftIcon={<Check style={{ width: '14px', height: '14px' }} />}
          onClick={activeSection === 'students' ? handleSaveStudentAttendance : handleSaveEmployeeAttendance}
        >
          {saving ? 'Saving...' : 'Save Attendance'}
        </Button>
      </section>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="640px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '220px', padding: '12px 16px' }}>
                    {activeSection === 'students' ? 'Student' : 'Employee'}
                  </TableHead>
                  <TableHead style={{ width: '140px', padding: '12px 12px' }}>Code</TableHead>
                  <TableHead style={{ minWidth: '160px', padding: '12px 12px' }}>
                    {activeSection === 'students' ? 'Roll Number' : 'Department'}
                  </TableHead>
                  <TableHead style={{ width: '180px', padding: '12px 16px', textAlign: 'right' }}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} style={{ padding: '40px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }} className="text-xs text-zinc-500">
                        <Loader2 className="animate-spin" style={{ width: '16px', height: '16px' }} />
                        <span>Loading directory...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : activeSection === 'students' ? (
                  students.length === 0 ? (
                    <TableEmptyState colSpan={4} title="No students found" description="Add students to mark attendance." />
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
                        <TableCell style={{ width: '180px', padding: '12px 16px', textAlign: 'right' }}>
                          <Dropdown
                            align="right"
                            width="130px"
                            triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded"
                            triggerStyle={{ height: '32px', padding: '4px 10px', display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', boxSizing: 'border-box' }}
                            trigger={
                              <>
                                <span>{studentStatuses[s.id] || 'PRESENT'}</span>
                                <ChevronDown style={{ width: '12px', height: '12px', flexShrink: 0 }} />
                              </>
                            }
                            items={(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'] as AttendanceStatus[]).map((st) => ({
                              label: st,
                              checked: (studentStatuses[s.id] || 'PRESENT') === st,
                              onClick: () => setStudentStatuses((prev) => ({ ...prev, [s.id]: st })),
                            }))}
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
                      <TableCell style={{ width: '180px', padding: '12px 16px', textAlign: 'right' }}>
                        <Dropdown
                          align="right"
                          width="130px"
                          triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded"
                          triggerStyle={{ height: '32px', padding: '4px 10px', display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between', gap: '6px', boxSizing: 'border-box' }}
                          trigger={
                            <>
                              <span>{employeeStatuses[emp.id] || 'PRESENT'}</span>
                              <ChevronDown style={{ width: '12px', height: '12px', flexShrink: 0 }} />
                            </>
                          }
                          items={(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'] as AttendanceStatus[]).map((st) => ({
                            label: st,
                            checked: (employeeStatuses[emp.id] || 'PRESENT') === st,
                            onClick: () => setEmployeeStatuses((prev) => ({ ...prev, [emp.id]: st })),
                          }))}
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
    </div>
  );
}
