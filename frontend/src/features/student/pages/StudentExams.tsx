import { useState, useEffect } from 'react';
import { Calendar, CreditCard, Award } from 'lucide-react';
import {
  PageHeader,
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
  Tabs,
} from '@/components/common';
import {
  studentApi,
  type StudentExamScheduleItem,
  type StudentAdmitCardItem,
  type StudentExamResultItem,
} from '../api';

type ExamTab = 'schedule' | 'admit-card' | 'results';

export default function StudentExams() {
  const [activeTab, setActiveTab] = useState<ExamTab>('schedule');
  const [loading, setLoading] = useState(true);
  const [schedules, setSchedules] = useState<StudentExamScheduleItem[]>([]);
  const [admitCards, setAdmitCards] = useState<StudentAdmitCardItem[]>([]);
  const [results, setResults] = useState<StudentExamResultItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    Promise.allSettled([
      studentApi.getExamSchedule(),
      studentApi.getExamAdmitCard(),
      studentApi.getExamResults(),
    ])
      .then(([sRes, aRes, rRes]) => {
        if (!isMounted) return;
        if (sRes.status === 'fulfilled' && Array.isArray(sRes.value.data)) setSchedules(sRes.value.data);
        if (aRes.status === 'fulfilled' && Array.isArray(aRes.value.data)) setAdmitCards(aRes.value.data);
        if (rRes.status === 'fulfilled' && Array.isArray(rRes.value.data)) setResults(rRes.value.data);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      <PageHeader title="Examinations" badge="Published" badgeVariant="emerald" />

      <Tabs
        tabs={[
          { id: 'schedule', label: `Schedule (${schedules.length})`, icon: <Calendar style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
          { id: 'admit-card', label: `Admit Cards (${admitCards.length})`, icon: <CreditCard style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
          { id: 'results', label: `Results (${results.length})`, icon: <Award style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
        ]}
        activeTab={activeTab}
        onChange={(id) => setActiveTab(id as ExamTab)}
      />

      {activeTab === 'schedule' && (
        <Card>
          <CardHeader title="Published Exam Schedule" actions={<Badge variant="neutral">{schedules.length} Exams</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="680px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ minWidth: '210px', padding: '12px 16px' }}>Exam</TableHead>
                    <TableHead style={{ width: '120px', padding: '12px 12px' }}>Date</TableHead>
                    <TableHead style={{ width: '140px', padding: '12px 12px' }}>Time</TableHead>
                    <TableHead align="right" style={{ width: '140px', padding: '12px 16px' }}>Room</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={4} message="Loading exam schedules..." />
                  ) : schedules.length === 0 ? (
                    <TableEmptyState colSpan={4} title="No published exam schedules" />
                  ) : (
                    schedules.map((s) => (
                      <TableRow key={s.id}>
                        <TableCell style={{ minWidth: '210px', padding: '12px 16px' }}>
                          <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{s.exam?.name || s.examId}</span>
                            <span className="font-mono text-[11px] text-zinc-500 truncate block">{s.exam?.subject?.code || s.exam?.examType || 'EXAM'}</span>
                          </div>
                        </TableCell>
                        <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">{s.examDate}</span>
                        </TableCell>
                        <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">{s.startTime}–{s.endTime}</span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '140px', padding: '12px 16px' }}>
                          <Badge variant="neutral" size="sm">{s.room?.roomNumber || 'TBA'}</Badge>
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

      {activeTab === 'admit-card' && (
        <Card>
          <CardHeader title="Issued Admit Cards" actions={<Badge variant="neutral">{admitCards.length} Cards</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="620px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '180px', padding: '12px 16px' }}>Card Number</TableHead>
                    <TableHead style={{ minWidth: '180px', padding: '12px 12px' }}>Term / Semester</TableHead>
                    <TableHead style={{ width: '130px', padding: '12px 12px' }}>Attendance</TableHead>
                    <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={4} message="Loading admit cards..." />
                  ) : admitCards.length === 0 ? (
                    <TableEmptyState colSpan={4} title="No admit cards issued" description="Admit cards appear once CoE issues clearance." />
                  ) : (
                    admitCards.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                          <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white">{c.cardNumber || c.id.slice(0, 12)}</span>
                        </TableCell>
                        <TableCell style={{ minWidth: '180px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">
                            {c.academicYear?.name || 'Active Term'} {c.semester?.name ? `· ${c.semester.name}` : ''}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: '130px', padding: '12px 12px' }}>
                          <Badge variant={c.attendanceCleared ? 'success' : 'failure'} size="sm">
                            {c.attendanceCleared ? 'Cleared' : 'Hold'}
                          </Badge>
                        </TableCell>
                        <TableCell align="right" style={{ width: '110px', padding: '12px 16px' }}>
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

      {activeTab === 'results' && (
        <Card>
          <CardHeader title="Published Exam Results" actions={<Badge variant="neutral">{results.length} Results</Badge>} />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="660px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ minWidth: '220px', padding: '12px 16px' }}>Exam / Subject</TableHead>
                    <TableHead style={{ width: '120px', padding: '12px 12px' }}>Marks</TableHead>
                    <TableHead style={{ minWidth: '160px', padding: '12px 12px' }}>Remarks</TableHead>
                    <TableHead align="right" style={{ width: '100px', padding: '12px 16px' }}>Grade</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableLoadingState colSpan={4} message="Loading published results..." />
                  ) : results.length === 0 ? (
                    <TableEmptyState colSpan={4} title="No published exam results" />
                  ) : (
                    results.map((r) => (
                      <TableRow key={r.id}>
                        <TableCell style={{ minWidth: '220px', padding: '12px 16px' }}>
                          <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{r.exam?.name || 'Exam'}</span>
                            <span className="font-mono text-[11px] text-zinc-500 truncate block">{r.exam?.subject?.code || r.exam?.examType || '—'}</span>
                          </div>
                        </TableCell>
                        <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                          <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200">
                            {r.isAbsent ? 'ABSENT' : `${r.marksObtained}${r.exam?.totalMarks ? ` / ${r.exam.totalMarks}` : ''}`}
                          </span>
                        </TableCell>
                        <TableCell style={{ minWidth: '160px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate block">{r.remarks || '—'}</span>
                        </TableCell>
                        <TableCell align="right" style={{ width: '100px', padding: '12px 16px' }}>
                          <Badge variant="neutral" size="sm">{r.grade || '—'}</Badge>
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
    </>
  );
}
