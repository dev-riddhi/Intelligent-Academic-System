import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  GraduationCap,
  BookOpen,
  CalendarCheck,
  ChevronRight,
  Download,
  Search,
  ArrowUpRight,
  Loader2,
  Layers,
  Calendar,
} from 'lucide-react';
import { MetricCard, Button, Badge } from '@/components/common';
import { adminApi, type AdminStatsData, type AdminMetricsData, type AdminDepartmentItem } from '../api';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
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

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/admin/users?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleChipClick = (query: string, path: string) => {
    navigate(query ? `${path}?q=${encodeURIComponent(query)}` : path);
  };

  return (
    <>
      <section
        className="border-b border-zinc-200 dark:border-zinc-800"
        style={{
          width: '100%',
          minWidth: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
          paddingBottom: '16px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '16px',
            flexWrap: 'wrap',
            minWidth: 0,
            boxSizing: 'border-box',
          }}
        >
          <h1
            className="text-slate-900 dark:text-white font-bold tracking-tight"
            style={{ fontSize: '24px', lineHeight: 1.2, margin: 0 }}
          >
            Dashboard
          </h1>
          {stats?.activeTerm && (
            <Badge variant="success" size="sm" hasDot>
              {stats.activeTerm}
            </Badge>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            flexWrap: 'wrap',
            flexShrink: 0,
            boxSizing: 'border-box',
          }}
        >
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
        </div>
      </section>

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

      <div
        className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_320px]"
        style={{
          width: '100%',
          minWidth: 0,
          gap: '24px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: '100%',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            boxSizing: 'border-box',
          }}
        >
          <section
            className="academic-surface rounded-lg"
            style={{
              width: '100%',
              minWidth: 0,
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <h2 className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                Registry Search
              </h2>
              <Badge variant="neutral" size="sm">
                Users
              </Badge>
            </div>

            <form
              onSubmit={handleQuickSearch}
              style={{
                width: '100%',
                minWidth: 0,
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap',
                boxSizing: 'border-box',
              }}
            >
              <div
                className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 focus-within:border-black dark:focus-within:border-white focus-within:bg-white dark:focus-within:bg-zinc-900 transition-colors"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flex: 1,
                  minWidth: '200px',
                  height: '36px',
                  padding: '8px 14px',
                  boxSizing: 'border-box',
                }}
              >
                <Search
                  className="text-zinc-400 pointer-events-none"
                  style={{ width: '14px', height: '14px', flexShrink: 0 }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search scholars, faculty, codes..."
                  className="text-zinc-900 dark:text-white placeholder-zinc-400 bg-transparent outline-none text-xs"
                  style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
                />
              </div>
              <Button
                type="submit"
                variant="primary"
                size="md"
                rightIcon={<ArrowUpRight style={{ width: '12px', height: '12px', flexShrink: 0 }} />}
              >
                Search
              </Button>
            </form>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexWrap: 'wrap',
                width: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              {[
                { label: 'Students', query: 'student', path: '/admin/users' },
                { label: 'Faculty', query: 'faculty', path: '/admin/users' },
                { label: 'Departments', query: '', path: '/admin/departments' },
                { label: 'Programs', query: '', path: '/admin/programs' },
                { label: 'Courses', query: '', path: '/admin/courses' },
                { label: 'Years', query: '', path: '/admin/years' },
              ].map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() => handleChipClick(chip.query, chip.path)}
                  className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:text-black dark:hover:text-white transition-colors cursor-pointer"
                  style={{
                    height: '24px',
                    padding: '2px 8px',
                    fontSize: '11px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    boxSizing: 'border-box',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </section>

          <section
            className="academic-surface rounded-lg"
            style={{
              width: '100%',
              minWidth: 0,
              padding: '24px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <h2 className="text-xs font-semibold text-zinc-950 dark:text-white truncate">
                Institutional Metrics
              </h2>
              <Badge variant="neutral" size="sm">
                Performance
              </Badge>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
                gap: '16px',
                width: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              <div
                className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-center"
                style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0, boxSizing: 'border-box' }}
              >
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">Graduation Rate</span>
                <span className="text-sm font-bold text-zinc-950 dark:text-white font-mono truncate">
                  {metrics?.graduationRate4Yr || '—'}
                </span>
              </div>
              <div
                className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-center"
                style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0, boxSizing: 'border-box' }}
              >
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">Campus Capacity</span>
                <span className="text-sm font-bold text-black dark:text-white font-mono truncate">
                  {metrics?.campusCapacity || '—'}
                </span>
              </div>
              <div
                className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-center"
                style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0, boxSizing: 'border-box' }}
              >
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">Research YTD</span>
                <span className="text-sm font-bold text-zinc-950 dark:text-white font-mono truncate">
                  {metrics?.researchFundingYTD || '—'}
                </span>
              </div>
              <div
                className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 text-center"
                style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '6px', minWidth: 0, boxSizing: 'border-box' }}
              >
                <span className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">Faculty Ratio</span>
                <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400 font-mono truncate">
                  {metrics?.studentFacultyRatio || '—'}
                </span>
              </div>
            </div>
          </section>
        </div>

        <div
          style={{
            width: '100%',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            boxSizing: 'border-box',
          }}
        >
          <section
            className="academic-surface rounded-lg"
            style={{
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              boxSizing: 'border-box',
            }}
          >
            <h2 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
              Modules
            </h2>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '8px',
                width: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              {[
                { label: 'Users', icon: Users, path: '/admin/users' },
                { label: 'Programs', icon: Layers, path: '/admin/programs' },
                { label: 'Courses', icon: BookOpen, path: '/admin/courses' },
                { label: 'Years', icon: Calendar, path: '/admin/years' },
              ].map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.label}
                    type="button"
                    onClick={() => navigate(act.path)}
                    className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-900 dark:hover:bg-zinc-800/80 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors cursor-pointer text-left group"
                    style={{
                      height: '56px',
                      padding: '8px 12px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      minWidth: 0,
                      boxSizing: 'border-box',
                    }}
                  >
                    <Icon style={{ width: '16px', height: '16px', flexShrink: 0 }} className="text-black dark:text-white" />
                    <span className="text-[11px] font-medium text-zinc-700 dark:text-zinc-200 group-hover:text-black dark:group-hover:text-white transition-colors truncate">
                      {act.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section
            className="academic-surface rounded-lg"
            style={{
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
              <h2 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                Departments
              </h2>
              <span className="text-[11px] text-zinc-500 dark:text-zinc-400 font-mono">
                {departments.length} Total
              </span>
            </div>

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
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', width: '100%', minWidth: 0 }}>
                {departments.slice(0, 5).map((dept) => (
                  <button
                    key={dept.id}
                    type="button"
                    onClick={() => navigate('/admin/departments')}
                    className="rounded border border-zinc-200 dark:border-zinc-800/80 bg-zinc-50 dark:bg-zinc-900/60 text-xs text-left cursor-pointer hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                      minWidth: 0,
                      boxSizing: 'border-box',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', minWidth: 0, flex: 1 }}>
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
          </section>
        </div>
      </div>
    </>
  );
}
