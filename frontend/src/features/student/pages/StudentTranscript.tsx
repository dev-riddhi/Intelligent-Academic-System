import { useState, useEffect } from 'react';
import { Award, GraduationCap, Download, CheckCircle2, Loader2 } from 'lucide-react';
import {
  PageHeader,
  MetricCard,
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
} from '@/components/common';
import { studentApi, type StudentTranscriptData } from '../api';

export default function StudentTranscript() {
  const [loading, setLoading] = useState(true);
  const [transcript, setTranscript] = useState<StudentTranscriptData | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchTranscript = async () => {
      try {
        setLoading(true);
        const res = await studentApi.getTranscript();
        if (isMounted && res.data) {
          setTranscript(res.data);
        }
      } catch (err) {
        console.error('Failed to load student transcript:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchTranscript();
    return () => {
      isMounted = false;
    };
  }, []);

  const semesters = transcript?.semesters || [];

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
        title="Transcript"
        badge={transcript?.cumulativeGpa !== undefined ? `GPA: ${transcript.cumulativeGpa.toFixed(2)}` : 'Transcript'}
        badgeVariant="emerald"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<Download style={{ width: '13px', height: '13px' }} />}
            onClick={() => window.print()}
          >
            Download PDF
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
        <MetricCard
          label="Cumulative GPA"
          value={loading ? '...' : (transcript?.cumulativeGpa !== undefined ? transcript.cumulativeGpa.toFixed(2) : '—')}
          icon={Award}
          trend="Overall"
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Cumulative"
        />
        <MetricCard
          label="Credits Completed"
          value={loading ? '...' : (transcript?.totalCreditsEarned !== undefined ? `${transcript.totalCreditsEarned}` : '—')}
          icon={GraduationCap}
          trend="Earned"
          trendDirection="neutral"
          accentTheme="scholar"
          benchmark="Total Credits"
        />
        <MetricCard
          label="Academic Standing"
          value={loading ? '...' : (transcript?.academicStanding ? transcript.academicStanding.replace(/_/g, ' ') : '—')}
          icon={CheckCircle2}
          trend="Status"
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Registry"
        />
      </div>

      {loading ? (
        <Card>
          <CardContent>
            <div
              className="text-zinc-500 text-xs"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '48px 16px',
                gap: '8px',
                boxSizing: 'border-box',
              }}
            >
              <Loader2 style={{ width: '16px', height: '16px', flexShrink: 0 }} className="animate-spin text-zinc-400" />
              <span>Loading transcript records...</span>
            </div>
          </CardContent>
        </Card>
      ) : semesters.length === 0 ? (
        <Card>
          <CardHeader title="Academic Records" />
          <CardContent noPadding>
            <TableContainer>
              <Table minWidth="660px">
                <TableHeader>
                  <TableRow isHeader>
                    <TableHead style={{ width: '120px', padding: '12px 16px' }}>Code</TableHead>
                    <TableHead style={{ minWidth: '240px', padding: '12px 12px' }}>Course</TableHead>
                    <TableHead style={{ width: '100px', padding: '12px 12px' }}>Grade</TableHead>
                    <TableHead style={{ width: '100px', padding: '12px 12px' }}>Points</TableHead>
                    <TableHead align="right" style={{ width: '100px', padding: '12px 16px' }}>Credits</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableEmptyState colSpan={5} title="No transcript records on file" />
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      ) : (
        semesters.map((sem) => (
          <Card key={sem.term}>
            <CardHeader
              title={sem.term}
              actions={
                <Badge variant="success" size="md">
                  GPA: {sem.termGpa.toFixed(2)}
                </Badge>
              }
            />

            <CardContent noPadding>
              <TableContainer>
                <Table minWidth="660px">
                  <TableHeader>
                    <TableRow isHeader>
                      <TableHead style={{ width: '120px', padding: '12px 16px' }}>Code</TableHead>
                      <TableHead style={{ minWidth: '240px', padding: '12px 12px' }}>Course</TableHead>
                      <TableHead style={{ width: '100px', padding: '12px 12px' }}>Grade</TableHead>
                      <TableHead style={{ width: '100px', padding: '12px 12px' }}>Points</TableHead>
                      <TableHead align="right" style={{ width: '100px', padding: '12px 16px' }}>Credits</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sem.courses.length === 0 ? (
                      <TableEmptyState colSpan={5} title="No courses recorded for this term" />
                    ) : (
                      sem.courses.map((c) => (
                        <TableRow key={c.code}>
                          <TableCell style={{ width: '120px', padding: '12px 16px' }}>
                            <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white">{c.code}</span>
                          </TableCell>
                          <TableCell style={{ minWidth: '240px', padding: '12px 12px' }}>
                            <div style={{ minWidth: 0, overflow: 'hidden' }}>
                              <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">{c.name}</span>
                            </div>
                          </TableCell>
                          <TableCell style={{ width: '100px', padding: '12px 12px' }}>
                            <Badge variant="neutral" size="sm">
                              {c.grade}
                            </Badge>
                          </TableCell>
                          <TableCell style={{ width: '100px', padding: '12px 12px' }}>
                            <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400">{c.points.toFixed(1)}</span>
                          </TableCell>
                          <TableCell align="right" style={{ width: '100px', padding: '12px 16px' }}>
                            <span className="text-xs font-mono text-zinc-800 dark:text-zinc-200">{c.credits}.0</span>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
