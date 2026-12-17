import { useEffect, useState } from 'react';
import { Plus, Loader2, Trash2, ChevronDown, Award } from 'lucide-react';
import {
  Button,
  Badge,
  Card,
  CardContent,
  PageHeader,
  Table,
  TableContainer,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmptyState,
  Modal,
  Dropdown,
  Input,
  FormField,
  FormGrid,
  FormStack,
} from '@/components/common';
import { useDialog } from '@/provider/dialogContext';
import { useStaffAccess } from '@/pages/employee/provider/StaffAccess';
import {
  staffMarksApi,
  type StaffMarkItem,
  type StaffMarkOptions,
} from './api';

const EXAM_TYPES = ['MIDTERM', 'FINAL', 'QUIZ', 'ASSIGNMENT', 'PRACTICAL'];

export default function StaffMarks() {
  const { can } = useStaffAccess();
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const canWrite = can('grades:write');

  const [loading, setLoading] = useState(true);
  const [marks, setMarks] = useState<StaffMarkItem[]>([]);
  const [options, setOptions] = useState<StaffMarkOptions>({
    exams: [],
    years: [],
    subjects: [],
    students: [],
  });
  const [filterExamId, setFilterExamId] = useState('');

  // Create Exam Modal
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [savingExam, setSavingExam] = useState(false);
  const [examForm, setExamForm] = useState({
    subjectId: '',
    academicYearId: '',
    name: '',
    examType: 'MIDTERM',
    date: new Date().toISOString().split('T')[0],
    totalMarks: 100,
    passingMarks: 40,
  });

  // Enter Mark Modal
  const [isMarkModalOpen, setIsMarkModalOpen] = useState(false);
  const [savingMark, setSavingMark] = useState(false);
  const [markForm, setMarkForm] = useState({
    examId: '',
    studentId: '',
    marksObtained: 0,
    grade: '',
    remarks: '',
    isAbsent: false,
  });

  const loadData = async (examId = filterExamId) => {
    try {
      setLoading(true);
      const [mRes, oRes] = await Promise.allSettled([
        staffMarksApi.list(examId || undefined),
        staffMarksApi.options(),
      ]);
      if (mRes.status === 'fulfilled' && mRes.value.data) {
        setMarks(mRes.value.data);
      }
      if (oRes.status === 'fulfilled' && oRes.value.data) {
        const opts = oRes.value.data;
        setOptions(opts);
        setExamForm((prev) => ({
          ...prev,
          subjectId: prev.subjectId || opts.subjects[0]?.id || '',
          academicYearId: prev.academicYearId || opts.years[0]?.id || '',
        }));
        setMarkForm((prev) => ({
          ...prev,
          examId: prev.examId || opts.exams[0]?.id || '',
          studentId: prev.studentId || opts.students[0]?.id || '',
        }));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterExamId]);

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examForm.subjectId || !examForm.academicYearId || !examForm.name.trim()) return;
    try {
      setSavingExam(true);
      await staffMarksApi.createExam({
        subjectId: examForm.subjectId,
        academicYearId: examForm.academicYearId,
        name: examForm.name.trim(),
        examType: examForm.examType,
        date: examForm.date,
        totalMarks: Number(examForm.totalMarks) || 100,
        passingMarks: Number(examForm.passingMarks) || 40,
      });
      setIsExamModalOpen(false);
      setExamForm((prev) => ({ ...prev, name: '' }));
      await loadData();
    } catch (err: any) {
      await alertDialog({
        title: 'Create Exam Failed',
        message: err?.message || 'Could not create exam.',
        variant: 'danger',
      });
    } finally {
      setSavingExam(false);
    }
  };

  const handleSaveMark = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!markForm.examId || !markForm.studentId) return;
    try {
      setSavingMark(true);
      await staffMarksApi.saveMark({
        examId: markForm.examId,
        studentId: markForm.studentId,
        marksObtained: markForm.isAbsent ? 0 : Number(markForm.marksObtained) || 0,
        grade: markForm.grade.trim() || undefined,
        remarks: markForm.remarks.trim() || undefined,
        isAbsent: markForm.isAbsent,
      });
      setIsMarkModalOpen(false);
      await loadData();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Mark Failed',
        message: err?.message || 'Could not save mark.',
        variant: 'danger',
      });
    } finally {
      setSavingMark(false);
    }
  };

  const handleDelete = async (m: StaffMarkItem) => {
    const ok = await confirmDialog({
      title: 'Delete Mark',
      message: `Remove mark record for ${m.student?.user?.firstName || ''} ${m.student?.user?.lastName || ''}?`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;
    await staffMarksApi.remove(m.id);
    await loadData();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
      <PageHeader
        title="Student Marks"
        badge={`${marks.length} records`}
        actions={
          canWrite ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Button
                variant="secondary"
                size="md"
                leftIcon={<Award style={{ width: '14px', height: '14px' }} />}
                onClick={() => setIsExamModalOpen(true)}
              >
                New Exam
              </Button>
              <Button
                variant="primary"
                size="md"
                leftIcon={<Plus style={{ width: '14px', height: '14px' }} />}
                onClick={() => setIsMarkModalOpen(true)}
              >
                Record Mark
              </Button>
            </div>
          ) : undefined
        }
      />

      <section style={{ width: '100%', minWidth: 0, display: 'flex', alignItems: 'center', gap: '12px', boxSizing: 'border-box' }}>
        <Dropdown
          align="left"
          width="260px"
          triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded"
          triggerStyle={{ height: '36px', padding: '6px 12px', minWidth: '220px', display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', boxSizing: 'border-box' }}
          trigger={
            <>
              <span className="truncate">
                {filterExamId
                  ? options.exams.find((x) => x.id === filterExamId)?.name || 'Selected Exam'
                  : 'All Exams'}
              </span>
              <ChevronDown style={{ width: '14px', height: '14px', flexShrink: 0 }} />
            </>
          }
          items={[
            { label: 'All Exams', checked: !filterExamId, onClick: () => setFilterExamId('') },
            ...options.exams.map((ex) => ({
              label: `${ex.name} (${ex.subject?.code || ex.examType})`,
              checked: filterExamId === ex.id,
              onClick: () => setFilterExamId(ex.id),
            })),
          ]}
        />
      </section>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="740px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '200px', padding: '12px 16px' }}>Student</TableHead>
                  <TableHead style={{ minWidth: '180px', padding: '12px 12px' }}>Exam &amp; Subject</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Score</TableHead>
                  <TableHead style={{ width: '100px', padding: '12px 12px' }}>Grade</TableHead>
                  <TableHead style={{ width: '110px', padding: '12px 12px' }}>Status</TableHead>
                  {canWrite && <TableHead style={{ width: '90px', padding: '12px 16px', textAlign: 'right' }}>Actions</TableHead>}
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={canWrite ? 6 : 5} style={{ padding: '40px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }} className="text-xs text-zinc-500">
                        <Loader2 className="animate-spin" style={{ width: '16px', height: '16px' }} />
                        <span>Loading marks...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : marks.length === 0 ? (
                  <TableEmptyState colSpan={canWrite ? 6 : 5} title="No marks recorded" description="Create an exam and record student marks." />
                ) : (
                  marks.map((m) => (
                    <TableRow key={m.id}>
                      <TableCell style={{ width: '200px', padding: '12px 16px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                            {m.student?.user ? `${m.student.user.firstName} ${m.student.user.lastName}` : m.student?.studentCode || 'Student'}
                          </span>
                          <span className="text-[11px] text-zinc-500">Roll: {m.student?.rollNumber || '—'}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ minWidth: '180px', padding: '12px 12px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                          <span className="text-xs font-medium text-zinc-900 dark:text-white truncate">{m.exam?.name || 'Exam'}</span>
                          <span className="text-[11px] text-zinc-500 truncate">
                            {m.exam?.subject?.name || ''} ({m.exam?.examType || ''})
                          </span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                        <span className="text-xs font-mono font-semibold text-zinc-900 dark:text-white">
                          {m.isAbsent ? '0' : m.marksObtained} / {m.exam?.totalMarks ?? '100'}
                        </span>
                      </TableCell>
                      <TableCell style={{ width: '100px', padding: '12px 12px' }}>
                        <Badge variant="neutral">{m.grade || '—'}</Badge>
                      </TableCell>
                      <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                        <Badge variant={m.isAbsent ? 'failure' : Number(m.marksObtained) >= Number(m.exam?.passingMarks ?? 0) ? 'success' : 'warning'}>
                          {m.isAbsent ? 'Absent' : Number(m.marksObtained) >= Number(m.exam?.passingMarks ?? 0) ? 'Pass' : 'Fail'}
                        </Badge>
                      </TableCell>
                      {canWrite && (
                        <TableCell style={{ width: '90px', padding: '12px 16px', textAlign: 'right' }}>
                          <Button variant="ghost" size="sm" onClick={() => handleDelete(m)}>
                            <Trash2 style={{ width: '14px', height: '14px' }} />
                          </Button>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* New Exam Modal */}
      <Modal isOpen={isExamModalOpen} onClose={() => setIsExamModalOpen(false)} title="Create Exam">
        <form onSubmit={handleCreateExam}>
          <FormStack>
            <FormField label="Exam Name" required>
              <Input
                required
                placeholder="e.g. Midterm Assessment"
                value={examForm.name}
                onChange={(e) => setExamForm({ ...examForm, name: e.target.value })}
              />
            </FormField>
            <FormGrid>
              <FormField label="Subject" required>
                <Dropdown
                  align="left"
                  width="100%"
                  triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md"
                  triggerStyle={{ width: '100%', height: '36px', padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxSizing: 'border-box' }}
                  trigger={
                    <>
                      <span className="truncate">{options.subjects.find((s) => s.id === examForm.subjectId)?.name || 'Select Subject'}</span>
                      <ChevronDown style={{ width: '14px', height: '14px' }} />
                    </>
                  }
                  items={options.subjects.map((s) => ({
                    label: `${s.name} (${s.code})`,
                    checked: examForm.subjectId === s.id,
                    onClick: () => setExamForm({ ...examForm, subjectId: s.id }),
                  }))}
                />
              </FormField>
              <FormField label="Academic Year" required>
                <Dropdown
                  align="left"
                  width="100%"
                  triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md"
                  triggerStyle={{ width: '100%', height: '36px', padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxSizing: 'border-box' }}
                  trigger={
                    <>
                      <span className="truncate">{options.years.find((y) => y.id === examForm.academicYearId)?.name || 'Select Year'}</span>
                      <ChevronDown style={{ width: '14px', height: '14px' }} />
                    </>
                  }
                  items={options.years.map((y) => ({
                    label: y.name,
                    checked: examForm.academicYearId === y.id,
                    onClick: () => setExamForm({ ...examForm, academicYearId: y.id }),
                  }))}
                />
              </FormField>
            </FormGrid>
            <FormGrid>
              <FormField label="Exam Type" required>
                <Dropdown
                  align="left"
                  width="100%"
                  triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md"
                  triggerStyle={{ width: '100%', height: '36px', padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxSizing: 'border-box' }}
                  trigger={
                    <>
                      <span>{examForm.examType}</span>
                      <ChevronDown style={{ width: '14px', height: '14px' }} />
                    </>
                  }
                  items={EXAM_TYPES.map((t) => ({
                    label: t,
                    checked: examForm.examType === t,
                    onClick: () => setExamForm({ ...examForm, examType: t }),
                  }))}
                />
              </FormField>
              <FormField label="Date" required>
                <Input
                  type="date"
                  required
                  value={examForm.date}
                  onChange={(e) => setExamForm({ ...examForm, date: e.target.value })}
                />
              </FormField>
            </FormGrid>
            <FormGrid>
              <FormField label="Total Marks" required>
                <Input
                  type="number"
                  min={1}
                  required
                  value={examForm.totalMarks}
                  onChange={(e) => setExamForm({ ...examForm, totalMarks: Number(e.target.value) })}
                />
              </FormField>
              <FormField label="Passing Marks" required>
                <Input
                  type="number"
                  min={0}
                  required
                  value={examForm.passingMarks}
                  onChange={(e) => setExamForm({ ...examForm, passingMarks: Number(e.target.value) })}
                />
              </FormField>
            </FormGrid>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '8px' }}>
              <Button type="button" variant="secondary" onClick={() => setIsExamModalOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={savingExam}>{savingExam ? 'Creating...' : 'Create Exam'}</Button>
            </div>
          </FormStack>
        </form>
      </Modal>

      {/* Record Mark Modal */}
      <Modal isOpen={isMarkModalOpen} onClose={() => setIsMarkModalOpen(false)} title="Record Student Mark">
        <form onSubmit={handleSaveMark}>
          <FormStack>
            <FormField label="Exam" required>
              <Dropdown
                align="left"
                width="100%"
                triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md"
                triggerStyle={{ width: '100%', height: '36px', padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxSizing: 'border-box' }}
                trigger={
                  <>
                    <span className="truncate">{options.exams.find((x) => x.id === markForm.examId)?.name || 'Select Exam'}</span>
                    <ChevronDown style={{ width: '14px', height: '14px' }} />
                  </>
                }
                items={options.exams.map((ex) => ({
                  label: `${ex.name} (${ex.subject?.code || ex.examType})`,
                  checked: markForm.examId === ex.id,
                  onClick: () => setMarkForm({ ...markForm, examId: ex.id }),
                }))}
              />
            </FormField>
            <FormField label="Student" required>
              <Dropdown
                align="left"
                width="100%"
                triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md"
                triggerStyle={{ width: '100%', height: '36px', padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxSizing: 'border-box' }}
                trigger={
                  <>
                    <span className="truncate">
                      {(() => {
                        const st = options.students.find((s) => s.id === markForm.studentId);
                        return st ? `${st.firstName} ${st.lastName} (${st.studentCode})` : 'Select Student';
                      })()}
                    </span>
                    <ChevronDown style={{ width: '14px', height: '14px' }} />
                  </>
                }
                items={options.students.map((st) => ({
                  label: `${st.firstName} ${st.lastName} (${st.studentCode})`,
                  checked: markForm.studentId === st.id,
                  onClick: () => setMarkForm({ ...markForm, studentId: st.id }),
                }))}
              />
            </FormField>
            <FormGrid>
              <FormField label="Marks Obtained" required>
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  disabled={markForm.isAbsent}
                  value={markForm.isAbsent ? 0 : markForm.marksObtained}
                  onChange={(e) => setMarkForm({ ...markForm, marksObtained: Number(e.target.value) })}
                />
              </FormField>
              <FormField label="Grade (Optional)">
                <Input
                  placeholder="e.g. A+"
                  maxLength={5}
                  disabled={markForm.isAbsent}
                  value={markForm.grade}
                  onChange={(e) => setMarkForm({ ...markForm, grade: e.target.value })}
                />
              </FormField>
            </FormGrid>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }} className="text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={markForm.isAbsent}
                onChange={(e) => setMarkForm({ ...markForm, isAbsent: e.target.checked, marksObtained: e.target.checked ? 0 : markForm.marksObtained })}
              />
              <span>Mark as Absent</span>
            </label>
            <FormField label="Remarks">
              <Input
                placeholder="Optional feedback"
                value={markForm.remarks}
                onChange={(e) => setMarkForm({ ...markForm, remarks: e.target.value })}
              />
            </FormField>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '8px' }}>
              <Button type="button" variant="secondary" onClick={() => setIsMarkModalOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary" disabled={savingMark}>{savingMark ? 'Saving...' : 'Save Mark'}</Button>
            </div>
          </FormStack>
        </form>
      </Modal>
    </div>
  );
}
