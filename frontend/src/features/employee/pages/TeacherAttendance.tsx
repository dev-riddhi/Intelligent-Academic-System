import { useState, useEffect } from 'react';
import { CalendarCheck, CheckCircle2, Clock, Plus, Search } from 'lucide-react';
import {
  PageHeader,
  MetricCard,
  Badge,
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
  Button,
  Modal,
} from '@/components/common';
import { employeeApi, type TeacherAttendanceRecord, type TeacherSectionItem } from '../api';
import { useDialog } from '@/provider/dialogContext';

export default function TeacherAttendance() {
  const { alert: alertDialog } = useDialog();
  const [sections, setSections] = useState<TeacherSectionItem[]>([]);
  const [selectedSection, setSelectedSection] = useState<string>('');
  const [records, setRecords] = useState<TeacherAttendanceRecord[]>([]);
  const [sessionDate, setSessionDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    studentId: '',
    batchId: '',
    semesterId: '',
    subjectId: '',
    date: new Date().toISOString().split('T')[0],
    status: 'PRESENT' as 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED',
    remarks: '',
  });

  const fetchAttendance = () => {
    setIsLoading(true);
    employeeApi
      .getTeacherAttendance({ date: sessionDate })
      .then((res) => {
        if (res?.data) {
          setRecords(res.data);
        }
      })
      .catch((err) => {
        console.warn('Failed to load attendance records:', err?.message);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    employeeApi
      .getTeacherSections()
      .then((res) => {
        if (res?.data && res.data.length > 0) {
          setSections(res.data);
          setSelectedSection(res.data[0].id);
          setFormData((prev) => ({
            ...prev,
            batchId: res.data[0].batchId || res.data[0].batch?.id || '',
            semesterId: res.data[0].semesterId || res.data[0].semester?.id || '',
            subjectId: res.data[0].subjectId || res.data[0].subject?.id || '',
          }));
        }
      })
      .catch((err) => {
        console.warn('Failed to load sections:', err?.message);
      });
  }, []);

  useEffect(() => {
    fetchAttendance();
  }, [sessionDate, selectedSection]);

  const handleRecordAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await employeeApi.recordTeacherAttendance({
        studentId: formData.studentId.trim(),
        batchId: formData.batchId.trim(),
        semesterId: formData.semesterId.trim(),
        subjectId: formData.subjectId.trim(),
        date: formData.date,
        status: formData.status,
        remarks: formData.remarks.trim() || undefined,
      });
      setIsModalOpen(false);
      fetchAttendance();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err?.message || 'Unable to record attendance entry.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredRecords = records.filter((r) => {
    if (!searchQuery.trim()) return true;
    const name = `${r.student?.firstName || ''} ${r.student?.lastName || ''}`.toLowerCase();
    const roll = (r.student?.rollNumber || '').toLowerCase();
    const q = searchQuery.toLowerCase();
    return name.includes(q) || roll.includes(q);
  });

  const presentCount = records.filter((r) => r.status === 'PRESENT').length;
  const rate = records.length > 0 ? `${Math.round((presentCount / records.length) * 100)}%` : '0%';

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '1600px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
      <PageHeader
        title="Roll Call"
        badge={isLoading ? 'Loading...' : `Rate: ${rate}`}
        badgeVariant="emerald"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '13px', height: '13px' }} />}
            onClick={() => setIsModalOpen(true)}
          >
            Record Attendance
          </Button>
        }
      />

      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          minWidth: 0,
          boxSizing: 'border-box',
        }}
      >
        <MetricCard label="Total Logged" value={records.length} icon={CalendarCheck} trend={`${presentCount} Present`} trendDirection="up" accentTheme="emerald" benchmark="Roll Call" />
        <MetricCard label="Present Rate" value={rate} icon={CheckCircle2} trend="Current Class" trendDirection="up" accentTheme="emerald" benchmark="Recorded" />
        <MetricCard label="Absences" value={records.filter((r) => r.status === 'ABSENT').length} icon={Clock} trend="Absent" trendDirection="neutral" accentTheme="scholar" benchmark="Logged" />
        <MetricCard label="Session Date" value={sessionDate} icon={CalendarCheck} trend="Active" trendDirection="neutral" accentTheme="scholar" benchmark="Filter" />
      </div>

      <Card>
        <CardHeader
          title="Class Roll Call"
          actions={
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <input
                type="date"
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
                className="rounded border border-zinc-200 dark:border-white/10 bg-transparent text-xs p-1 text-zinc-800 dark:text-zinc-200"
              />
              {sections.length > 0 && (
                <select
                  value={selectedSection}
                  onChange={(e) => setSelectedSection(e.target.value)}
                  className="rounded border border-zinc-200 dark:border-white/10 bg-transparent text-xs p-1 text-zinc-800 dark:text-zinc-200"
                >
                  {sections.map((s) => (
                    <option key={s.id} value={s.id} className="dark:bg-zinc-900">
                      {s.subject?.code || 'Course'} - {s.batch?.name || s.id.slice(0, 6)}
                    </option>
                  ))}
                </select>
              )}
            </div>
          }
        />

        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--academic-border)' }}>
          <div
            className="rounded border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              width: '100%',
              maxWidth: '300px',
              height: '32px',
              padding: '0 12px',
              boxSizing: 'border-box',
            }}
          >
            <Search style={{ width: '14px', height: '14px', flexShrink: 0 }} className="text-zinc-400" />
            <input
              type="text"
              placeholder="Search scholar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-xs w-full text-zinc-900 dark:text-white outline-none"
            />
          </div>
        </div>

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="650px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '200px', padding: '12px 16px' }}>Student</TableHead>
                  <TableHead style={{ width: '140px', padding: '12px 12px' }}>Roll Number</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Subject</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Date</TableHead>
                  <TableHead align="right" style={{ width: '120px', padding: '12px 16px' }}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <span className="text-xs text-zinc-500 py-6 block font-mono">Loading roll call records...</span>
                    </TableCell>
                  </TableRow>
                ) : filteredRecords.length === 0 ? (
                  <TableEmptyState colSpan={5} title="No attendance entries" description="No roll call entries found for selected criteria." />
                ) : (
                  filteredRecords.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell style={{ padding: '12px 16px' }}>
                        <span className="font-semibold text-xs text-zinc-900 dark:text-white block">
                          {r.student ? `${r.student.firstName} ${r.student.lastName}` : 'Scholar'}
                        </span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{r.student?.rollNumber || r.id.slice(0, 8)}</span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-800 dark:text-zinc-200 font-mono">{r.subject?.code || '—'}</span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{r.date}</span>
                      </TableCell>
                      <TableCell align="right" style={{ padding: '12px 16px' }}>
                        <Badge variant={r.status === 'PRESENT' ? 'success' : r.status === 'LATE' ? 'warning' : 'failure'} size="sm" hasDot>
                          {r.status}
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

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Attendance"
        maxWidth="560px"
        footer={
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" form="attendance-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Submit Attendance'}
            </Button>
          </div>
        }
      >
        <form id="attendance-form" onSubmit={handleRecordAttendance} className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Student ID (UUID)</label>
            <input type="text" required value={formData.studentId} onChange={(e) => setFormData({ ...formData, studentId: e.target.value })} className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded px-3 text-zinc-900 dark:text-white outline-none" style={{ height: '36px', boxSizing: 'border-box' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Batch ID (UUID)</label>
            <input type="text" required aria-label="Batch ID" value={formData.batchId} onChange={(e) => setFormData({ ...formData, batchId: e.target.value })} className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded px-3 text-zinc-900 dark:text-white outline-none" style={{ height: '36px', boxSizing: 'border-box' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Subject ID (UUID)</label>
            <input type="text" required value={formData.subjectId} onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })} className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded px-3 text-zinc-900 dark:text-white outline-none" style={{ height: '36px', boxSizing: 'border-box' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Date</label>
            <input type="date" required value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded px-3 text-zinc-900 dark:text-white outline-none" style={{ height: '36px', boxSizing: 'border-box' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Status</label>
            <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value as any })} className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded px-3 text-zinc-900 dark:text-white outline-none" style={{ height: '36px', boxSizing: 'border-box' }}>
              <option value="PRESENT">Present</option>
              <option value="ABSENT">Absent</option>
              <option value="LATE">Late</option>
              <option value="EXCUSED">Excused</option>
            </select>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0 }}>
            <label className="text-xs font-semibold text-zinc-900 dark:text-white">Remarks</label>
            <input type="text" value={formData.remarks} onChange={(e) => setFormData({ ...formData, remarks: e.target.value })} className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded px-3 text-zinc-900 dark:text-white outline-none" style={{ height: '36px', boxSizing: 'border-box' }} />
          </div>
        </form>
      </Modal>
    </div>
  );
}
