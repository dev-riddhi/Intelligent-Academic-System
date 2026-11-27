import { useState, useEffect } from 'react';
import {
  GraduationCap,
  CheckCircle2,
  Clock,
  BookOpen,
  Loader2,
} from 'lucide-react';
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
import { useAuth } from '@/features/auth';
import {
  studentApi,
  type StudentPortalData,
  type StudentAttendanceData,
  type StudentTuitionData,
  type StudentScheduleData,
} from '../api';

export default function StudentPortal() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [portal, setPortal] = useState<StudentPortalData | null>(null);
  const [attendance, setAttendance] = useState<StudentAttendanceData | null>(null);
  const [tuition, setTuition] = useState<StudentTuitionData | null>(null);
  const [schedule, setSchedule] = useState<StudentScheduleData | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchPortalData = async () => {
      try {
        setLoading(true);
        const [portalRes, attRes, tuiRes, schRes] = await Promise.allSettled([
          studentApi.getPortal(),
          studentApi.getAttendance(),
          studentApi.getTuition(),
          studentApi.getSchedule(),
        ]);

        if (!isMounted) return;

        if (portalRes.status === 'fulfilled' && portalRes.value.data) {
          setPortal(portalRes.value.data);
        }
        if (attRes.status === 'fulfilled' && attRes.value.data) {
          setAttendance(attRes.value.data);
        }
        if (tuiRes.status === 'fulfilled' && tuiRes.value.data) {
          setTuition(tuiRes.value.data);
        }
        if (schRes.status === 'fulfilled' && schRes.value.data) {
          setSchedule(schRes.value.data);
        }
      } catch (err) {
        console.error('Failed to load student portal data:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPortalData();
    return () => {
      isMounted = false;
    };
  }, []);

  const scheduleSlots =
    schedule?.weeklySchedule?.flatMap((d) =>
      (d.slots || []).map((slot, idx) => ({
        key: `${d.day}-${idx}`,
        day: d.day,
        ...slot,
      }))
    ) || [];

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
        title={portal?.name || user?.name || 'Student Portal'}
        badge={portal?.status || 'Active'}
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
          label="GPA"
          value={loading ? '...' : (portal?.cumulativeGpa !== undefined ? portal.cumulativeGpa.toFixed(2) : '—')}
          icon={GraduationCap}
          trend={portal?.degreeTrack || 'Enrolled'}
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Cumulative"
        />
        <MetricCard
          label="Attendance"
          value={loading ? '...' : (attendance?.summary?.attendanceRate || '—')}
          icon={CheckCircle2}
          trend={attendance?.summary ? `${attendance.summary.presentSessions} / ${attendance.summary.totalSessions}` : '—'}
          trendDirection="up"
          accentTheme="emerald"
          benchmark={attendance?.summary?.status || '—'}
        />
        <MetricCard
          label="Credits Completed"
          value={loading ? '...' : (portal?.totalCreditsCompleted !== undefined ? `${portal.totalCreditsCompleted}` : '0')}
          icon={BookOpen}
          trend={portal?.academicYear || 'Academic Year'}
          trendDirection="neutral"
          accentTheme="scholar"
          benchmark="Earned"
        />
        <MetricCard
          label="Tuition Balance"
          value={loading ? '...' : (tuition?.accountSummary?.outstandingBalance || '$0.00')}
          icon={Clock}
          trend={tuition?.accountSummary?.paymentStatus || '—'}
          trendDirection="neutral"
          accentTheme="scholar"
          benchmark={tuition?.accountSummary?.nextBillingCycle || '—'}
        />
      </div>

      <Card>
        <CardHeader
          title="Academic Profile"
          actions={<Badge variant="neutral">{portal?.rollNumber || portal?.studentCode || 'Student'}</Badge>}
        />
        <CardContent>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '16px',
              width: '100%',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0, overflow: 'hidden', boxSizing: 'border-box' }}>
              <span className="text-[11px] font-mono text-zinc-500">Email</span>
              <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{portal?.email || '—'}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0, overflow: 'hidden', boxSizing: 'border-box' }}>
              <span className="text-[11px] font-mono text-zinc-500">Degree Track</span>
              <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{portal?.degreeTrack || '—'}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0, overflow: 'hidden', boxSizing: 'border-box' }}>
              <span className="text-[11px] font-mono text-zinc-500">Academic Year</span>
              <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{portal?.academicYear || '—'}</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0, overflow: 'hidden', boxSizing: 'border-box' }}>
              <span className="text-[11px] font-mono text-zinc-500">Academic Advisor</span>
              <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{portal?.academicAdvisor || '—'}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader
          title="Weekly Classes"
          actions={<Badge variant="neutral">{schedule?.term || 'Current Term'}</Badge>}
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="680px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '170px', padding: '12px 16px' }}>Day & Time</TableHead>
                  <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>Course</TableHead>
                  <TableHead style={{ width: '170px', padding: '12px 12px' }}>Instructor</TableHead>
                  <TableHead align="right" style={{ width: '120px', padding: '12px 16px' }}>Room</TableHead>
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
                        <span>Loading classes...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : scheduleSlots.length === 0 ? (
                  <TableEmptyState colSpan={4} title="No scheduled classes" />
                ) : (
                  scheduleSlots.map((slot) => (
                    <TableRow key={slot.key}>
                      <TableCell style={{ width: '170px', padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
                          <span style={{ flexShrink: 0 }}>
                            <Badge variant="neutral" size="sm">
                              {slot.day.slice(0, 3)}
                            </Badge>
                          </span>
                          <span className="text-xs text-zinc-600 dark:text-zinc-300 font-mono truncate">{slot.time}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ minWidth: '220px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{slot.course}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '170px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">{slot.instructor}</span>
                        </div>
                      </TableCell>
                      <TableCell align="right" style={{ width: '120px', padding: '12px 16px' }}>
                        <Badge variant="neutral" size="sm">
                          {slot.room}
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
    </div>
  );
}
