import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  BookOpen,
  CalendarCheck,
  ChevronRight,
  Download,
  Layers,
  Calendar,
  Clock,
  DoorOpen,
} from 'lucide-react';
import {
  MetricCard,
  MetricGrid,
  Button,
  Badge,
  PageHeader,
  Card,
  CardHeader,
  CardContent,
  LoadingState,
  EmptyState,
} from '@/components/common';
import {
  adminApi,
  type AdminStatsData,
  type AdminMetricsData,
  type AdminDepartmentItem,
} from './api';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AdminStatsData | null>(null);
  const [metrics, setMetrics] = useState<AdminMetricsData | null>(null);
  const [departments, setDepartments] = useState<AdminDepartmentItem[]>([]);

  useEffect(() => {
    let isMounted = true;
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        const [statsRes, metricsRes, deptsRes] = await Promise.allSettled([
          adminApi.getStats(),
          adminApi.getMetrics(),
          adminApi.getDepartments(),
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
        badge={stats?.activeTerm || undefined}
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

      <MetricGrid>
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
      </MetricGrid>

      <div
        className="grid grid-cols-1 lg:grid-cols-2"
        style={{
          width: '100%',
          minWidth: 0,
          gap: '24px',
          boxSizing: 'border-box',
        }}
      >
        <Card as="section">
          <CardHeader title="Modules" badge={<Badge variant="neutral">Quick Access</Badge>} />
          <CardContent>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
                gap: '10px',
                width: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              {[
                { label: 'Users', icon: Users, path: '/admin/users' },
                { label: 'Students', icon: GraduationCap, path: '/admin/students' },
                { label: 'Programs', icon: Layers, path: '/admin/programs' },
                { label: 'Batches', icon: Layers, path: '/admin/batches' },
                { label: 'Classes', icon: GraduationCap, path: '/admin/classes' },
                { label: 'Courses', icon: BookOpen, path: '/admin/courses' },
                { label: 'Timetable', icon: Clock, path: '/admin/timetable' },
                { label: 'Attendance', icon: CalendarCheck, path: '/admin/attendance' },
                { label: 'Buildings & Rooms', icon: DoorOpen, path: '/admin/rooms' },
                { label: 'Years', icon: Calendar, path: '/admin/years' },
              ].map(({ label, icon: ModuleIcon, path }) => (
                <Button
                  key={label}
                  variant="outline"
                  onClick={() => navigate(path)}
                  leftIcon={<ModuleIcon size={16} />}
                  style={{ height: '56px', padding: '8px 12px', flexDirection: 'column', alignItems: 'flex-start', minWidth: 0 }}
                >
                  {label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card as="section">
          <CardHeader title="Departments" actions={<Badge variant="neutral">{departments.length} Total</Badge>} />
          <CardContent>
            {loading ? (
              <LoadingState message="Loading departments..." />
            ) : departments.length === 0 ? (
              <EmptyState title="No departments recorded" />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', minWidth: 0 }}>
                {departments.slice(0, 6).map((dept) => (
                  <Button
                    key={dept.id}
                    variant="outline"
                    fullWidth
                    onClick={() => navigate('/admin/departments')}
                    rightIcon={<ChevronRight size={14} />}
                    className="text-left"
                    style={{ height: 'auto', padding: '8px 14px', justifyContent: 'space-between', minWidth: 0 }}
                  >
                    <span className="block truncate">{dept.name}</span>
                    <span className="block truncate text-[10px] font-mono text-zinc-500">{dept.code}</span>
                  </Button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
