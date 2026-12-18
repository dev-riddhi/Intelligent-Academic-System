import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import {
  Button, Card, CardContent, FormField, FormGrid, FormStack, Input, Modal, Notice,
  PageHeader, Select, Table, TableBody, TableCell, TableContainer, TableEmptyState,
  TableHead, TableHeader, TableRow,
} from '@/components/common';
import { useDialog } from '@/provider/dialogContext';
import { useStaffAccess } from '../../provider/StaffAccess';
import { examsApiByPortal, type ExamOptions, type StaffExamItem } from './api';

const EXAM_TYPES = ['CLASS_TEST', 'SEMESTER', 'MIDTERM', 'FINAL', 'QUIZ', 'ASSIGNMENT', 'PRACTICAL'];


export default function StaffExams() {
  const { can, base } = useStaffAccess();
  const examsApi = examsApiByPortal[base];
  const canWrite = can('exams:write');
  const { alert: alertDialog } = useDialog();
  const [options, setOptions] = useState<ExamOptions>({ subjects: [], years: [], batches: [], classes: [], semesters: [] });
  const [exams, setExams] = useState<StaffExamItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [isExamModalOpen, setIsExamModalOpen] = useState(false);
  const [savingExam, setSavingExam] = useState(false);
  const [examForm, setExamForm] = useState({
    subjectId: '',
    batchId: '', classId: '', semesterId: '',
    name: '',
    examType: 'CLASS_TEST',
    date: new Date().toISOString().split('T')[0],
    totalMarks: 100,
    passingMarks: 40,
  });

  const loadData = async () => {
    setLoading(true);
    setFailed(false);
    try {
      const [list, choices] = await Promise.all([examsApi.list(), canWrite ? examsApi.options() : null]);
      setExams(list.data);
      if (choices) {
        const opts = choices.data;
        setOptions(opts);
        setExamForm(prev => ({
          ...prev, subjectId: opts.subjects[0]?.id ?? '', batchId: '', classId: '', semesterId: '',
        }));
      }
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadData(); }, [canWrite]);

  const batch = options.batches.find(item => item.id === examForm.batchId);
  const sections = options.classes.filter(item => item.batchId === batch?.id);
  const terms = options.semesters.filter(item => item.batchId === batch?.id);
  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examForm.subjectId || !batch || !examForm.classId || !examForm.semesterId || !examForm.name.trim()) return;
    try {
      setSavingExam(true);
      await examsApi.createExam({
        subjectId: examForm.subjectId,
        academicYearId: batch.academicYearId,
        batchId: batch.id, classId: examForm.classId, semesterId: examForm.semesterId,
        name: examForm.name.trim(),
        examType: examForm.examType,
        date: examForm.date,
        totalMarks: Number(examForm.totalMarks),
        passingMarks: Number(examForm.passingMarks),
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

  const ready = options.subjects.length > 0 && options.batches.length > 0;
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <PageHeader title="Examinations" badge={`${exams.length} exams`}
        actions={canWrite ? (
          <Button leftIcon={<Plus size={14} />} disabled={loading || failed || !ready}
            onClick={() => setIsExamModalOpen(true)}>New Exam</Button>
        ) : undefined}
      />
      {failed && <Notice variant="error">Could not load examinations. <Button onClick={loadData}>Retry</Button></Notice>}
      {canWrite && !loading && !failed && !ready && (
        <p>Create a batch and schedule a course in the timetable to make its subject available for exams.</p>
      )}
      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="740px">
              <TableHeader>
                <TableRow isHeader>
                  {['Exam', 'Subject', 'Batch / section', 'Semester', 'Date', 'Type', 'Pass mark', 'Total'].map(label =>
                    <TableHead key={label}>{label}</TableHead>)}
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? <TableEmptyState colSpan={8} title="Loading examinations…" /> :
                  !failed && !exams.length ? <TableEmptyState colSpan={8} title="No examinations yet" /> :
                  exams.map(exam => (
                    <TableRow key={exam.id}>
                      <TableCell>{exam.name}</TableCell>
                      <TableCell>{exam.subject?.name}</TableCell>
                      <TableCell>{exam.batch ? [exam.batch.name, exam.class?.name, exam.class?.section].join(' · ') : exam.academicYear?.name}</TableCell>
                      <TableCell>{exam.semester?.name ?? '—'}</TableCell>
                      <TableCell>{exam.date}</TableCell>
                      <TableCell>{exam.examType.replace('_', ' ')}</TableCell>
                      <TableCell>{exam.passingMarks}</TableCell>
                      <TableCell>{exam.totalMarks}</TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
      {canWrite && <Modal isOpen={isExamModalOpen} onClose={() => setIsExamModalOpen(false)} title="Create Exam">
        <form onSubmit={handleCreateExam}>
          <FormStack>
            <FormField label="Exam name" required>
              <Input required maxLength={100} value={examForm.name} onChange={e => setExamForm({ ...examForm, name: e.target.value })} />
            </FormField>
            <FormGrid>
              <FormField label="Subject" required>
                <Select aria-label="Subject" value={examForm.subjectId}
                  options={options.subjects.map(s => ({ value: s.id, label: s.name + ' (' + s.code + ')' }))}
                  onChange={e => setExamForm({ ...examForm, subjectId: e.target.value })} />
              </FormField>
              <FormField label="Batch" required>
                <Select aria-label="Batch" value={examForm.batchId} placeholder="Select batch"
                  options={options.batches.map(b => ({ value: b.id, label: b.name + ' · ' + options.years.find(y => y.id === b.academicYearId)?.name }))}
                  onChange={e => setExamForm({ ...examForm, batchId: e.target.value, classId: '', semesterId: '' })} />
              </FormField>
              <FormField label="Class / section" required>
                <Select aria-label="Class / section" value={examForm.classId} disabled={!batch}
                  placeholder={batch && !sections.length ? 'No classes in this batch' : 'Select section'}
                  options={sections.map(c => ({ value: c.id, label: c.name + ' · ' + c.section }))}
                  onChange={e => setExamForm({ ...examForm, classId: e.target.value })} />
              </FormField>
              <FormField label="Semester" required>
                <Select aria-label="Semester" value={examForm.semesterId} disabled={!batch}
                  placeholder={batch && !terms.length ? 'No semesters in this batch' : 'Select semester'}
                  options={terms.map(t => ({ value: t.id, label: t.name }))}
                  onChange={e => setExamForm({ ...examForm, semesterId: e.target.value })} />
              </FormField>
              <FormField label="Exam type" required>
                <Select aria-label="Exam type" value={examForm.examType}
                  options={EXAM_TYPES.map(label => ({ label: label === 'CLASS_TEST' ? 'Class test' : label === 'SEMESTER' ? 'Semester exam' : label, value: label }))}
                  onChange={e => setExamForm({ ...examForm, examType: e.target.value })} />
              </FormField>
              <FormField label="Date" required>
                <Input type="date" required value={examForm.date} onChange={e => setExamForm({ ...examForm, date: e.target.value })} />
              </FormField>
              <FormField label="Total Marks" required>
                <Input
                  type="number"
                  min={0.01} max={999.99} step="0.01"
                  required
                  value={examForm.totalMarks}
                  onChange={(e) => setExamForm({ ...examForm, totalMarks: Number(e.target.value) })}
                />
              </FormField>
              <FormField label="Passing Marks" required>
                <Input
                  type="number"
                  min={0} max={examForm.totalMarks} step="0.01"
                  required
                  value={examForm.passingMarks}
                  onChange={(e) => setExamForm({ ...examForm, passingMarks: Number(e.target.value) })}
                />
              </FormField>
            </FormGrid>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setIsExamModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={!examForm.classId || !examForm.semesterId || savingExam || !examForm.name.trim()}>{savingExam ? 'Creating…' : 'Create Exam'}</Button>
            </div>
          </FormStack>
        </form>
      </Modal>}
    </div>
  );
}
