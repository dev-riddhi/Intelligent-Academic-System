import { useStaffAccess } from '../../provider/StaffAccess';
import { useState, useEffect } from 'react';
import { useAuth } from '@/pages/auth';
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
  MetricGrid,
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
import { employeeApi, type EmployeeOverviewData } from '@/api';

export default function EmployeeDashboard() {
  const { user } = useAuth();
  const { permissions, roles } = useStaffAccess();
  const canViewAcademics = permissions.includes('academics:read');
  const canViewIT = permissions.includes('it:read');
  const canViewFinance = permissions.includes('finance:read');

  const [dashboard, setDashboard] = useState<EmployeeOverviewData | null>(null);
  const [sections, setSections] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [fees, setFees] = useState<any[]>([]);
  const [, setIsLoading] = useState(true);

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

    if (canViewAcademics) {
      employeeApi.getTeacherSections().then((r) => setSections(r?.data || [])).catch(() => {});
    }
    if (canViewIT) {
      employeeApi.getITTickets().then((r) => setTickets(r?.data || [])).catch(() => {});
    }
    if (canViewFinance) {
      employeeApi.getAccountsFees().then((r) => setFees(r?.data || [])).catch(() => {});
    }
  }, [user?.id, permissions]);

  const stats = dashboard?.quickStats;

  return (
    <>
      <PageHeader
        title="Dashboard"
        badge={roles.length ? `${roles.length} roles` : 'EMPLOYEE'}
        badgeVariant="scholar"
      />

      {canViewAcademics && (
        <>
          <MetricGrid>
            <MetricCard label="Teaching Sections" value={sections.length} icon={BookOpen} trend="Assigned" trendDirection="up" accentTheme="scholar" benchmark="Active" />
            <MetricCard label="Upcoming Sessions" value={stats?.upcomingSessions || 0} icon={CalendarCheck} trend="Schedule" trendDirection="up" accentTheme="emerald" benchmark="This Week" />
            <MetricCard label="Active Tasks" value={stats?.activeTasks || 0} icon={Award} trend="Action Items" trendDirection="neutral" accentTheme="scholar" benchmark="Pending" />
            <MetricCard label="Approvals" value={stats?.pendingApprovals || 0} icon={Users} trend="Advising" trendDirection="neutral" accentTheme="scholar" benchmark="In Queue" />
          </MetricGrid>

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
                      <TableHead style={{ width: '230px' }}>Course</TableHead>
                      <TableHead style={{ width: '160px' }}>Section</TableHead>
                      <TableHead style={{ width: '110px' }}>Credits</TableHead>
                      <TableHead align="right" style={{ width: '150px' }}>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sections.length === 0 ? (
                      <TableEmptyState
                        colSpan={4}
                        title="No assigned sections"
                        description="No teaching sections assigned."
                      />
                    ) : (
                      sections.map((s) => (
                        <TableRow key={s.id}>
                          <TableCell style={{ width: '230px' }}>
                            <span className="font-bold text-xs text-zinc-900 dark:text-white block font-mono">
                              {s.subject?.code || '—'}
                            </span>
                            <span className="text-xs text-zinc-600 dark:text-zinc-400 truncate">
                              {s.subject?.name || '—'}
                            </span>
                          </TableCell>
                          <TableCell style={{ width: '160px' }}>
                            <span className="text-xs text-zinc-800 dark:text-zinc-200">
                              {s.batch?.name || s.id.slice(0, 6)}
                            </span>
                          </TableCell>
                          <TableCell style={{ width: '110px' }}>
                            <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400">
                              {s.subject?.credits != null ? `${s.subject.credits} Credits` : '—'}
                            </span>
                          </TableCell>
                          <TableCell align="right" style={{ width: '150px' }}>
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

      {canViewIT && (
        <>
          <MetricGrid>
            <MetricCard label="Open Tickets" value={tickets.length} icon={Headphones} trend="Service Desk" trendDirection="neutral" accentTheme="scholar" benchmark="In Queue" />
            <MetricCard label="Active Tasks" value={stats?.activeTasks || 0} icon={Server} trend="Infrastructure" trendDirection="up" accentTheme="emerald" benchmark="Assigned" />
            <MetricCard label="Critical Incidents" value={tickets.filter((t) => t.priority === 'CRITICAL').length} icon={Server} trend="High Priority" trendDirection="neutral" accentTheme="gold" benchmark="Critical" />
            <MetricCard label="Approvals" value={stats?.pendingApprovals || 0} icon={Users} trend="Provisioning" trendDirection="neutral" accentTheme="scholar" benchmark="Pending" />
          </MetricGrid>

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
                      <TableHead style={{ width: '140px' }}>Ticket</TableHead>
                      <TableHead style={{ width: '240px' }}>Title</TableHead>
                      <TableHead style={{ width: '120px' }}>Priority</TableHead>
                      <TableHead align="right" style={{ width: '150px' }}>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {tickets.length === 0 ? (
                      <TableEmptyState
                        colSpan={4}
                        title="No active tickets"
                        description="No IT support incidents reported."
                      />
                    ) : (
                      tickets.slice(0, 5).map((t) => (
                        <TableRow key={t.id}>
                          <TableCell style={{ width: '140px' }}>
                            <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white">{t.id}</span>
                          </TableCell>
                          <TableCell style={{ width: '240px' }}>
                            <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate block">{t.title}</span>
                          </TableCell>
                          <TableCell style={{ width: '120px' }}>
                            <Badge variant={t.priority === 'CRITICAL' ? 'failure' : 'warning'} size="sm">
                              {t.priority}
                            </Badge>
                          </TableCell>
                          <TableCell align="right" style={{ width: '150px' }}>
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

      {canViewFinance && (
        <>
          <MetricGrid>
            <MetricCard label="Recent Receipts" value={fees.length} icon={Receipt} trend="Recorded" trendDirection="up" accentTheme="emerald" benchmark="Invoices" />
            <MetricCard label="Active Tasks" value={stats?.activeTasks || 0} icon={Banknote} trend="Ledgers" trendDirection="neutral" accentTheme="scholar" benchmark="Queue" />
            <MetricCard label="Pending Settlements" value={fees.filter((f) => f.status !== 'COMPLETED').length} icon={Receipt} trend="In Review" trendDirection="neutral" accentTheme="gold" benchmark="Pending" />
            <MetricCard label="Approvals" value={stats?.pendingApprovals || 0} icon={FileSpreadsheet} trend="Disbursements" trendDirection="neutral" accentTheme="scholar" benchmark="In Queue" />
          </MetricGrid>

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
                      <TableHead style={{ width: '180px' }}>Transaction</TableHead>
                      <TableHead style={{ width: '210px' }}>Student</TableHead>
                      <TableHead style={{ width: '130px' }}>Amount</TableHead>
                      <TableHead align="right" style={{ width: '130px' }}>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {fees.length === 0 ? (
                      <TableEmptyState
                        colSpan={4}
                        title="No transactions"
                        description="No accounts receivables recorded."
                      />
                    ) : (
                      fees.slice(0, 5).map((f) => (
                        <TableRow key={f.id}>
                          <TableCell style={{ width: '180px' }}>
                            <span className="font-mono text-xs font-bold text-zinc-900 dark:text-white block">{f.transactionId}</span>
                          </TableCell>
                          <TableCell style={{ width: '210px' }}>
                            <span className="text-xs font-semibold text-zinc-900 dark:text-white">
                              {f.student ? `${f.student.firstName} ${f.student.lastName}` : '—'}
                            </span>
                          </TableCell>
                          <TableCell style={{ width: '130px' }}>
                            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-mono font-bold">
                              ${parseFloat(f.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                            </span>
                          </TableCell>
                          <TableCell align="right" style={{ width: '130px' }}>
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
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {dashboard.announcements.map((a) => (
                <CardContent
                  key={a.id}
                  className="rounded border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5"
                  style={{ padding: '8px 14px', gap: '4px' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="text-xs font-bold text-zinc-900 dark:text-white truncate" style={{ minWidth: 0 }}>{a.title}</span>
                    <Badge variant={a.priority === 'HIGH' ? 'warning' : 'neutral'} size="sm">
                      {a.priority}
                    </Badge>
                  </div>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">{a.message}</p>
                  <span className="text-[10px] font-mono text-zinc-400">{a.date}</span>
                </CardContent>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}
