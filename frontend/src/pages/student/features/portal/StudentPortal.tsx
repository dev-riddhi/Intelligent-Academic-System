import { useState, useEffect } from 'react';
import { ScheduleCard } from '../../components/ScheduleCard';
import { GraduationCap, CheckCircle2, Clock, BookOpen } from 'lucide-react';
import {
  PageHeader,
  MetricCard,
  MetricGrid,
  Badge,
  Card,
  CardHeader,
  CardContent,
} from '@/components/common';
import { useAuth } from '@/pages/auth';
import {
  studentApi,
  type StudentPortalData,
  type StudentAttendanceData,
  type StudentTuitionData,
  type StudentScheduleData,
} from './api';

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

  return (
    <>
      <PageHeader
        title={portal?.name || user?.name || 'Student Portal'}
        badge={portal?.status || 'Active'}
        badgeVariant="emerald"
      />

      <MetricGrid>
        <MetricCard
          label="GPA"
          value={loading ? '...' : (portal?.cumulativeGpa !== undefined ? portal.cumulativeGpa.toFixed(2) : '—')}
          icon={GraduationCap}
          trend={portal?.degreeTrack || 'No program assigned'}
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
      </MetricGrid>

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
            <div className="flex min-w-0 flex-col gap-1">
              <span className="text-[11px] font-mono text-zinc-500">Batch / Class</span>
              <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                {[portal?.batchName, portal?.className].filter(Boolean).join(' · ') || 'Unassigned'}
              </span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0, overflow: 'hidden', boxSizing: 'border-box' }}>
              <span className="text-[11px] font-mono text-zinc-500">Academic Advisor</span>
              <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{portal?.academicAdvisor || '—'}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <ScheduleCard schedule={schedule} loading={loading} summary />
    </>
  );
}
