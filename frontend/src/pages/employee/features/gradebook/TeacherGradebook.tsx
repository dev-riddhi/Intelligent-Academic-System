import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import {
  PageHeader,
  Button,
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
  Modal,
  ModalFooter,
  FormField,
  FormGrid,
  FormStack,
  Input,
} from '@/components/common';
import { employeeApi, type TeacherGradebookItem } from './api';
import { useDialog } from '@/provider/dialogContext';

export default function TeacherGradebook() {
  const { alert: alertDialog } = useDialog();
  const [records, setRecords] = useState<TeacherGradebookItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    examId: '',
    studentId: '',
    marksObtained: '0',
    grade: '',
    remarks: '',
    isAbsent: false,
  });

  const fetchGradebook = () => {
    setIsLoading(true);
    employeeApi
      .getGradebook()
      .then((res) => {
        if (res?.data && Array.isArray(res.data)) {
          setRecords(res.data);
        } else {
          setRecords([]);
        }
      })
      .catch((err) => {
        console.warn('Failed to load gradebook:', err?.message);
        setRecords([]);
      })
      .finally(() => {
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchGradebook();
  }, []);

  const handleSubmitGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      await employeeApi.submitTeacherGrade({
        examId: formData.examId.trim(),
        studentId: formData.studentId.trim(),
        marksObtained: Number(formData.marksObtained) || 0,
        grade: formData.grade.trim() || undefined,
        remarks: formData.remarks.trim() || undefined,
        isAbsent: formData.isAbsent,
      });
      setIsModalOpen(false);
      setFormData({
        examId: '',
        studentId: '',
        marksObtained: '0',
        grade: '',
        remarks: '',
        isAbsent: false,
      });
      fetchGradebook();
    } catch (err: any) {
      await alertDialog({
        title: 'Submission Failed',
        message: err?.message || 'Unable to submit exam grade.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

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
        title="Gradebook"
        badge={isLoading ? 'Loading...' : `${records.length} Records`}
        badgeVariant="emerald"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '13px', height: '13px' }} />}
            onClick={() => setIsModalOpen(true)}
          >
            Submit Grade
          </Button>
        }
      />

      <Card>
        <CardHeader
          title="Exam Results"
          actions={<Badge variant="neutral">{records.length} Entries</Badge>}
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="680px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '200px', padding: '12px 16px' }}>Student</TableHead>
                  <TableHead style={{ width: '180px', padding: '12px 12px' }}>Exam</TableHead>
                  <TableHead style={{ width: '110px', padding: '12px 12px' }}>Marks</TableHead>
                  <TableHead style={{ minWidth: '160px', padding: '12px 12px' }}>Remarks</TableHead>
                  <TableHead align="right" style={{ width: '100px', padding: '12px 16px' }}>Grade</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      <span className="text-xs text-zinc-500 py-6 block font-mono">Loading gradebook entries...</span>
                    </TableCell>
                  </TableRow>
                ) : records.length === 0 ? (
                  <TableEmptyState colSpan={5} title="No gradebook entries" description="No exam results posted yet." />
                ) : (
                  records.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell style={{ padding: '12px 16px' }}>
                        <span className="font-semibold text-xs text-zinc-900 dark:text-white block truncate">
                          {r.student ? `${r.student.firstName} ${r.student.lastName}` : r.studentId}
                        </span>
                        <span className="font-mono text-[11px] text-zinc-500">
                          {r.student?.rollNumber || r.studentId.slice(0, 8)}
                        </span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200 block truncate">
                          {r.exam?.title || r.exam?.examType || r.examId.slice(0, 8)}
                        </span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                          {r.isAbsent ? 'ABSENT' : r.marksObtained}
                        </span>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate block">
                          {r.remarks || '—'}
                        </span>
                      </TableCell>
                      <TableCell align="right" style={{ padding: '12px 16px' }}>
                        <Badge variant="neutral" size="sm">
                          {r.grade || '—'}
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
        title="Submit Grade"
        maxWidth="560px"
        footer={
          <ModalFooter
            formId="grade-form"
            onCancel={() => setIsModalOpen(false)}
            submitLabel="Submit Grade"
            submittingLabel="Submitting..."
            isSubmitting={isSubmitting}
          />
        }
      >
        <form id="grade-form" onSubmit={handleSubmitGrade}>
          <FormStack>
            <FormGrid>
              <FormField label="Exam ID (UUID)" required>
                <Input
                  required
                  value={formData.examId}
                  onChange={(e) => setFormData({ ...formData, examId: e.target.value })}
                />
              </FormField>

              <FormField label="Student ID (UUID)" required>
                <Input
                  required
                  value={formData.studentId}
                  onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                />
              </FormField>

              <FormField label="Marks Obtained" required>
                <Input
                  type="number"
                  min="0"
                  step="0.5"
                  required
                  value={formData.marksObtained}
                  onChange={(e) =>
                    setFormData({ ...formData, marksObtained: e.target.value })
                  }
                />
              </FormField>

              <FormField label="Letter Grade">
                <Input
                  maxLength={5}
                  value={formData.grade}
                  onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
                />
              </FormField>

              <FormField label="Remarks">
                <Input
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                />
              </FormField>

              <FormField label="Attendance">
                <label
                  className="cursor-pointer"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    height: '34px',
                    minWidth: 0,
                    boxSizing: 'border-box',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={formData.isAbsent}
                    onChange={(e) => setFormData({ ...formData, isAbsent: e.target.checked })}
                    style={{ flexShrink: 0 }}
                  />
                  <span className="text-xs font-medium text-zinc-900 dark:text-white">
                    Mark Absent
                  </span>
                </label>
              </FormField>
            </FormGrid>
          </FormStack>
        </form>
      </Modal>
    </div>
  );
}
