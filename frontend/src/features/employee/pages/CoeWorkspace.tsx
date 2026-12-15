import { useState, useEffect } from 'react';
import { Award, Calendar, Users, FileText, CreditCard, Plus } from 'lucide-react';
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
  type CoeExamItem,
  type CoeScheduleItem,
  type CoeModerationMember,
  type QuestionPaperItem,
  type CoeAdmitCardItem,
} from '../api';
import { useDialog } from '@/provider/dialogContext';

type CoeTab = 'exams' | 'schedules' | 'committee' | 'papers' | 'admit-cards';

export default function CoeWorkspace() {
  const { alert: alertDialog } = useDialog();
  const [activeTab, setActiveTab] = useState<CoeTab>('exams');
  const [loading, setLoading] = useState(true);

  const [exams, setExams] = useState<CoeExamItem[]>([]);
  const [schedules, setSchedules] = useState<CoeScheduleItem[]>([]);
  const [committee, setCommittee] = useState<CoeModerationMember[]>([]);
  const [papers, setPapers] = useState<QuestionPaperItem[]>([]);
  const [admitCards, setAdmitCards] = useState<CoeAdmitCardItem[]>([]);

  const [modalMode, setModalMode] = useState<'exam' | 'schedule' | 'committee' | 'admit' | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [examForm, setExamForm] = useState({
    subjectId: '',
    academicYearId: '',
    name: '',
    examType: 'FINAL' as 'MIDTERM' | 'FINAL' | 'QUIZ' | 'ASSIGNMENT' | 'PRACTICAL',
    date: new Date().toISOString().split('T')[0],
    totalMarks: '100',
    passingMarks: '40',
  });

  const [scheduleForm, setScheduleForm] = useState({
    examId: '',
    classId: '',
    roomId: '',
    invigilatorId: '',
    examDate: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '12:00',
  });

  const [committeeForm, setCommitteeForm] = useState({
    departmentId: '',
    academicYearId: '',
    examId: '',
    employeeId: '',
    externalName: '',
    externalEmail: '',
    externalInstitution: '',
    role: 'INTERNAL_MODERATOR' as 'INTERNAL_MODERATOR' | 'EXTERNAL_EXAMINER',
  });

  const [admitForm, setAdmitForm] = useState({
    studentId: '',
    academicYearId: '',
    semesterId: '',
    attendanceCleared: true,
  });

  const fetchAll = async () => {
    try {
      setLoading(true);
      const [exRes, scRes, cmRes, qpRes, acRes] = await Promise.allSettled([
        employeeApi.getCoeExams(),
        employeeApi.getCoeSchedules(),
        employeeApi.getCoeModerationCommittee(),
        employeeApi.getCoeQuestionPapers(),
        employeeApi.getCoeAdmitCards(),
      ]);
      if (exRes.status === 'fulfilled' && Array.isArray(exRes.value.data)) setExams(exRes.value.data);
      if (scRes.status === 'fulfilled' && Array.isArray(scRes.value.data)) setSchedules(scRes.value.data);
      if (cmRes.status === 'fulfilled' && Array.isArray(cmRes.value.data)) setCommittee(cmRes.value.data);
      if (qpRes.status === 'fulfilled' && Array.isArray(qpRes.value.data)) setPapers(qpRes.value.data);
      if (acRes.status === 'fulfilled' && Array.isArray(acRes.value.data)) setAdmitCards(acRes.value.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const runAction = async (fn: () => Promise<any>, failTitle: string) => {
    try {
      await fn();
      await fetchAll();
    } catch (err: any) {
      await alertDialog({
        title: failTitle,
        message: err?.message || 'Operation failed.',
        variant: 'danger',
      });
    }
  };

  return (
    <>
      <PageHeader
        title="Controller of Examinations"
        badge="Examination Cell"
        badgeVariant="emerald"
        actions={
          activeTab === 'exams' ? (
            <Button variant="primary" size="md" leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />} onClick={() => setModalMode('exam')}>
              Create Exam
            </Button>
          ) : activeTab === 'schedules' ? (
            <Button variant="primary" size="md" leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />} onClick={() => setModalMode('schedule')}>
              Schedule Exam
            </Button>
          ) : activeTab === 'committee' ? (
            <Button variant="primary" size="md" leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />} onClick={() => setModalMode('committee')}>
              Assign Moderator
            </Button>
          ) : activeTab === 'admit-cards' ? (
            <Button variant="primary" size="md" leftIcon={<Plus style={{ width: '13px', height: '13px', flexShrink: 0 }} />} onClick={() => setModalMode('admit')}>
              Issue Admit Card
            </Button>
          ) : null
        }
      />

      <Tabs
        tabs={[
          { id: 'exams', label: `Exams (${exams.length})`, icon: <Award style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
          { id: 'schedules', label: `Schedules (${schedules.length})`, icon: <Calendar style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
          { id: 'committee', label: `Committee (${committee.length})`, icon: <Users style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
          { id: 'papers', label: `Question Papers (${papers.length})`, icon: <FileText style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
          { id: 'admit-cards', label: `Admit Cards (${admitCards.length})`, icon: <CreditCard style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
        ]}
        activeTab={activeTab}
        onChange={(id) => setActiveTab(id as CoeTab)}
      />

      {activeTab === 'exams' && (
        <Card>
          <CardHeader title="Exams Lifecycle" actions={<Badge variant="neutral">{exams.length} Exams</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="760px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ minWidth: '200px', padding: '12px 16px' }}>Exam</TableHead>
                    <TableHead style={{ width: '120px', padding: '12px 12px' }}>Type</TableHead>
                    <TableHead style={{ width: '110px', padding: '12px 12px' }}>Date</TableHead>
                    <TableHead style={{ width: '110px', padding: '12px 12px' }}>Marks</TableHead>
                    <TableHead style={{ width: '140px', padding: '12px 12px' }}>Status</TableHead>
                    <TableHead align="right" style={{ width: '140px', padding: '12px 16px' }}>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={6} message="Loading exams..." />
                  ) : exams.length === 0 ? (
                    <TableEmptyState colSpan={6} title="No exams defined" />
                  ) : (
                    exams.map((ex) => (
                      <TableRow key={ex.id}>
                        <TableCell style={{ minWidth: '200px', padding: '12px 16px' }}>
                          <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{ex.name}</span>
                            <span className="font-mono text-[11px] text-zinc-500 truncate block">{ex.subject?.code || ex.subjectId.slice(0, 8)}</span>
                          </div>
                        </TableCell>
                        <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                          <Badge variant="neutral" size="sm">{ex.examType}</Badge>
                        </TableCell>
                        <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{ex.date}</span>
                        </TableCell>
                        <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">{ex.passingMarks}/{ex.totalMarks}</span>
                        </TableCell>
                        <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                          <Badge variant={ex.status === 'PUBLISHED' ? 'success' : ex.status === 'COE_VERIFIED' ? 'warning' : 'neutral'} size="sm">
                            {ex.status}
                          </Badge>
                        </TableCell>
                        <TableCell align="right" style={{ width: '140px', padding: '12px 16px' }}>
                          {ex.status === 'MARKS_SUBMITTED' && (
                            <Button variant="secondary" size="sm" onClick={() => runAction(() => employeeApi.verifyCoeExam(ex.id), 'Verification Failed')}>
                              Verify
                            </Button>
                          )}
                          {ex.status === 'COE_VERIFIED' && (
                            <Button variant="primary" size="sm" onClick={() => runAction(() => employeeApi.publishCoeExam(ex.id), 'Publish Failed')}>
                              Publish
                            </Button>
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

      {activeTab === 'schedules' && (
        <Card>
          <CardHeader title="Exam Schedules" actions={<Badge variant="neutral">{schedules.length} Slots</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="740px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ minWidth: '200px', padding: '12px 16px' }}>Exam</TableHead>
                    <TableHead style={{ width: '120px', padding: '12px 12px' }}>Date</TableHead>
                    <TableHead style={{ width: '130px', padding: '12px 12px' }}>Window</TableHead>
                    <TableHead style={{ width: '130px', padding: '12px 12px' }}>Room</TableHead>
                    <TableHead style={{ width: '110px', padding: '12px 12px' }}>Status</TableHead>
                    <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={6} message="Loading exam schedules..." />
                  ) : schedules.length === 0 ? (
                    <TableEmptyState colSpan={6} title="No exam schedules" />
                  ) : (
                    schedules.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell style={{ minWidth: '200px', padding: '12px 16px' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{s.exam?.name || s.examId.slice(0, 8)}</span>
                        </TableCell>
                        <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-600 dark:text-zinc-400">{s.examDate}</span>
                        </TableCell>
                        <TableCell style={{ width: '130px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">{s.startTime}–{s.endTime}</span>
                        </TableCell>
                        <TableCell style={{ width: '130px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">{s.room?.roomNumber || '—'}</span>
                        </TableCell>
                        <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                          <Badge variant={s.status === 'PUBLISHED' ? 'success' : 'neutral'} size="sm">{s.status || 'DRAFT'}</Badge>
                        </TableCell>
                        <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
                          {s.status !== 'PUBLISHED' && (
                            <Button variant="primary" size="sm" onClick={() => runAction(() => employeeApi.publishCoeSchedule(s.id), 'Publish Failed')}>
                              Publish
                            </Button>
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

      {activeTab === 'committee' && (
        <Card>
          <CardHeader title="Moderation Committee" actions={<Badge variant="neutral">{committee.length} Members</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="680px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ minWidth: '200px', padding: '12px 16px' }}>Member / External</TableHead>
                    <TableHead style={{ width: '180px', padding: '12px 12px' }}>Role</TableHead>
                    <TableHead style={{ minWidth: '180px', padding: '12px 12px' }}>Institution / Email</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={3} message="Loading moderation committee..." />
                  ) : committee.length === 0 ? (
                    <TableEmptyState colSpan={3} title="No committee assignments" />
                  ) : (
                    committee.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell style={{ minWidth: '200px', padding: '12px 16px' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                            {m.externalName || m.employeeId || m.id}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: '180px', padding: '12px 12px' }}>
                          <Badge variant="neutral" size="sm">{m.role}</Badge>
                        </TableCell>
                        <TableCell style={{ minWidth: '180px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate block">
                            {m.externalInstitution || m.externalEmail || 'Internal Faculty'}
                          </span>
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

      {activeTab === 'papers' && (
        <Card>
          <CardHeader title="Question Papers Queue" actions={<Badge variant="neutral">{papers.length} Papers</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="740px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '160px', padding: '12px 16px' }}>Exam</TableHead>
                    <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>File Path</TableHead>
                    <TableHead style={{ width: '150px', padding: '12px 12px' }}>Status</TableHead>
                    <TableHead align="right" style={{ width: '140px', padding: '12px 16px' }}>Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={4} message="Loading question papers..." />
                  ) : papers.length === 0 ? (
                    <TableEmptyState colSpan={4} title="No question papers" />
                  ) : (
                    papers.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell style={{ width: '160px', padding: '12px 16px' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{p.exam?.name || p.examId.slice(0, 8)}</span>
                        </TableCell>
                        <TableCell style={{ minWidth: '220px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300 truncate block">{p.filePath}</span>
                        </TableCell>
                        <TableCell style={{ width: '150px', padding: '12px 12px' }}>
                          <Badge variant={p.status === 'PUBLISHED' ? 'success' : p.status === 'MODERATED' ? 'warning' : 'neutral'} size="sm">{p.status}</Badge>
                        </TableCell>
                        <TableCell align="right" style={{ width: '140px', padding: '12px 16px' }}>
                          {p.status === 'MODERATED' && (
                            <Button variant="secondary" size="sm" onClick={() => runAction(() => employeeApi.approveCoeQuestionPaper(p.id), 'Approve Failed')}>
                              Approve
                            </Button>
                          )}
                          {p.status === 'COE_APPROVED' && (
                            <Button variant="primary" size="sm" onClick={() => runAction(() => employeeApi.publishCoeQuestionPaper(p.id), 'Publish Failed')}>
                              Publish
                            </Button>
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

      {activeTab === 'admit-cards' && (
        <Card>
          <CardHeader title="Issued Admit Cards" actions={<Badge variant="neutral">{admitCards.length} Issued</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="680px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '180px', padding: '12px 16px' }}>Student</TableHead>
                    <TableHead style={{ width: '160px', padding: '12px 12px' }}>Card #</TableHead>
                    <TableHead style={{ width: '140px', padding: '12px 12px' }}>Attendance</TableHead>
                    <TableHead align="right" style={{ width: '120px', padding: '12px 16px' }}>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={4} message="Loading admit cards..." />
                  ) : admitCards.length === 0 ? (
                    <TableEmptyState colSpan={4} title="No admit cards issued" />
                  ) : (
                    admitCards.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">
                            {c.student ? `${c.student.firstName || ''} ${c.student.lastName || ''}`.trim() : c.studentId.slice(0, 8)}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: '160px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">{c.cardNumber || c.id.slice(0, 10)}</span>
                        </TableCell>
                        <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                          <Badge variant={c.attendanceCleared ? 'success' : 'failure'} size="sm">
                            {c.attendanceCleared ? 'Cleared' : 'Blocked'}
                          </Badge>
                        </TableCell>
                        <TableCell align="right" style={{ width: '120px', padding: '12px 16px' }}>
                          <Badge variant="success" size="sm">{c.status || 'ISSUED'}</Badge>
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

      {/* Create Exam Modal */}
      <Modal
        isOpen={modalMode === 'exam'}
        onClose={() => setModalMode(null)}
        title="Create Exam"
        maxWidth="560px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setModalMode(null)}>Cancel</Button>
            <Button type="submit" form="coe-exam-form" variant="primary" size="md" disabled={isSubmitting}>Create</Button>
          </div>
        }
      >
        <form
          id="coe-exam-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setIsSubmitting(true);
            await runAction(async () => {
              await employeeApi.createCoeExam({
                subjectId: examForm.subjectId.trim(),
                academicYearId: examForm.academicYearId.trim(),
                name: examForm.name.trim(),
                examType: examForm.examType,
                date: examForm.date,
                totalMarks: Number(examForm.totalMarks) || 100,
                passingMarks: Number(examForm.passingMarks) || 40,
              });
              setModalMode(null);
            }, 'Create Exam Failed');
            setIsSubmitting(false);
          }}
          className="grid grid-cols-1 md:grid-cols-2"
          style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}
        >
          <Input label="Exam Name" required value={examForm.name} onChange={(e) => setExamForm({ ...examForm, name: e.target.value })} />
          <Select
            label="Exam Type"
            fullWidth
            value={examForm.examType}
            onChange={(val) => setExamForm({ ...examForm, examType: val as any })}
            options={[
              { value: 'MIDTERM', label: 'Midterm' },
              { value: 'FINAL', label: 'Final' },
              { value: 'QUIZ', label: 'Quiz' },
              { value: 'ASSIGNMENT', label: 'Assignment' },
              { value: 'PRACTICAL', label: 'Practical' },
            ]}
          />
          <Input label="Subject ID (UUID)" required value={examForm.subjectId} onChange={(e) => setExamForm({ ...examForm, subjectId: e.target.value })} />
          <Input label="Academic Year ID (UUID)" required value={examForm.academicYearId} onChange={(e) => setExamForm({ ...examForm, academicYearId: e.target.value })} />
          <Input label="Date" type="date" required value={examForm.date} onChange={(e) => setExamForm({ ...examForm, date: e.target.value })} />
          <Input label="Total Marks" type="number" min="1" required value={examForm.totalMarks} onChange={(e) => setExamForm({ ...examForm, totalMarks: e.target.value })} />
          <Input label="Passing Marks" type="number" min="0" required value={examForm.passingMarks} onChange={(e) => setExamForm({ ...examForm, passingMarks: e.target.value })} />
        </form>
      </Modal>

      {/* Schedule Modal */}
      <Modal
        isOpen={modalMode === 'schedule'}
        onClose={() => setModalMode(null)}
        title="Schedule Exam"
        maxWidth="560px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setModalMode(null)}>Cancel</Button>
            <Button type="submit" form="coe-sched-form" variant="primary" size="md" disabled={isSubmitting}>Schedule</Button>
          </div>
        }
      >
        <form
          id="coe-sched-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setIsSubmitting(true);
            await runAction(async () => {
              await employeeApi.createCoeSchedule({
                examId: scheduleForm.examId.trim(),
                classId: scheduleForm.classId.trim() || undefined,
                roomId: scheduleForm.roomId.trim() || undefined,
                invigilatorId: scheduleForm.invigilatorId.trim() || undefined,
                examDate: scheduleForm.examDate,
                startTime: scheduleForm.startTime,
                endTime: scheduleForm.endTime,
              });
              setModalMode(null);
            }, 'Schedule Failed');
            setIsSubmitting(false);
          }}
          className="grid grid-cols-1 md:grid-cols-2"
          style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}
        >
          <Input label="Exam ID (UUID)" required value={scheduleForm.examId} onChange={(e) => setScheduleForm({ ...scheduleForm, examId: e.target.value })} />
          <Input label="Room ID (UUID, optional)" value={scheduleForm.roomId} onChange={(e) => setScheduleForm({ ...scheduleForm, roomId: e.target.value })} />
          <Input label="Class ID (UUID, optional)" value={scheduleForm.classId} onChange={(e) => setScheduleForm({ ...scheduleForm, classId: e.target.value })} />
          <Input label="Exam Date" type="date" required value={scheduleForm.examDate} onChange={(e) => setScheduleForm({ ...scheduleForm, examDate: e.target.value })} />
          <Input label="Start Time" type="time" required value={scheduleForm.startTime} onChange={(e) => setScheduleForm({ ...scheduleForm, startTime: e.target.value })} />
          <Input label="End Time" type="time" required value={scheduleForm.endTime} onChange={(e) => setScheduleForm({ ...scheduleForm, endTime: e.target.value })} />
        </form>
      </Modal>

      {/* Moderation Committee Modal */}
      <Modal
        isOpen={modalMode === 'committee'}
        onClose={() => setModalMode(null)}
        title="Assign Moderation Committee Member"
        maxWidth="560px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setModalMode(null)}>Cancel</Button>
            <Button type="submit" form="coe-comm-form" variant="primary" size="md" disabled={isSubmitting}>Assign</Button>
          </div>
        }
      >
        <form
          id="coe-comm-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setIsSubmitting(true);
            await runAction(async () => {
              await employeeApi.assignCoeModerationMember({
                departmentId: committeeForm.departmentId.trim(),
                academicYearId: committeeForm.academicYearId.trim(),
                examId: committeeForm.examId.trim() || undefined,
                employeeId: committeeForm.employeeId.trim() || undefined,
                externalName: committeeForm.externalName.trim() || undefined,
                externalEmail: committeeForm.externalEmail.trim() || undefined,
                externalInstitution: committeeForm.externalInstitution.trim() || undefined,
                role: committeeForm.role,
              });
              setModalMode(null);
            }, 'Assignment Failed');
            setIsSubmitting(false);
          }}
          className="grid grid-cols-1 md:grid-cols-2"
          style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}
        >
          <Input label="Department ID (UUID)" required value={committeeForm.departmentId} onChange={(e) => setCommitteeForm({ ...committeeForm, departmentId: e.target.value })} />
          <Input label="Academic Year ID (UUID)" required value={committeeForm.academicYearId} onChange={(e) => setCommitteeForm({ ...committeeForm, academicYearId: e.target.value })} />
          <Select
            label="Committee Role"
            fullWidth
            value={committeeForm.role}
            onChange={(val) => setCommitteeForm({ ...committeeForm, role: val as any })}
            options={[
              { value: 'INTERNAL_MODERATOR', label: 'Internal Moderator' },
              { value: 'EXTERNAL_EXAMINER', label: 'External Examiner' },
            ]}
          />
          <Input label="Internal Employee ID (UUID)" value={committeeForm.employeeId} onChange={(e) => setCommitteeForm({ ...committeeForm, employeeId: e.target.value })} />
          <Input label="External Examiner Name" value={committeeForm.externalName} onChange={(e) => setCommitteeForm({ ...committeeForm, externalName: e.target.value })} />
          <Input label="External Email" type="email" value={committeeForm.externalEmail} onChange={(e) => setCommitteeForm({ ...committeeForm, externalEmail: e.target.value })} />
        </form>
      </Modal>

      {/* Issue Admit Card Modal */}
      <Modal
        isOpen={modalMode === 'admit'}
        onClose={() => setModalMode(null)}
        title="Issue Exam Admit Card"
        maxWidth="500px"
        footer={
          <div style={{ width: '100%', display: 'flex', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button variant="secondary" size="md" onClick={() => setModalMode(null)}>Cancel</Button>
            <Button type="submit" form="coe-admit-form" variant="primary" size="md" disabled={isSubmitting}>Issue Card</Button>
          </div>
        }
      >
        <form
          id="coe-admit-form"
          onSubmit={async (e) => {
            e.preventDefault();
            setIsSubmitting(true);
            await runAction(async () => {
              await employeeApi.issueCoeAdmitCard({
                studentId: admitForm.studentId.trim(),
                academicYearId: admitForm.academicYearId.trim(),
                semesterId: admitForm.semesterId.trim(),
                attendanceCleared: admitForm.attendanceCleared,
              });
              setModalMode(null);
            }, 'Admit Card Blocked');
            setIsSubmitting(false);
          }}
          style={{ width: '100%', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}
        >
          <Input label="Student ID (UUID)" required value={admitForm.studentId} onChange={(e) => setAdmitForm({ ...admitForm, studentId: e.target.value })} />
          <Input label="Academic Year ID (UUID)" required value={admitForm.academicYearId} onChange={(e) => setAdmitForm({ ...admitForm, academicYearId: e.target.value })} />
          <Input label="Semester ID (UUID)" required value={admitForm.semesterId} onChange={(e) => setAdmitForm({ ...admitForm, semesterId: e.target.value })} />
          <label className="cursor-pointer" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <input type="checkbox" checked={admitForm.attendanceCleared} onChange={(e) => setAdmitForm({ ...admitForm, attendanceCleared: e.target.checked })} style={{ flexShrink: 0 }} />
            <span className="text-xs font-medium text-zinc-900 dark:text-white">Attendance Cleared</span>
          </label>
        </form>
      </Modal>
    </>
  );
}
