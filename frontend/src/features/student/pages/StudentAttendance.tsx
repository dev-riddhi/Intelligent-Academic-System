import { useState, useEffect } from 'react';
import { CalendarCheck, CheckCircle2, Clock, AlertTriangle, Loader2 } from 'lucide-react';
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
} from '@/components/common';
import { studentApi, type StudentAttendanceData, type StudentAttendanceRecordItem } from '../api';

export default function StudentAttendance() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<StudentAttendanceData | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchAttendance = async () => {
      try {
        setLoading(true);
        const res = await studentApi.getAttendance();
        if (isMounted && res.data) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Failed to load student attendance:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchAttendance();
    return () => {
      isMounted = false;
    };
  }, []);

  const records: StudentAttendanceRecordItem[] = data?.records || [];
  const summary = data?.summary;
  const presentCount = records.filter((r) => r.status.toUpperCase() === 'PRESENT').length;
  const absentCount = records.filter((r) => r.status.toUpperCase() === 'ABSENT').length;
  const lateCount = records.filter((r) => r.status.toUpperCase() === 'LATE').length;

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
        title="Attendance"
        badge={summary?.attendanceRate ? `Rate: ${summary.attendanceRate}` : 'Attendance'}
        badgeVariant="emerald"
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
          label="Logged Sessions"
          value={loading ? '...' : (summary?.totalSessions !== undefined ? `${summary.totalSessions}` : `${records.length}`)}
          icon={CalendarCheck}
          trend={summary?.attendanceRate || '—'}
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Overall"
        />
        <MetricCard
          label="Present"
          value={loading ? '...' : `${summary?.presentSessions ?? presentCount}`}
          icon={CheckCircle2}
          trend={summary?.status || 'Active'}
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Recorded"
        />
        <MetricCard
          label="Late / Tardy"
          value={loading ? '...' : `${lateCount}`}
          icon={Clock}
          trend="Punctuality"
          trendDirection="neutral"
          accentTheme="gold"
          benchmark="Recorded"
        />
        <MetricCard
          label="Absences"
          value={loading ? '...' : `${absentCount}`}
          icon={AlertTriangle}
          trend="Total Missed"
          trendDirection={absentCount > 0 ? 'down' : 'neutral'}
          accentTheme="scholar"
          benchmark="Recorded"
        />
      </div>

      <Card>
        <CardHeader
          title="Roll Call History"
          actions={<Badge variant="neutral">{records.length} Records</Badge>}
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="680px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '130px', padding: '12px 16px' }}>Date</TableHead>
                  <TableHead style={{ width: '240px', padding: '12px 12px' }}>Course</TableHead>
                  <TableHead style={{ minWidth: '190px', padding: '12px 12px' }}>Remarks</TableHead>
                  <TableHead align="right" style={{ width: '120px', padding: '12px 16px' }}>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4}>
                      <div
                        className="text-zinc-500 text-xs"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '40px 16px',
                          gap: '8px',
                          boxSizing: 'border-box',
                        }}
                      >
                        <Loader2 style={{ width: '16px', height: '16px', flexShrink: 0 }} className="animate-spin text-zinc-400" />
                        <span>Loading attendance records...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : records.length === 0 ? (
                  <TableEmptyState colSpan={4} title="No attendance records logged" />
                ) : (
                  records.map((log) => {
                    const statusUpper = log.status.toUpperCase();
                    return (
                      <TableRow key={log.id}>
                        <TableCell style={{ width: '130px', padding: '12px 16px' }}>
                          <span className="font-mono text-xs text-zinc-900 dark:text-white font-medium">
                            {log.date ? new Date(log.date).toLocaleDateString() : '—'}
                          </span>
                        </TableCell>
                        <TableCell style={{ width: '240px', padding: '12px 12px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0, overflow: 'hidden' }}>
                            <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate">
                              {log.subject?.name || 'Academic Class Session'}
                            </span>
                            {log.subject?.code && (
                              <span className="text-[11px] font-mono text-zinc-500 truncate">
                                {log.subject.code}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell style={{ minWidth: '190px', padding: '12px 12px' }}>
                          <div style={{ minWidth: 0, overflow: 'hidden' }}>
                            <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate block">
                              {log.remarks || '—'}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell align="right" style={{ width: '120px', padding: '12px 16px' }}>
                          <Badge
                            variant={
                              statusUpper === 'PRESENT'
                                ? 'success'
                                : statusUpper === 'LATE'
                                  ? 'warning'
                                  : statusUpper === 'ABSENT'
                                    ? 'failure'
                                    : 'neutral'
                            }
                            size="sm"
                            hasDot
                          >
                            {statusUpper}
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
