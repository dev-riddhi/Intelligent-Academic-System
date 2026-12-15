import { useState, useEffect } from 'react';
import { CalendarCheck, CheckCircle2, Clock, Plus } from 'lucide-react';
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
  TableLoadingState,
  Button,
  Modal,
  Input,
  SearchInput,
  Select,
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
    classId: '',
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
            classId: res.data[0].classId || res.data[0].class?.id || '',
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
        classId: formData.classId.trim(),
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

  const sectionOptions = sections.map((s) => ({
    value: s.id,
    label: `${s.subject?.code || 'Section'} - ${s.class?.name || s.id.slice(0, 6)}`,
  }));

  const statusOptions = [
    { value: 'PRESENT', label: 'Present' },
    { value: 'ABSENT', label: 'Absent' },
    { value: 'LATE', label: 'Late' },
    { value: 'EXCUSED', label: 'Excused' },
  ];

  return (
    <>
      <PageHeader
        title="Roll Call"
        badge={isLoading ? 'Loading...' : `Rate: ${rate}`}
        badgeVariant="emerald"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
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
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
              <Input
                type="date"
                inputSize="sm"
                fullWidth={false}
                value={sessionDate}
                onChange={(e) => setSessionDate(e.target.value)}
              />
              {sections.length > 0 && (
                <Select
                  size="sm"
                  value={selectedSection}
                  onChange={setSelectedSection}
                  options={sectionOptions}
                  style={{ minWidth: '170px' }}
                />
              )}
            </div>
          }
        />

        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--academic-border)', boxSizing: 'border-box' }}>
          <div style={{ width: '100%', maxWidth: '300px', minWidth: 0, boxSizing: 'border-box' }}>
            <SearchInput
              placeholder="Search scholar..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
              inputSize="sm"
            />
          </div>
        </div>

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="700px">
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
                  <TableLoadingState colSpan={5} message="Loading roll call records..." />
                ) : filteredRecords.length === 0 ? (
                  <TableEmptyState colSpan={5} title="No attendance entries" description="No roll call entries found for selected criteria." />
                ) : (
                  filteredRecords.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell style={{ width: '200px', padding: '12px 16px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate block">
                            {r.student ? `${r.student.firstName} ${r.student.lastName}` : '—'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400 truncate block">{r.student?.rollNumber || r.id.slice(0, 8)}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs text-zinc-800 dark:text-zinc-200 font-mono truncate block">{r.subject?.code || '—'}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400 truncate block">{r.date}</span>
                        </div>
                      </TableCell>
                      <TableCell align="right" style={{ width: '120px', padding: '12px 16px' }}>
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
          <Input
            label="Student ID (UUID)"
            required
            value={formData.studentId}
            onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
          />
          <Input
            label="Class ID (UUID)"
            required
            value={formData.classId}
            onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
          />
          <Input
            label="Subject ID (UUID)"
            required
            value={formData.subjectId}
            onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
          />
          <Input
            label="Date"
            type="date"
            required
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
          />
          <Select
            label="Status"
            fullWidth
            value={formData.status}
            onChange={(val) => setFormData({ ...formData, status: val as any })}
            options={statusOptions}
          />
          <Input
            label="Remarks"
            value={formData.remarks}
            onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
          />
        </form>
      </Modal>
    </>
  );
}
