import { useEffect, useState } from 'react';
import { Award, CheckCircle2, FileText, Loader2 } from 'lucide-react';
import {
  Badge,
  Card,
  CardContent,
  MetricCard,
  MetricGrid,
  PageHeader,
  Table,
  TableContainer,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmptyState,
} from '@/components/common';
import { studentMarksApi, type StudentMarkItem } from './api';

export default function StudentMarks() {
  const [loading, setLoading] = useState(true);
  const [marks, setMarks] = useState<StudentMarkItem[]>([]);

  useEffect(() => {
    let mounted = true;
    studentMarksApi
      .list()
      .then((res) => {
        if (mounted && res.data) setMarks(res.data);
      })
      .catch((err) => console.error('Failed to load student marks:', err))
      .finally(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const totalExams = marks.length;
  const passedExams = marks.filter(
    (m) => !m.isAbsent && Number(m.marksObtained) >= Number(m.exam?.passingMarks ?? 0)
  ).length;
  const avgPercentage =
    totalExams > 0
      ? Math.round(
          marks.reduce((acc, m) => {
            const total = Number(m.exam?.totalMarks || 100);
            const score = m.isAbsent ? 0 : Number(m.marksObtained || 0);
            return acc + (total > 0 ? (score / total) * 100 : 0);
          }, 0) / totalExams
        )
      : 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
      <PageHeader title="Exam Marks" badge={`${totalExams} results`} />

      <MetricGrid>
        <MetricCard
          label="Exams Graded"
          value={loading ? '...' : String(totalExams)}
          icon={FileText}
          accentTheme="slate"
          benchmark="Total Assessments"
        />
        <MetricCard
          label="Passed"
          value={loading ? '...' : String(passedExams)}
          icon={CheckCircle2}
          accentTheme="emerald"
          benchmark="Cleared Exams"
        />
        <MetricCard
          label="Average Score"
          value={loading ? '...' : `${avgPercentage}%`}
          icon={Award}
          accentTheme="scholar"
          benchmark="Overall Percentage"
        />
      </MetricGrid>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="700px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ minWidth: '200px', padding: '12px 16px' }}>Exam &amp; Subject</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Type</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Date</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Marks</TableHead>
                  <TableHead style={{ width: '90px', padding: '12px 12px' }}>Grade</TableHead>
                  <TableHead style={{ width: '110px', padding: '12px 16px', textAlign: 'right' }}>Result</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={6} style={{ padding: '40px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }} className="text-xs text-zinc-500">
                        <Loader2 className="animate-spin" style={{ width: '16px', height: '16px' }} />
                        <span>Loading marks...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : marks.length === 0 ? (
                  <TableEmptyState colSpan={6} title="No marks available" description="Your published exam results will appear here." />
                ) : (
                  marks.map((m) => {
                    const passed = !m.isAbsent && Number(m.marksObtained) >= Number(m.exam?.passingMarks ?? 0);
                    return (
                      <TableRow key={m.id}>
                        <TableCell style={{ minWidth: '200px', padding: '12px 16px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                            <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{m.exam?.name || 'Exam'}</span>
                            <span className="text-[11px] text-zinc-500 truncate">
                              {m.exam?.subject?.name || ''} {m.exam?.subject?.code ? `(${m.exam.subject.code})` : ''}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                          <Badge variant="neutral">{m.exam?.examType || '—'}</Badge>
                        </TableCell>
                        <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                          <span className="text-xs text-zinc-600 dark:text-zinc-400">{m.exam?.date || '—'}</span>
                        </TableCell>
                        <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                          <span className="text-xs font-mono font-semibold text-zinc-900 dark:text-white">
                            {m.isAbsent ? '0' : m.marksObtained} / {m.exam?.totalMarks ?? '100'}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: '90px', padding: '12px 12px' }}>
                          <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">{m.grade || '—'}</span>
                        </TableCell>
                        <TableCell style={{ width: '110px', padding: '12px 16px', textAlign: 'right' }}>
                          <Badge variant={m.isAbsent ? 'failure' : passed ? 'success' : 'warning'}>
                            {m.isAbsent ? 'Absent' : passed ? 'Passed' : 'Failed'}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </div>
  );
}
