import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Award,
  BookOpen,
  CheckCircle2,
  CreditCard,
  ChevronRight,
  AlertTriangle,
} from 'lucide-react';
import {
  PageHeader,
  MetricCard,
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
} from '@/components/common';
import { useAuth } from '@/features/auth';
import {
  studentApi,
  type StudentPortalData,
  type StudentAttendanceData,
} from '../api';

const WEEKDAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'] as const;

export default function StudentPortal() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [portal, setPortal] = useState<StudentPortalData | null>(null);
  const [attendance, setAttendance] = useState<StudentAttendanceData | null>(null);
  const [selectedDay, setSelectedDay] = useState<string>('ALL');

  useEffect(() => {
    let isMounted = true;
    const fetchPortalData = async () => {
      try {
        setLoading(true);
        const [portalRes, attRes] = await Promise.allSettled([
          studentApi.getPortal(),
          studentApi.getAttendance(),
        ]);

        if (!isMounted) return;

        if (portalRes.status === 'fulfilled' && portalRes.value.data) {
          setPortal(portalRes.value.data);
        }
        if (attRes.status === 'fulfilled' && attRes.value.data) {
          setAttendance(attRes.value.data);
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

  const calendarEntries = WEEKDAYS.flatMap((day) => {
    const slots = portal?.weeklyCalendar?.[day] || [];
    return slots.map((slot, idx) => ({
      key: `${day}-${idx}`,
      day,
      ...slot,
    }));
  });

  const visibleEntries =
    selectedDay === 'ALL'
      ? calendarEntries
      : calendarEntries.filter((entry) => entry.day === selectedDay);

  const activeDays = WEEKDAYS.filter((day) => (portal?.weeklyCalendar?.[day] || []).length > 0);
  const upcomingPayment = portal?.upcomingSemesterPayment;

  return (
    <>
      <PageHeader
        title={user?.name || 'Student Portal'}
        badge={attendance?.currentSemester ? `Semester ${attendance.currentSemester}` : 'Active'}
        badgeVariant="emerald"
        actions={
          <Button
            variant="primary"
            size="sm"
            rightIcon={<ChevronRight style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
            onClick={() => navigate('/student/schedule')}
          >
            Full Timetable
          </Button>
        }
      />

      <section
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
          value={loading ? '...' : (portal?.cumulativeGpa !== undefined ? portal.cumulativeGpa.toFixed(2) : '—')}
          icon={GraduationCap}
          trend="Overall Standing"
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Cumulative"
        />
        <MetricCard
          label="Last Semester SGPA"
          value={loading ? '...' : (portal?.lastSemesterSgpa !== undefined ? portal.lastSemesterSgpa.toFixed(2) : '—')}
          icon={Award}
          trend="Previous Term"
          trendDirection="up"
          accentTheme="scholar"
          benchmark="SGPA"
        />
        <MetricCard
          label="Credits"
          value={loading ? '...' : (portal?.credit !== undefined ? `${portal.credit}` : '0')}
          icon={BookOpen}
          trend="Completed"
          trendDirection="neutral"
          accentTheme="scholar"
          benchmark="Units"
        />
        <MetricCard
          label="Attendance"
          value={loading ? '...' : (attendance?.overall?.percentage !== undefined ? `${attendance.overall.percentage}%` : '—')}
          icon={CheckCircle2}
          trend={attendance?.overall ? `${attendance.overall.attended} / ${attendance.overall.totalClasses} Sessions` : '—'}
          trendDirection={attendance?.overall && attendance.overall.percentage >= 75 ? 'up' : 'neutral'}
          accentTheme="emerald"
          benchmark="Overall"
        />
      </section>

      <Card>
        <CardHeader
          title="Upcoming Semester Payment"
          actions={
            upcomingPayment ? (
              <Badge
                variant={upcomingPayment.overdueDays > 0 ? 'failure' : 'warning'}
                size="sm"
                icon={upcomingPayment.overdueDays > 0 ? <AlertTriangle style={{ width: '11px', height: '11px', flexShrink: 0 }} /> : undefined}
              >
                {upcomingPayment.overdueDays > 0 ? `${upcomingPayment.overdueDays}d Overdue` : upcomingPayment.status}
              </Badge>
            ) : (
              <Badge variant="success" size="sm">
                Cleared
              </Badge>
            )
          }
        />
        <CardContent>
          {loading ? (
            <span className="text-xs text-zinc-500 font-mono">Checking tuition status...</span>
          ) : !upcomingPayment ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                width: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <span className="text-xs text-zinc-600 dark:text-zinc-400">
                No pending semester tuition invoices.
              </span>
              <Button variant="secondary" size="sm" onClick={() => navigate('/student/tuition')}>
                View Tuition Ledger
              </Button>
            </div>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                width: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                  gap: '12px',
                  width: '100%',
                  minWidth: 0,
                  boxSizing: 'border-box',
                }}
              >
                <div
                  className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60"
                  style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0, overflow: 'hidden', boxSizing: 'border-box' }}
                >
                  <span className="text-[11px] font-mono text-zinc-500 truncate">Invoice</span>
                  <span className="text-xs font-mono font-bold text-zinc-950 dark:text-white truncate">{upcomingPayment.transactionId}</span>
                  <span className="text-[11px] text-zinc-500 truncate">Semester {upcomingPayment.semester}</span>
                </div>
                <div
                  className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60"
                  style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0, overflow: 'hidden', boxSizing: 'border-box' }}
                >
                  <span className="text-[11px] font-mono text-zinc-500 truncate">Base Tuition</span>
                  <span className="text-sm font-mono font-bold tabular-nums text-zinc-950 dark:text-white truncate">
                    ${upcomingPayment.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-[11px] text-zinc-500 truncate">Due {upcomingPayment.lastDate}</span>
                </div>
                <div
                  className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60"
                  style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0, overflow: 'hidden', boxSizing: 'border-box' }}
                >
                  <span className="text-[11px] font-mono text-zinc-500 truncate">Accrued Fine</span>
                  <span className="text-sm font-mono font-bold tabular-nums text-rose-600 dark:text-rose-400 truncate">
                    ${upcomingPayment.fine.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-[11px] text-zinc-500 truncate">${upcomingPayment.finePerDay}/day late fee</span>
                </div>
                <div
                  className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60"
                  style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0, overflow: 'hidden', boxSizing: 'border-box' }}
                >
                  <span className="text-[11px] font-mono text-zinc-500 truncate">Total Payable</span>
                  <span className="text-sm font-mono font-bold tabular-nums text-emerald-700 dark:text-emerald-400 truncate">
                    ${upcomingPayment.totalPayable.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                  <span className="text-[11px] text-zinc-500 truncate">{upcomingPayment.remarks || 'Semester invoice'}</span>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', width: '100%', boxSizing: 'border-box' }}>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<CreditCard style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
                  onClick={() => navigate('/student/tuition')}
                >
                  Proceed to Payment
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader
          title="Weekly Calendar"
          actions={
            <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '6px', minWidth: 0 }}>
              <Button
                variant={selectedDay === 'ALL' ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setSelectedDay('ALL')}
              >
                All ({calendarEntries.length})
              </Button>
              {activeDays.map((day) => (
                <Button
                  key={day}
                  variant={selectedDay === day ? 'primary' : 'secondary'}
                  size="sm"
                  onClick={() => setSelectedDay(day)}
                >
                  {day.slice(0, 3)}
                </Button>
              ))}
            </div>
          }
        />

        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="680px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '190px', padding: '12px 16px' }}>Day & Time</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Code</TableHead>
                  <TableHead style={{ minWidth: '210px', padding: '12px 12px' }}>Subject</TableHead>
                  <TableHead align="right" style={{ width: '160px', padding: '12px 16px' }}>Instructor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={4} message="Loading weekly calendar..." />
                ) : visibleEntries.length === 0 ? (
                  <TableEmptyState colSpan={4} title="No scheduled classes" description="No timetable sessions assigned for this filter." />
                ) : (
                  visibleEntries.map((slot) => (
                    <TableRow key={slot.key}>
                      <TableCell style={{ width: '190px', padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
                          <span style={{ flexShrink: 0 }}>
                            <Badge variant="neutral" size="sm">
                              {slot.day.slice(0, 3)}
                            </Badge>
                          </span>
                          <span className="text-xs text-zinc-600 dark:text-zinc-300 font-mono truncate">
                            {slot.time.start.slice(0, 5)} – {slot.time.end.slice(0, 5)}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                        <Badge variant="neutral" size="sm">
                          {slot.subjectCode}
                        </Badge>
                      </TableCell>
                      <TableCell style={{ minWidth: '210px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{slot.subject}</span>
                        </div>
                      </TableCell>
                      <TableCell align="right" style={{ width: '160px', padding: '12px 16px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300 truncate block">{slot.teacherName}</span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </>
  );
}
