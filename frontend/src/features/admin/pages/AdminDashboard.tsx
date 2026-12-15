import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  BookOpen,
  CalendarCheck,
  ChevronRight,
  Download,
  Loader2,
  Layers,
  Calendar,
} from 'lucide-react';
import {
  PageHeader,
  MetricCard,
  Button,
  Badge,
  Card,
  CardHeader,
  CardContent,
} from '@/components/common';
import { adminApi, type AdminStatsData, type AdminMetricsData, type AdminDepartmentItem } from '../api';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AdminStatsData | null>(null);
  const [metrics, setMetrics] = useState<AdminMetricsData | null>(null);
  const [departments, setDepartments] = useState<AdminDepartmentItem[]>([]);
  const [moduleCounts, setModuleCounts] = useState<{
    users: number | null;
    programs: number | null;
    years: number | null;
    currentYearName: string | null;
  }>({
    users: null,
    programs: null,
    years: null,
    currentYearName: null,
  });

  useEffect(() => {
    let isMounted = true;
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const [statsRes, metricsRes, deptsRes, usersRes, programsRes, yearsRes] = await Promise.allSettled([
          adminApi.getStats(),
          adminApi.getMetrics(),
          adminApi.getDepartments(),
          adminApi.getUsers(),
          adminApi.getPrograms(),
          adminApi.getYears(),
        ]);

        if (!isMounted) return;

        if (statsRes.status === 'fulfilled' && statsRes.value.data) {
          setStats(statsRes.value.data);
        }
        if (metricsRes.status === 'fulfilled' && metricsRes.value.data) {
          setMetrics(metricsRes.value.data);
        }
        if (deptsRes.status === 'fulfilled' && deptsRes.value.data) {
          setDepartments(deptsRes.value.data);
        }

        const totalUsers =
          usersRes.status === 'fulfilled'
            ? (typeof usersRes.value.pagination?.total === 'number'
                ? usersRes.value.pagination.total
                : Array.isArray(usersRes.value.data)
                  ? usersRes.value.data.length
                  : null)
            : null;
        const totalPrograms =
          programsRes.status === 'fulfilled' && Array.isArray(programsRes.value.data)
            ? programsRes.value.data.length
            : null;
        const yearsData =
          yearsRes.status === 'fulfilled' && Array.isArray(yearsRes.value.data)
            ? yearsRes.value.data
            : null;
        const currentYear = yearsData?.find((y) => y.isCurrent)?.name ?? null;

        setModuleCounts({
          users: totalUsers,
          programs: totalPrograms,
          years: yearsData ? yearsData.length : null,
          currentYearName: currentYear,
        });
      } catch (err) {
        console.error('Failed to load admin dashboard:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDashboard();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleExportSummary = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'Metric,Value\n' +
      `Total Students,${stats?.totalStudents || 0}\n` +
      `Total Faculty,${stats?.totalFaculty || 0}\n` +
      `Total Courses,${stats?.totalCourses || 0}\n` +
      `Total Departments,${stats?.totalDepartments || departments.length}\n` +
      `Daily Attendance Rate,${stats?.dailyAttendanceRate || 'N/A'}\n` +
      `Retention Rate,${metrics?.retentionRate || 'N/A'}\n` +
      `4-Yr Graduation Rate,${metrics?.graduationRate4Yr || 'N/A'}\n`;
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'Academia_IMS_Summary.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <PageHeader
        title="Dashboard"
        badge={stats?.activeTerm}
        badgeVariant="emerald"
        actions={
          <>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<Download style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
              onClick={handleExportSummary}
            >
              Export
            </Button>
            <Button
              variant="primary"
              size="sm"
              rightIcon={<ChevronRight style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
              onClick={() => navigate('/admin/users')}
            >
              Directory
            </Button>
          </>
        }
      />

      <section
        style={{
          width: '100%',
          minWidth: 0,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          boxSizing: 'border-box',
        }}
      >
        <MetricCard
          label="Scholars"
          value={loading ? '...' : (stats?.totalStudents !== undefined ? stats.totalStudents.toLocaleString() : '0')}
          icon={GraduationCap}
          trend={metrics?.retentionRate ? `${metrics.retentionRate} Retention` : 'Enrollment'}
          trendDirection="up"
          accentTheme="scholar"
          benchmark="Active Scholars"
        />
        <MetricCard
          label="Faculty"
          value={loading ? '...' : (stats?.totalFaculty !== undefined ? stats.totalFaculty.toLocaleString() : '0')}
          icon={Users}
          trend={metrics?.studentFacultyRatio || 'Ratio'}
          trendDirection="up"
          accentTheme="gold"
          benchmark="Active Faculty"
        />
        <MetricCard
          label="Courses"
          value={loading ? '...' : (stats?.totalCourses !== undefined ? stats.totalCourses.toLocaleString() : '0')}
          icon={BookOpen}
          trend={stats?.totalDepartments !== undefined ? `${stats.totalDepartments} Departments` : 'Active'}
          trendDirection="up"
          accentTheme="slate"
          benchmark="Curriculum"
        />
        <MetricCard
          label="Attendance"
          value={loading ? '...' : (stats?.dailyAttendanceRate || '—')}
          icon={CalendarCheck}
          trend={stats?.systemHealth || '—'}
          trendDirection="up"
          accentTheme="emerald"
          benchmark="Campus Rate"
        />
      </section>

      <Card>
        <CardHeader title="Modules" />
        <CardContent>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))',
              gap: '12px',
              width: '100%',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            {[
              {
                label: 'Users',
                value: loading ? '...' : (moduleCounts.users !== null ? moduleCounts.users.toLocaleString() : '—'),
                detail: null,
                icon: Users,
                path: '/admin/users',
              },
              {
                label: 'Programs',
                value: loading ? '...' : (moduleCounts.programs !== null ? moduleCounts.programs.toLocaleString() : '—'),
                detail: null,
                icon: Layers,
                path: '/admin/programs',
              },
              {
                label: 'Courses',
                value: loading ? '...' : (stats?.totalCourses !== undefined ? stats.totalCourses.toLocaleString() : '—'),
                detail: null,
                icon: BookOpen,
                path: '/admin/courses',
              },
              {
                label: 'Years',
                value: loading ? '...' : (moduleCounts.years !== null ? moduleCounts.years.toLocaleString() : '—'),
                detail: loading ? null : moduleCounts.currentYearName,
                icon: Calendar,
                path: '/admin/years',
              },
            ].map((act) => {
              const Icon = act.icon;
              return (
                <button
                  key={act.label}
                  type="button"
                  onClick={() => navigate(act.path)}
                  className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800/80 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors cursor-pointer text-left group"
                  style={{
                    height: '76px',
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '12px',
                    width: '100%',
                    minWidth: 0,
                    overflow: 'hidden',
                    boxSizing: 'border-box',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      minWidth: 0,
                      flex: 1,
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        minWidth: 0,
                      }}
                    >
                      <Icon style={{ width: '14px', height: '14px', flexShrink: 0 }} className="text-zinc-500 dark:text-zinc-400 group-hover:text-black dark:group-hover:text-white transition-colors" />
                      <span className="text-xs font-medium text-zinc-600 dark:text-zinc-300 group-hover:text-black dark:group-hover:text-white transition-colors truncate">
                        {act.label}
                      </span>
                    </div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'baseline',
                        gap: '8px',
                        minWidth: 0,
                      }}
                    >
                      <span className="text-lg font-semibold font-mono tabular-nums text-zinc-950 dark:text-white truncate">
                        {act.value}
                      </span>
                      {act.detail && (
                        <span className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
                          {act.detail}
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronRight style={{ width: '14px', height: '14px', flexShrink: 0 }} className="text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200 transition-colors" />
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader
          title="Departments"
          actions={
            <Badge variant="neutral" size="sm">
              {departments.length} Total
            </Badge>
          }
        />
        <CardContent>
          {loading ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '24px 0',
                gap: '8px',
                boxSizing: 'border-box',
              }}
              className="text-zinc-500 text-xs"
            >
              <Loader2 style={{ width: '16px', height: '16px', flexShrink: 0 }} className="animate-spin text-zinc-400" />
              <span>Loading departments...</span>
            </div>
          ) : departments.length === 0 ? (
            <span className="text-xs text-zinc-500 text-center" style={{ padding: '16px 0', display: 'block' }}>
              No departments recorded
            </span>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))',
                gap: '12px',
                width: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              {departments.map((dept) => (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => navigate('/admin/departments')}
                  className="rounded border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-900/60 text-xs text-left cursor-pointer hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    minWidth: 0,
                    boxSizing: 'border-box',
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0, flex: 1, overflow: 'hidden' }}>
                    <span className="text-xs font-medium text-zinc-900 dark:text-white truncate">
                      {dept.name}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500 truncate">
                      {dept.code}
                    </span>
                  </div>
                  <ChevronRight style={{ width: '14px', height: '14px', flexShrink: 0 }} className="text-zinc-400" />
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}
