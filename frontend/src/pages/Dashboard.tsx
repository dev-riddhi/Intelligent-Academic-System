import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Users,
  BookOpen,
  CalendarCheck,
  Download,
  Search,
  CheckCircle2,
  Calendar,
  ChevronRight,
  TrendingUp,
  FileCheck2,
  ArrowUpRight,
  Sparkles,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import MetricCard from '@/components/common/MetricCard';
import StatusIndicator from '@/components/common/StatusIndicator';

export default function Dashboard() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/students?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleChipClick = (query: string, path: string) => {
    navigate(`${path}?q=${encodeURIComponent(query)}`);
  };

  const handleExportSummary = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [
        'Metric,Value,Status,Benchmark',
        'Enrolled Students,2840,Active,97.3% Good Standing',
        'Academic Faculty,142,Active,18:1 Student-Faculty Ratio',
        'Course Offerings,186,Active,92.7% Overall Capacity',
        'Daily Attendance,96.8%,Active,Target: >= 85%',
        'Campus Credit Hours,42850,Active,Term Average 15.1 Credits',
        'Dean\'s List Candidates,684,Active,GPA >= 3.75',
      ].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'institutional_executive_summary_fall_2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div
      style={{
        width: '100%',
        minWidth: 0,
        maxWidth: '1800px',
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '32px',
        boxSizing: 'border-box',
      }}
    >
      {/* 1. Hero / Page Header Widget */}
      <PageHeader
        title="Executive Academic Overview"
        subtitle="Campus-wide student progression, faculty allocation, course section capacities, and operational metrics for Fall Term 2026."
        badge="Fall Term 2026 • Campus Operating Normally"
        badgeVariant="emerald"
        actions={
          <button
            onClick={handleExportSummary}
            className="rounded-xl border border-white/12 bg-white/5 text-xs font-semibold text-slate-200 hover:bg-white/10 hover:text-white hover:border-white/20 transition-all cursor-pointer shadow-sm"
            style={{
              height: '38px',
              minHeight: '38px',
              padding: '0 18px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxSizing: 'border-box',
              lineHeight: 1,
              whiteSpace: 'nowrap',
            }}
          >
            <Download style={{ width: '14px', height: '14px', flexShrink: 0 }} className="text-slate-400" />
            <span>Export Brief</span>
          </button>
        }
      />

      {/* 2. Top KPI Metrics Grid Widget */}
      <div
        style={{
          width: '100%',
          minWidth: 0,
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '20px',
          boxSizing: 'border-box',
        }}
      >
        <MetricCard
          label="Total Enrolled Students"
          value="2,840"
          icon={GraduationCap}
          trend="+3.4% this academic year"
          trendDirection="up"
          iconTheme="indigo"
          subtext="97.3% in Good Standing"
        />
        <MetricCard
          label="Full-Time & Adjunct Faculty"
          value="142 Staff"
          icon={Users}
          trend="18:1 Student-Faculty Ratio"
          trendDirection="up"
          iconTheme="emerald"
          subtext="94 Tenured • 48 Adjunct"
        />
        <MetricCard
          label="Active Course Offerings"
          value="186 Courses"
          icon={BookOpen}
          trend="92.7% Overall Capacity"
          trendDirection="up"
          iconTheme="cyan"
          subtext="Across 14 Departments"
        />
        <MetricCard
          label="Campus Daily Attendance"
          value="96.8% Rate"
          icon={CalendarCheck}
          trend="+1.4% vs last week"
          trendDirection="up"
          iconTheme="violet"
          subtext="Excused Grace Active"
        />
      </div>

      {/* 3. Main 2-Column Section */}
      <div
        style={{
          width: '100%',
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 360px',
          gap: '28px',
          minWidth: 0,
          boxSizing: 'border-box',
        }}
      >
        {/* Left Column: Search & Term Progress & Recent Activity */}
        <section
          style={{
            width: '100%',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '28px',
            boxSizing: 'border-box',
          }}
        >
          {/* Quick Campus Directory Search Widget */}
          <div
            className="rounded-2xl border border-slate-700/60 bg-[#0E1526]/90 backdrop-blur-md relative overflow-hidden"
            style={{
              width: '100%',
              minWidth: 0,
              padding: '28px',
              boxSizing: 'border-box',
              position: 'relative',
            }}
          >
            <div
              className="bg-gradient-to-l from-indigo-500/10 via-violet-500/5 to-transparent pointer-events-none"
              style={{
                position: 'absolute',
                right: 0,
                top: 0,
                width: '384px',
                height: '100%',
                pointerEvents: 'none',
              }}
            />

            <div
              style={{
                position: 'relative',
                zIndex: 10,
                width: '100%',
                minWidth: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '18px',
                boxSizing: 'border-box',
              }}
            >
              {/* Header inside search card */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  width: '100%',
                  gap: '16px',
                  minWidth: 0,
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div
                    className="text-indigo-400 font-bold tracking-wider"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '12px',
                      textTransform: 'uppercase',
                    }}
                  >
                    <Search style={{ width: '14px', height: '14px' }} />
                    <span>INSTITUTIONAL DIRECTORY DISCOVERY</span>
                  </div>
                  <h2 className="text-white font-extrabold text-lg truncate">
                    Search Students, Faculty Roster, or Courses
                  </h2>
                </div>
                <div
                  className="rounded-full border border-white/10 bg-white/5 text-slate-300 font-medium hidden sm:flex items-center shrink-0"
                  style={{
                    height: '28px',
                    padding: '0 12px',
                    fontSize: '11px',
                    gap: '6px',
                    boxSizing: 'border-box',
                  }}
                >
                  <span>Fall Term 2026 Registry</span>
                </div>
              </div>

              {/* Search Bar Form */}
              <form onSubmit={handleQuickSearch} style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
                <div
                  style={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    width: '100%',
                    minWidth: 0,
                    boxSizing: 'border-box',
                  }}
                >
                  <Search
                    className="text-slate-400 pointer-events-none"
                    style={{
                      position: 'absolute',
                      left: '16px',
                      width: '18px',
                      height: '18px',
                    }}
                  />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Enter student name, faculty member, course code (e.g., CS101), or document title..."
                    className="text-slate-100 placeholder-slate-400 font-medium rounded-xl border border-slate-700/80 bg-[#121A2C] focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
                    style={{
                      width: '100%',
                      height: '46px',
                      paddingLeft: '48px',
                      paddingRight: '150px',
                      fontSize: '13px',
                      boxSizing: 'border-box',
                    }}
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-semibold hover:from-indigo-500 hover:to-violet-500 transition-all cursor-pointer shadow-md shadow-indigo-500/20"
                    style={{
                      position: 'absolute',
                      right: '6px',
                      height: '36px',
                      padding: '0 16px',
                      fontSize: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxSizing: 'border-box',
                    }}
                  >
                    <span>Search</span>
                    <ArrowUpRight style={{ width: '14px', height: '14px' }} />
                  </button>
                </div>
              </form>

              {/* Prompt Suggestion Chips */}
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
                <span className="text-slate-400 font-semibold text-xs shrink-0">Quick Filters:</span>
                {[
                  { label: 'Computer Science Cohort', query: 'Computer Science', path: '/students' },
                  { label: 'Full Course Offerings', query: 'Full', path: '/courses' },
                  { label: 'Department Chairs', query: 'Department Chair', path: '/faculty' },
                  { label: 'Official Transcripts', query: 'Transcripts', path: '/documents' },
                ].map((chip) => (
                  <button
                    key={chip.label}
                    onClick={() => handleChipClick(chip.query, chip.path)}
                    className="rounded-lg border border-slate-700/80 bg-[#121A2C]/80 text-slate-300 font-medium hover:text-white hover:bg-slate-700/80 hover:border-slate-600 transition-all cursor-pointer"
                    style={{
                      height: '28px',
                      padding: '0 12px',
                      fontSize: '11px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      boxSizing: 'border-box',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <Sparkles style={{ width: '10px', height: '10px' }} className="text-indigo-400" />
                    <span>{chip.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Academic Term Progression Station */}
          <div
            className="rounded-2xl border border-slate-700/60 bg-[#0E1526]/90 backdrop-blur-md"
            style={{
              width: '100%',
              minWidth: 0,
              padding: '28px',
              display: 'flex',
              flexDirection: 'column',
              gap: '24px',
              boxSizing: 'border-box',
            }}
          >
            {/* Header */}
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400"
                  style={{
                    width: '36px',
                    height: '36px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Fall Term 2026 Progression</h2>
                  <p className="text-xs text-slate-400">Week 8 of 16 • Midterm Evaluation Window Active</p>
                </div>
              </div>

              <span
                className="rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 font-bold"
                style={{
                  fontSize: '11px',
                  padding: '4px 12px',
                  lineHeight: 1,
                }}
              >
                50% Term Complete
              </span>
            </div>

            {/* 6-Stage Progression Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
                gap: '10px',
                width: '100%',
                minWidth: 0,
                boxSizing: 'border-box',
              }}
            >
              {[
                { name: 'ORIENTATION', date: 'Aug 24', status: 'Completed' },
                { name: 'ADD / DROP', date: 'Sep 05', status: 'Completed' },
                { name: 'MIDTERMS', date: 'Oct 12-16', status: 'Active' },
                { name: 'WITHDRAWAL', date: 'Oct 28', status: 'Upcoming' },
                { name: 'FINALS WEEK', date: 'Dec 14-18', status: 'Upcoming' },
                { name: 'CONFERRAL', date: 'Dec 22', status: 'Upcoming' },
              ].map((stage) => {
                const isActive = stage.status === 'Active';
                const isCompleted = stage.status === 'Completed';

                return (
                  <div
                    key={stage.name}
                    className={`rounded-xl border transition-all ${
                      isActive
                        ? 'border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/15'
                        : isCompleted
                        ? 'border-slate-800 bg-[#121A2C]/80'
                        : 'border-slate-800/60 bg-[#0B0F19]/50 opacity-60'
                    }`}
                    style={{
                      height: '70px',
                      padding: '10px 8px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      boxSizing: 'border-box',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        {stage.name}
                      </span>
                      {isActive && (
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                        </span>
                      )}
                    </div>
                    <div>
                      <span className={`text-xs font-bold block ${isActive ? 'text-emerald-300' : 'text-white'}`}>
                        {stage.date}
                      </span>
                      <span className="text-[10px] text-slate-400 capitalize">{stage.status}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Key Campus Instrumentation Panel */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '12px',
                paddingTop: '16px',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                boxSizing: 'border-box',
              }}
            >
              <div className="rounded-xl border border-slate-800 bg-[#121A2C] p-3 text-center">
                <p className="text-[10px] uppercase font-bold text-slate-400">Total Credits</p>
                <p className="text-base font-extrabold text-cyan-400 mt-0.5">42,850 Units</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#121A2C] p-3 text-center">
                <p className="text-[10px] uppercase font-bold text-slate-400">Dean's List Cohort</p>
                <p className="text-base font-extrabold text-emerald-400 mt-0.5">684 Students</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#121A2C] p-3 text-center">
                <p className="text-[10px] uppercase font-bold text-slate-400">Classroom Occupancy</p>
                <p className="text-base font-extrabold text-indigo-400 mt-0.5">94% Active</p>
              </div>
              <div className="rounded-xl border border-slate-800 bg-[#121A2C] p-3 text-center">
                <p className="text-[10px] uppercase font-bold text-slate-400">Campus Avg GPA</p>
                <p className="text-base font-extrabold text-amber-400 mt-0.5">3.58 / 4.0</p>
              </div>
            </div>
          </div>

          {/* Recent Institutional Activity Widget */}
          <div
            className="rounded-2xl border border-slate-700/60 bg-[#0E1526]/90 backdrop-blur-md"
            style={{
              width: '100%',
              minWidth: 0,
              padding: '28px',
              display: 'flex',
              flexDirection: 'column',
              gap: '20px',
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  className="rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400"
                  style={{
                    width: '36px',
                    height: '36px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Recent Institutional Events</h2>
                  <p className="text-xs text-slate-400">Live operational ledger across student registration and faculty reporting</p>
                </div>
              </div>

              <button
                onClick={() => navigate('/students')}
                className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer transition-colors flex items-center gap-1"
              >
                <span>View Full Registry</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {[
                {
                  icon: GraduationCap,
                  title: 'New Student Matriculated: Diana Prince (STU004)',
                  meta: 'Electrical Engineering • Full-time Cohort • Assigned Advisor: Prof. James Smith',
                  time: '12m ago',
                  status: 'Active',
                  theme: 'indigo',
                },
                {
                  icon: BookOpen,
                  title: 'Course Enrollment Capacity Reached: CS405 Machine Learning',
                  meta: 'Computer Science • Section closed at 48/50 capacity • 2 waitlist seats pending',
                  time: '45m ago',
                  status: 'Full',
                  theme: 'cyan',
                },
                {
                  icon: CalendarCheck,
                  title: 'Attendance Register Certified: CS101 Lecture Hall 102',
                  meta: 'Dr. Sarah Chen recorded 142/150 students present • Session Rate 98.2%',
                  time: '2h ago',
                  status: 'Verified',
                  theme: 'emerald',
                },
                {
                  icon: FileCheck2,
                  title: 'Official Academic Transcript Sealed: Alice Johnson (STU001)',
                  meta: 'FERPA digital seal and MD5 cryptographic signature issued by Registrar Office',
                  time: '3h ago',
                  status: 'Certified',
                  theme: 'violet',
                },
              ].map((ev, idx) => {
                const Icon = ev.icon;
                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800/90 bg-[#121A2C]/80 hover:border-slate-700 transition-colors"
                    style={{
                      padding: '14px 18px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '16px',
                      boxSizing: 'border-box',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0, flex: 1 }}>
                      <div
                        className="rounded-xl bg-slate-800 border border-slate-700 text-indigo-400 shrink-0"
                        style={{
                          width: '38px',
                          height: '38px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Icon style={{ width: '16px', height: '16px' }} />
                      </div>

                      <div style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <h4 className="text-xs font-bold text-white truncate">{ev.title}</h4>
                        <p className="text-[11px] text-slate-400 truncate">{ev.meta}</p>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                      <span className="text-[11px] text-slate-400">{ev.time}</span>
                      <StatusIndicator status="active" label={ev.status} size="sm" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Right Column: Quick Actions + Department Breakdown + Governance */}
        <aside
          style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            boxSizing: 'border-box',
          }}
        >
          {/* Quick Administrative Actions Card */}
          <div
            className="rounded-2xl border border-slate-700/60 bg-[#0E1526]/90 p-6 backdrop-blur-md shadow-md"
            style={{ display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Administrative Quick Launch
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              {[
                { label: 'Enroll Student', icon: GraduationCap, path: '/students', theme: 'text-indigo-400' },
                { label: 'Add Faculty', icon: Users, path: '/faculty', theme: 'text-emerald-400' },
                { label: 'Create Course', icon: BookOpen, path: '/courses', theme: 'text-cyan-400' },
                { label: 'Mark Attendance', icon: CalendarCheck, path: '/attendance', theme: 'text-violet-400' },
              ].map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.label}
                    onClick={() => navigate(act.path)}
                    className="rounded-xl border border-slate-800 bg-[#121A2C] hover:bg-slate-800 hover:border-slate-700 transition-all cursor-pointer p-3 text-left group"
                    style={{
                      height: '76px',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      boxSizing: 'border-box',
                    }}
                  >
                    <Icon className={`w-4 h-4 ${act.theme}`} />
                    <span className="text-xs font-semibold text-white group-hover:text-indigo-300 transition-colors">
                      {act.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Department Breakdown Card */}
          <div
            className="rounded-2xl border border-slate-700/60 bg-[#0E1526]/90 p-6 backdrop-blur-md shadow-md"
            style={{ display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Department Cohorts
              </h3>
              <span className="text-[11px] text-slate-400 font-semibold">2,840 Total</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { name: 'Computer Science', count: 620, percent: 22, color: 'bg-blue-500' },
                { name: 'Business & Economics', count: 520, percent: 18, color: 'bg-emerald-500' },
                { name: 'Mathematics', count: 480, percent: 17, color: 'bg-violet-500' },
                { name: 'Electrical Engineering', count: 410, percent: 14, color: 'bg-rose-500' },
                { name: 'Physics & Physical Sciences', count: 350, percent: 12, color: 'bg-amber-500' },
              ].map((dept) => (
                <div key={dept.name} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span className="text-xs font-semibold text-slate-200 truncate">{dept.name}</span>
                    <span className="text-xs font-bold text-white font-mono">{dept.count}</span>
                  </div>
                  <div
                    className="rounded-full bg-slate-800 overflow-hidden"
                    style={{ width: '100%', height: '5px' }}
                  >
                    <div className={`h-full rounded-full ${dept.color}`} style={{ width: `${dept.percent}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Institutional Compliance Card */}
          <div
            className="rounded-2xl border border-slate-700/60 bg-[#0E1526]/90 p-6 backdrop-blur-md shadow-md"
            style={{ display: 'flex', flexDirection: 'column', gap: '14px', boxSizing: 'border-box' }}
          >
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Compliance & Accreditation
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">FERPA Records Law</span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Compliant
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">Registrar Digital Seal</span>
                <span className="text-indigo-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Certified
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">ABET Engineering Audit</span>
                <span className="text-cyan-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Accredited
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-300">HLC Institutional License</span>
                <span className="text-emerald-400 font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Active 2026-30
                </span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
