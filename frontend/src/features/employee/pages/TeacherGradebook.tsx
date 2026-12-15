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
  TableLoadingState,
  Modal,
  Input,
} from '@/components/common';
import { employeeApi, type TeacherGradebookItem } from '../api';
import { useDialog } from '@/provider/dialogContext';
import { useAuth } from '@/features/auth';

export default function TeacherGradebook() {
  const { user } = useAuth();
  const isTaOrLab = user?.employeeType === 'ta_lab_instructor';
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
    <>
      <PageHeader
        title="Gradebook"
        badge={isLoading ? 'Loading...' : `${records.length} Records`}
        badgeVariant="emerald"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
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
            <Table minWidth="750px">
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
                  <TableLoadingState colSpan={5} message="Loading gradebook entries..." />
                ) : records.length === 0 ? (
                  <TableEmptyState colSpan={5} title="No gradebook entries" description="No exam results posted yet." />
                ) : (
                  records.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell style={{ width: '200px', padding: '12px 16px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="font-semibold text-xs text-zinc-900 dark:text-white block truncate">
                            {r.student ? `${r.student.firstName} ${r.student.lastName}` : r.studentId}
                          </span>
                          <span className="font-mono text-[11px] text-zinc-500 block truncate">
                            {r.student?.rollNumber || r.studentId.slice(0, 8)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '180px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200 block truncate">
                            {r.exam?.title || r.exam?.examType || r.examId.slice(0, 8)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                        <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                          {r.isAbsent ? 'ABSENT' : r.marksObtained}
                        </span>
                      </TableCell>
                      <TableCell style={{ minWidth: '160px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate block">
                            {r.remarks || '—'}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell align="right" style={{ width: '100px', padding: '12px 16px' }}>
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
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" form="grade-form" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Grade'}
            </Button>
          </div>
        }
      >
        <div style={{ width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}>
          {isTaOrLab && (
            <div
              className="rounded border border-amber-300 dark:border-amber-800/60 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300 text-xs"
              style={{ padding: '10px 12px', boxSizing: 'border-box' }}
            >
              TA / Lab Instructor access: only Quizzes, Assignments, and Practicals may be graded. Midterm and Final exam submissions are restricted to course faculty.
            </div>
          )}
          <form id="grade-form" onSubmit={handleSubmitGrade} className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
          <Input
            label="Exam ID (UUID)"
            required
            value={formData.examId}
            onChange={(e) => setFormData({ ...formData, examId: e.target.value })}
          />
          <Input
            label="Student ID (UUID)"
            required
            value={formData.studentId}
            onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
          />
          <Input
            label="Marks Obtained"
            type="number"
            min="0"
            step="0.5"
            required
            value={formData.marksObtained}
            onChange={(e) => setFormData({ ...formData, marksObtained: e.target.value })}
          />
          <Input
            label="Letter Grade"
            maxLength={5}
            value={formData.grade}
            onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
          />
          <Input
            label="Remarks"
            value={formData.remarks}
            onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', paddingTop: '20px', minWidth: 0, boxSizing: 'border-box' }}>
            <label className="cursor-pointer" style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
              <input type="checkbox" checked={formData.isAbsent} onChange={(e) => setFormData({ ...formData, isAbsent: e.target.checked })} style={{ flexShrink: 0 }} />
              <span className="text-xs font-medium text-zinc-900 dark:text-white truncate">Mark Absent</span>
            </label>
          </div>
        </form>
        </div>
      </Modal>
    </>
  );
}
