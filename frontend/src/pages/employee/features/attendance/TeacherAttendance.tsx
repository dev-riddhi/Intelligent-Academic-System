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
  Button,
  Modal,
  ModalFooter,
  FormField,
  FormGrid,
  FormStack,
  Input,
  Select,
  SearchInput,
} from '@/components/common';
import { employeeApi, type TeacherAttendanceRecord, type TeacherSectionItem } from './api';
import { useDialog } from '@/provider/dialogContext';

const ATTENDANCE_STATUS_OPTIONS = [
  { value: 'PRESENT', label: 'Present' },
  { value: 'ABSENT', label: 'Absent' },
  { value: 'LATE', label: 'Late' },
  { value: 'EXCUSED', label: 'Excused' },
];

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
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <div style={{ width: '160px', minWidth: 0, boxSizing: 'border-box' }}>
                <Input
                  type="date"
                  inputSize="sm"
                  value={sessionDate}
                  onChange={(e) => setSessionDate(e.target.value)}
                  aria-label="Session date"
                />
              </div>
              {sections.length > 0 && (
                <div style={{ width: '220px', minWidth: 0, boxSizing: 'border-box' }}>
                  <Select
                    selectSize="sm"
                    aria-label="Filter by section"
                    value={selectedSection}
                    onChange={(e) => setSelectedSection(e.target.value)}
                    options={sections.map((s) => ({
                      value: s.id,
                      label: `${s.subject?.code || 'Course'} - ${s.batch?.name || s.id.slice(0, 6)}`,
                    }))}
                  />
                </div>
              )}
            </div>
          }
        />

        <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--academic-border)' }}>
          <div style={{ width: '100%', maxWidth: '300px', minWidth: 0, boxSizing: 'border-box' }}>
            <SearchInput
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
              placeholder="Search scholar..."
              inputSize="sm"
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
          <ModalFooter
            formId="attendance-form"
            onCancel={() => setIsModalOpen(false)}
            submitLabel="Submit Attendance"
            isSubmitting={isSubmitting}
          />
        }
      >
        <form id="attendance-form" onSubmit={handleRecordAttendance}>
          <FormStack>
            <FormGrid>
              <FormField label="Student ID (UUID)" required>
                <Input
                  required
                  value={formData.studentId}
                  onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                />
              </FormField>

              <FormField label="Batch ID (UUID)" required>
                <Input
                  required
                  aria-label="Batch ID"
                  value={formData.batchId}
                  onChange={(e) => setFormData({ ...formData, batchId: e.target.value })}
                />
              </FormField>

              <FormField label="Subject ID (UUID)" required>
                <Input
                  required
                  value={formData.subjectId}
                  onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                />
              </FormField>

              <FormField label="Date" required>
                <Input
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
              </FormField>

              <FormField label="Status">
                <Select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value as 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED',
                    })
                  }
                  options={ATTENDANCE_STATUS_OPTIONS}
                />
              </FormField>

              <FormField label="Remarks">
                <Input
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                />
              </FormField>
            </FormGrid>
          </FormStack>
        </form>
      </Modal>
    </div>
  );
}
