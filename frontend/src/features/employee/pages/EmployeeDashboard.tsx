import { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth';
import {
  BookOpen,
  CalendarCheck,
  Award,
  Users,
  Server,
  Headphones,
  Receipt,
  Banknote,
  FileSpreadsheet,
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
  TableLoadingState,
} from '@/components/common';
import { employeeApi, type EmployeeOverviewData } from '@/api';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const employeeType = user?.employeeType || 'teacher';

  const [dashboard, setDashboard] = useState<EmployeeOverviewData | null>(null);
  const [sections, setSections] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [fees, setFees] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    employeeApi
      .getDashboard()
      .then((res) => {
        if (res?.data) {
          setDashboard(res.data);
        }
      })
      .catch((err) => {
        console.warn('Failed to load employee dashboard:', err?.message);
      })
      .finally(() => {
        setIsLoading(false);
      });

    if (employeeType === 'teacher') {
      employeeApi.getTeacherSections().then((r) => setSections(r?.data || [])).catch(() => {});
    } else if (employeeType === 'it') {
      employeeApi.getITTickets().then((r) => setTickets(r?.data || [])).catch(() => {});
    } else if (employeeType === 'accounts') {
      employeeApi.getAccountsFees().then((r) => setFees(r?.data || [])).catch(() => {});
    }
  }, [employeeType]);

  const stats = dashboard?.quickStats;

  return (
    <>
      <PageHeader
        title="Dashboard"
        badge={employeeType.toUpperCase()}
        badgeVariant="scholar"
      />

      {/* Dynamic Metric Cards based on Employee Type */}
      {employeeType === 'teacher' && (
        <>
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
            <MetricCard label="Teaching Sections" value={sections.length} icon={BookOpen} trend="Assigned" trendDirection="up" accentTheme="scholar" benchmark="Active" />
            <MetricCard label="Upcoming Sessions" value={stats?.upcomingSessions || 0} icon={CalendarCheck} trend="Schedule" trendDirection="up" accentTheme="emerald" benchmark="This Week" />
            <MetricCard label="Active Tasks" value={stats?.activeTasks || 0} icon={Award} trend="Action Items" trendDirection="neutral" accentTheme="scholar" benchmark="Pending" />
            <MetricCard label="Approvals" value={stats?.pendingApprovals || 0} icon={Users} trend="Advising" trendDirection="neutral" accentTheme="scholar" benchmark="In Queue" />
          </div>

          <Card>
            <CardHeader
              title="Assigned Sections"
              actions={<Badge variant="neutral">{sections.length} Sections</Badge>}
            />
            <CardContent noPadding>
              <TableContainer>
                <Table minWidth="650px">
                  <TableHeader>
                    <TableRow isHeader>
                      <TableHead style={{ width: '240px', padding: '12px 16px' }}>Course</TableHead>
                      <TableHead style={{ minWidth: '160px', padding: '12px 12px' }}>Section</TableHead>
                      <TableHead style={{ width: '120px', padding: '12px 12px' }}>Credits</TableHead>
                      <TableHead align="right" style={{ width: '130px', padding: '12px 16px' }}>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableLoadingState colSpan={4} message="Loading assigned sections..." />
                    ) : sections.length === 0 ? (
                      <TableEmptyState colSpan={4} title="No assigned sections" description="No teaching sections assigned." />
                    ) : (
                      sections.map((s) => (
                        <TableRow key={s.id}>
                          <TableCell style={{ width: '240px', padding: '12px 16px' }}>
                            <div style={{ minWidth: 0, overflow: 'hidden' }}>
                              <span className="font-bold text-xs text-zinc-900 dark:text-white block font-mono truncate">
                                {s.subject?.code || '—'}
                              </span>
                              <span className="text-xs text-zinc-600 dark:text-zinc-400 block truncate">
                                {s.subject?.name || '—'}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell style={{ minWidth: '160px', padding: '12px 12px' }}>
                            <div style={{ minWidth: 0, overflow: 'hidden' }}>
                              <span className="text-xs text-zinc-800 dark:text-zinc-200 block truncate">
                                {s.class?.name || s.id.slice(0, 6)}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                            <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
                              {s.subject?.credits != null ? `${s.subject.credits} Credits` : '—'}
                            </span>
                          </TableCell>
                          <TableCell align="right" style={{ width: '130px', padding: '12px 16px' }}>
                            <Badge variant={s.isPrimary ? 'success' : 'neutral'} size="sm">
                              {s.isPrimary ? 'Primary' : 'Co-Instructor'}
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
        </>
      )}

      {employeeType === 'it' && (
        <>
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
            <MetricCard label="Open Tickets" value={tickets.length} icon={Headphones} trend="Service Desk" trendDirection="neutral" accentTheme="scholar" benchmark="In Queue" />
            <MetricCard label="Active Tasks" value={stats?.activeTasks || 0} icon={Server} trend="Infrastructure" trendDirection="up" accentTheme="emerald" benchmark="Assigned" />
            <MetricCard label="Critical Incidents" value={tickets.filter((t) => t.priority === 'CRITICAL').length} icon={Server} trend="High Priority" trendDirection="neutral" accentTheme="gold" benchmark="Critical" />
            <MetricCard label="Approvals" value={stats?.pendingApprovals || 0} icon={Users} trend="Provisioning" trendDirection="neutral" accentTheme="scholar" benchmark="Pending" />
          </div>

          <Card>
            <CardHeader
              title="Recent IT Tickets"
              actions={<Badge variant="neutral">{tickets.length} Incidents</Badge>}
            />
            <CardContent noPadding>
              <TableContainer>
                <Table minWidth="650px">
                  <TableHeader>
                    <TableRow isHeader>
                      <TableHead style={{ width: '160px', padding: '12px 16px' }}>Ticket</TableHead>
                      <TableHead style={{ minWidth: '220px', padding: '12px 12px' }}>Title</TableHead>
                      <TableHead style={{ width: '130px', padding: '12px 12px' }}>Priority</TableHead>
                      <TableHead align="right" style={{ width: '140px', padding: '12px 16px' }}>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableLoadingState colSpan={4} message="Loading IT tickets..." />
                    ) : tickets.length === 0 ? (
                      <TableEmptyState colSpan={4} title="No active tickets" description="No IT support incidents reported." />
                    ) : (
                      tickets.slice(0, 5).map((t) => (
                        <TableRow key={t.id}>
                          <TableCell style={{ width: '160px', padding: '12px 16px' }}>
                            <div style={{ minWidth: 0, overflow: 'hidden' }}>
                              <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white truncate block">{t.id}</span>
                            </div>
                          </TableCell>
                          <TableCell style={{ minWidth: '220px', padding: '12px 12px' }}>
                            <div style={{ minWidth: 0, overflow: 'hidden' }}>
                              <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{t.title}</span>
                            </div>
                          </TableCell>
                          <TableCell style={{ width: '130px', padding: '12px 12px' }}>
                            <Badge variant={t.priority === 'CRITICAL' ? 'failure' : 'warning'} size="sm">
                              {t.priority}
                            </Badge>
                          </TableCell>
                          <TableCell align="right" style={{ width: '140px', padding: '12px 16px' }}>
                            <Badge variant="neutral" size="sm">
                              {t.status}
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
        </>
      )}

      {employeeType === 'accounts' && (
        <>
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
            <MetricCard label="Recent Receipts" value={fees.length} icon={Receipt} trend="Recorded" trendDirection="up" accentTheme="emerald" benchmark="Invoices" />
            <MetricCard label="Active Tasks" value={stats?.activeTasks || 0} icon={Banknote} trend="Ledgers" trendDirection="neutral" accentTheme="scholar" benchmark="Queue" />
            <MetricCard label="Pending Settlements" value={fees.filter((f) => f.status !== 'COMPLETED').length} icon={Receipt} trend="In Review" trendDirection="neutral" accentTheme="gold" benchmark="Pending" />
            <MetricCard label="Approvals" value={stats?.pendingApprovals || 0} icon={FileSpreadsheet} trend="Disbursements" trendDirection="neutral" accentTheme="scholar" benchmark="In Queue" />
          </div>

          <Card>
            <CardHeader
              title="Recent Tuition Invoices"
              actions={<Badge variant="neutral">{fees.length} Records</Badge>}
            />
            <CardContent noPadding>
              <TableContainer>
                <Table minWidth="650px">
                  <TableHeader>
                    <TableRow isHeader>
                      <TableHead style={{ width: '180px', padding: '12px 16px' }}>Transaction</TableHead>
                      <TableHead style={{ minWidth: '200px', padding: '12px 12px' }}>Student</TableHead>
                      <TableHead style={{ width: '140px', padding: '12px 12px' }}>Amount</TableHead>
                      <TableHead align="right" style={{ width: '130px', padding: '12px 16px' }}>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? (
                      <TableLoadingState colSpan={4} message="Loading tuition invoices..." />
                    ) : fees.length === 0 ? (
                      <TableEmptyState colSpan={4} title="No transactions" description="No accounts receivables recorded." />
                    ) : (
                      fees.slice(0, 5).map((f) => (
                        <TableRow key={f.id}>
                          <TableCell style={{ width: '180px', padding: '12px 16px' }}>
                            <div style={{ minWidth: 0, overflow: 'hidden' }}>
                              <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white block truncate">{f.transactionId}</span>
                            </div>
                          </TableCell>
                          <TableCell style={{ minWidth: '200px', padding: '12px 12px' }}>
                            <div style={{ minWidth: 0, overflow: 'hidden' }}>
                              <span className="text-xs font-semibold text-zinc-900 dark:text-white block truncate">
                                {f.student ? `${f.student.firstName} ${f.student.lastName}` : '—'}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                              ${parseFloat(f.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </span>
                          </TableCell>
                          <TableCell align="right" style={{ width: '130px', padding: '12px 16px' }}>
                            <Badge variant={f.status === 'COMPLETED' ? 'success' : 'warning'} size="sm" hasDot>
                              {f.status}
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
        </>
      )}

      {/* Announcements */}
      {dashboard?.announcements && dashboard.announcements.length > 0 && (
        <Card>
          <CardHeader title="Campus Notices" actions={<Badge variant="neutral">Bulletins</Badge>} />
          <CardContent>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
              {dashboard.announcements.map((a) => (
                <div
                  key={a.id}
                  className="rounded border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5"
                  style={{
                    width: '100%',
                    minWidth: 0,
                    padding: '12px 14px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                    <span className="text-xs font-bold text-zinc-900 dark:text-white truncate">{a.title}</span>
                    <Badge variant={a.priority === 'HIGH' ? 'warning' : 'neutral'} size="sm">
                      {a.priority}
                    </Badge>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">{a.message}</p>
                  <span className="text-[10px] font-mono text-zinc-400">{a.date}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
