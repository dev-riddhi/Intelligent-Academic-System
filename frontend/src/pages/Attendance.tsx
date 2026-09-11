import { useState, useMemo } from 'react';
import {
  CalendarCheck,
  Calendar,
  Clock,
  Check,
  X,
  AlertCircle,
  Download,
  Users,
  Search,
  CheckCircle2,
  Building2,
  CheckCheck,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import MetricCard from '@/components/common/MetricCard';
import StatusIndicator from '@/components/common/StatusIndicator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export type AttendanceStatus = 'Present' | 'Late' | 'Absent' | 'Excused';

export interface StudentAttendance {
  id: string;
  name: string;
  major: string;
  level: string;
  status: AttendanceStatus;
  notes?: string;
  historicalRate: number;
}

const initialRoster: Record<string, StudentAttendance[]> = {
  CS101: [
    { id: 'STU001', name: 'Alice Johnson', major: 'Computer Science', level: 'Junior', status: 'Present', historicalRate: 98.2 },
    { id: 'STU004', name: 'Diana Prince', major: 'Electrical Engineering', level: 'Freshman', status: 'Present', historicalRate: 100.0 },
    { id: 'STU006', name: 'Fiona Gallagher', major: 'Data Science', level: 'Junior', status: 'Present', historicalRate: 96.8 },
    { id: 'STU010', name: 'Julia Roberts', major: 'Computer Science', level: 'Freshman', status: 'Present', historicalRate: 99.1 },
    { id: 'STU002', name: 'Bob Smith', major: 'Mathematics', level: 'Senior', status: 'Late', historicalRate: 94.5 },
    { id: 'STU003', name: 'Charlie Brown', major: 'Physics', level: 'Sophomore', status: 'Absent', historicalRate: 91.0 },
    { id: 'STU005', name: 'Ethan Hunt', major: 'Business', level: 'Senior', status: 'Excused', historicalRate: 78.4 },
    { id: 'STU007', name: 'George Clark', major: 'Biology', level: 'Sophomore', status: 'Present', historicalRate: 95.0 },
  ],
  MATH201: [
    { id: 'STU001', name: 'Alice Johnson', major: 'Computer Science', level: 'Junior', status: 'Present', historicalRate: 98.2 },
    { id: 'STU002', name: 'Bob Smith', major: 'Mathematics', level: 'Senior', status: 'Present', historicalRate: 94.5 },
    { id: 'STU003', name: 'Charlie Brown', major: 'Physics', level: 'Sophomore', status: 'Present', historicalRate: 91.0 },
    { id: 'STU006', name: 'Fiona Gallagher', major: 'Data Science', level: 'Junior', status: 'Late', historicalRate: 96.8 },
    { id: 'STU009', name: 'Ian Malcolm', major: 'Mathematics', level: 'Junior', status: 'Absent', historicalRate: 92.6 },
    { id: 'STU010', name: 'Julia Roberts', major: 'Computer Science', level: 'Freshman', status: 'Present', historicalRate: 99.1 },
  ],
  PHYS101: [
    { id: 'STU002', name: 'Bob Smith', major: 'Mathematics', level: 'Senior', status: 'Present', historicalRate: 94.5 },
    { id: 'STU003', name: 'Charlie Brown', major: 'Physics', level: 'Sophomore', status: 'Present', historicalRate: 91.0 },
    { id: 'STU004', name: 'Diana Prince', major: 'Electrical Engineering', level: 'Freshman', status: 'Present', historicalRate: 100.0 },
    { id: 'STU008', name: 'Hannah Abbott', major: 'Chemistry', level: 'Senior', status: 'Present', historicalRate: 97.4 },
  ],
};

const courseDetails: Record<string, { title: string; instructor: string; room: string; schedule: string }> = {
  CS101: {
    title: 'Introduction to Computer Science',
    instructor: 'Dr. Sarah Chen',
    room: 'Turing Hall 102',
    schedule: 'MWF 10:00 - 11:15',
  },
  MATH201: {
    title: 'Calculus II: Analytic Geometry',
    instructor: 'Prof. Michael Rodriguez',
    room: 'Euler Annex 101',
    schedule: 'MWF 09:00 - 10:15',
  },
  PHYS101: {
    title: 'General Physics I: Classical Mechanics',
    instructor: 'Dr. Emily Watson',
    room: 'Fermi Aud 1',
    schedule: 'TTh 11:00 - 12:30',
  },
};

export default function Attendance() {
  const [selectedCourse, setSelectedCourse] = useState<string>('CS101');
  const [sessionDate, setSessionDate] = useState<string>('2026-09-11');
  const [rosters, setRosters] = useState<Record<string, StudentAttendance[]>>(initialRoster);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const currentRoster = rosters[selectedCourse] || [];
  const currentCourseInfo = courseDetails[selectedCourse] || {
    title: 'General Academic Lecture',
    instructor: 'Academic Staff',
    room: 'Main Lecture Hall',
    schedule: 'Daily',
  };

  const updateStudentStatus = (studentId: string, newStatus: AttendanceStatus) => {
    setRosters((prev) => ({
      ...prev,
      [selectedCourse]: prev[selectedCourse].map((s) =>
        s.id === studentId ? { ...s, status: newStatus } : s
      ),
    }));
  };

  const markAllPresent = () => {
    setRosters((prev) => ({
      ...prev,
      [selectedCourse]: prev[selectedCourse].map((s) => ({ ...s, status: 'Present' })),
    }));
    showToast(`Marked all ${currentRoster.length} students as Present`);
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSaveRecords = () => {
    showToast(`Roll call for ${selectedCourse} on ${sessionDate} saved successfully to campus registry.`);
  };

  const handleExportCSV = () => {
    const headers = ['Student ID', 'Name', 'Major', 'Class Level', 'Status', 'Term Rate', 'Course', 'Date'];
    const rows = currentRoster.map((s) => [
      s.id,
      `"${s.name}"`,
      `"${s.major}"`,
      s.level,
      s.status,
      `${s.historicalRate}%`,
      selectedCourse,
      sessionDate,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `attendance_${selectedCourse}_${sessionDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered students by search
  const filteredStudents = useMemo(() => {
    return currentRoster.filter(
      (s) =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.major.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [currentRoster, searchQuery]);

  // Attendance metrics for the active session
  const stats = useMemo(() => {
    const total = currentRoster.length;
    const present = currentRoster.filter((s) => s.status === 'Present').length;
    const late = currentRoster.filter((s) => s.status === 'Late').length;
    const absent = currentRoster.filter((s) => s.status === 'Absent').length;
    const excused = currentRoster.filter((s) => s.status === 'Excused').length;
    const rate = total > 0 ? Math.round(((present + late * 0.5) / total) * 100) : 0;
    return { total, present, late, absent, excused, rate };
  }, [currentRoster]);

  return (
    <div
      style={{
        width: '100%',
        maxWidth: '1800px',
        minWidth: 0,
        margin: '0 auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '32px',
        boxSizing: 'border-box',
      }}
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-slate-900/95 px-4 py-3 text-xs font-semibold text-emerald-400 shadow-2xl backdrop-blur-md animate-in slide-in-from-bottom-5"
          style={{ boxSizing: 'border-box' }}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Page Header Widget */}
      <PageHeader
        title="Student Attendance & Roll Call"
        subtitle="Real-time session roll call, excused absence tracking, punctuality ratios, and automated attendance registers."
        badge="Fall Term 2026 • 96.8% Average Rate"
        badgeVariant="emerald"
        actions={
          <>
            <button
              onClick={handleExportCSV}
              className="rounded-xl border border-white/12 bg-white/5 text-xs font-semibold text-slate-200 hover:bg-white/10 hover:text-white hover:border-white/20 transition-all cursor-pointer shadow-sm"
              style={{
                height: '38px',
                minHeight: '38px',
                padding: '0 16px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxSizing: 'border-box',
                lineHeight: 1,
                whiteSpace: 'nowrap',
              }}
            >
              <Download style={{ width: '14px', height: '14px', flexShrink: 0 }} className="text-slate-400" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={handleSaveRecords}
              className="rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-indigo-600 text-xs font-semibold text-white shadow-lg shadow-emerald-500/25 hover:from-emerald-500 hover:via-teal-500 hover:to-indigo-500 active:scale-95 transition-all cursor-pointer"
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
              <CalendarCheck style={{ width: '14px', height: '14px', flexShrink: 0 }} />
              <span>Save Roll Call</span>
            </button>
          </>
        }
      />

      {/* 2. Top KPI Metrics Grid */}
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
          label="Session Attendance Rate"
          value={`${stats.rate}% Rate`}
          icon={CalendarCheck}
          trend="+1.4% vs last week"
          trendDirection="up"
          iconTheme="emerald"
          subtext="Institutional Target: >= 85%"
        />
        <MetricCard
          label="Present in Class"
          value={`${stats.present} / ${stats.total}`}
          icon={Users}
          trend={`${Math.round((stats.present / (stats.total || 1)) * 100)}% Verified`}
          trendDirection="up"
          iconTheme="indigo"
          subtext="On-time seated students"
        />
        <MetricCard
          label="Tardy / Late Check-ins"
          value={`${stats.late} Students`}
          icon={Clock}
          trend="Grace period active"
          trendDirection="neutral"
          iconTheme="cyan"
          subtext="Checked in within 15 mins"
        />
        <MetricCard
          label="Unexcused Absences"
          value={`${stats.absent} Absent`}
          icon={AlertCircle}
          trend={stats.absent > 0 ? "Requires review" : "Zero absences"}
          trendDirection={stats.absent > 0 ? "down" : "up"}
          iconTheme="violet"
          subtext={`${stats.excused} Excused absence notes`}
        />
      </div>

      {/* 3. Session Selection & Controls Toolbar */}
      <div
        className="rounded-2xl border border-slate-800/80 bg-[#0E1526]/90 backdrop-blur-md shadow-md"
        style={{
          width: '100%',
          padding: '18px 20px',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          boxSizing: 'border-box',
        }}
      >
        {/* Left: Course Select, Date Picker, and Search */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            flex: 1,
            minWidth: 0,
            boxSizing: 'border-box',
          }}
        >
          {/* Course Select */}
          <div style={{ position: 'relative', height: '40px', boxSizing: 'border-box' }}>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer shadow-inner font-semibold"
              style={{
                height: '40px',
                padding: '0 14px',
                boxSizing: 'border-box',
                lineHeight: 1,
              }}
            >
              <option value="CS101">CS101 - Intro to Computer Science</option>
              <option value="MATH201">MATH201 - Calculus II</option>
              <option value="PHYS101">PHYS101 - General Physics I</option>
            </select>
          </div>

          {/* Session Date Picker */}
          <div style={{ position: 'relative', height: '40px', boxSizing: 'border-box' }}>
            <input
              type="date"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
              className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer shadow-inner"
              style={{
                height: '40px',
                padding: '0 14px',
                boxSizing: 'border-box',
                lineHeight: 1,
              }}
            />
          </div>

          {/* Student Search Input */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '280px',
              height: '40px',
              boxSizing: 'border-box',
            }}
          >
            <Search
              className="text-slate-400"
              style={{
                position: 'absolute',
                left: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '15px',
                height: '15px',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              placeholder="Search student or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 transition-colors shadow-inner"
              style={{
                width: '100%',
                height: '40px',
                paddingLeft: '36px',
                paddingRight: '14px',
                boxSizing: 'border-box',
              }}
            />
          </div>
        </div>

        {/* Right: Class Info Pill & Mark All Present button */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            boxSizing: 'border-box',
          }}
        >
          <div
            className="rounded-xl border border-white/5 bg-[#121A2C] hidden lg:flex items-center gap-4"
            style={{ padding: '8px 14px', boxSizing: 'border-box' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Building2 className="text-slate-400" style={{ width: '13px', height: '13px' }} />
              <span className="text-xs text-slate-300 font-medium">{currentCourseInfo.room}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Calendar className="text-slate-400" style={{ width: '13px', height: '13px' }} />
              <span className="text-xs text-slate-300 font-medium">{currentCourseInfo.schedule}</span>
            </div>
          </div>

          <button
            onClick={markAllPresent}
            className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-all cursor-pointer shadow-sm"
            style={{
              height: '40px',
              padding: '0 16px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              boxSizing: 'border-box',
              lineHeight: 1,
              whiteSpace: 'nowrap',
            }}
          >
            <CheckCheck style={{ width: '14px', height: '14px' }} />
            <span>Mark All Present</span>
          </button>
        </div>
      </div>

      {/* 4. Roll Call Register Table */}
      <div
        className="rounded-2xl border border-slate-800/80 bg-[#0E1526]/90 backdrop-blur-md shadow-md overflow-hidden"
        style={{
          width: '100%',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ width: '100%', overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              minWidth: '950px',
              tableLayout: 'fixed',
              borderCollapse: 'collapse',
              textAlign: 'left',
              boxSizing: 'border-box',
            }}
          >
            <thead>
              <tr
                className="border-b border-slate-800/90 bg-[#121A2C]/80 text-[11px] font-bold uppercase tracking-wider text-slate-400"
                style={{ height: '48px' }}
              >
                <th style={{ width: '120px', padding: '0 20px', boxSizing: 'border-box' }}>Student ID</th>
                <th style={{ width: '280px', padding: '0 16px', boxSizing: 'border-box' }}>Student Name</th>
                <th style={{ width: '200px', padding: '0 16px', boxSizing: 'border-box' }}>Major & Class Level</th>
                <th style={{ width: '150px', padding: '0 16px', boxSizing: 'border-box' }}>Term Standing</th>
                <th style={{ width: '130px', padding: '0 16px', boxSizing: 'border-box' }}>Current Status</th>
                <th
                  style={{
                    width: '220px',
                    padding: '0 20px',
                    boxSizing: 'border-box',
                    textAlign: 'right',
                  }}
                >
                  Mark Attendance
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => {
                  const initials = student.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('');

                  return (
                    <tr
                      key={student.id}
                      className="border-b border-slate-800/50 hover:bg-white/[0.02] transition-colors"
                      style={{ height: '68px', boxSizing: 'border-box' }}
                    >
                      {/* ID */}
                      <td style={{ width: '120px', padding: '0 20px', boxSizing: 'border-box' }}>
                        <span className="font-mono text-xs font-semibold text-slate-300">{student.id}</span>
                      </td>

                      {/* Name & Avatar */}
                      <td style={{ width: '280px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <Avatar
                            style={{
                              width: '36px',
                              height: '36px',
                              flexShrink: 0,
                            }}
                            className="border border-slate-700"
                          >
                            <AvatarFallback className="bg-indigo-950 text-indigo-300 font-bold text-xs">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <span className="font-bold text-xs text-white truncate">{student.name}</span>
                        </div>
                      </td>

                      {/* Major & Level */}
                      <td style={{ width: '200px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span className="text-xs font-semibold text-slate-200 truncate">{student.major}</span>
                          <span className="text-[11px] text-slate-400">{student.level}</span>
                        </div>
                      </td>

                      {/* Historical Rate */}
                      <td style={{ width: '150px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span
                            className={`font-mono text-xs font-bold ${
                              student.historicalRate >= 95
                                ? 'text-emerald-400'
                                : student.historicalRate >= 85
                                ? 'text-cyan-400'
                                : 'text-amber-400'
                            }`}
                          >
                            {student.historicalRate}%
                          </span>
                          <span className="text-[10px] text-slate-400">term avg</span>
                        </div>
                      </td>

                      {/* Status Indicator */}
                      <td style={{ width: '130px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <StatusIndicator
                          status={
                            student.status === 'Present'
                              ? 'active'
                              : student.status === 'Late'
                              ? 'scheduled'
                              : student.status === 'Absent'
                              ? 'failed'
                              : 'idle'
                          }
                          label={student.status}
                          size="sm"
                        />
                      </td>

                      {/* 4 Attendance Toggle Buttons */}
                      <td
                        style={{
                          width: '220px',
                          padding: '0 20px',
                          boxSizing: 'border-box',
                          textAlign: 'right',
                        }}
                      >
                        <div
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            boxSizing: 'border-box',
                          }}
                        >
                          {/* Present */}
                          <button
                            type="button"
                            onClick={() => updateStudentStatus(student.id, 'Present')}
                            title="Mark Present"
                            className={`rounded-lg transition-all cursor-pointer ${
                              student.status === 'Present'
                                ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                                : 'bg-slate-800/80 text-slate-400 hover:text-emerald-400 hover:bg-slate-700'
                            }`}
                            style={{
                              width: '32px',
                              height: '32px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxSizing: 'border-box',
                            }}
                          >
                            <Check style={{ width: '14px', height: '14px' }} />
                          </button>

                          {/* Late */}
                          <button
                            type="button"
                            onClick={() => updateStudentStatus(student.id, 'Late')}
                            title="Mark Late / Tardy"
                            className={`rounded-lg transition-all cursor-pointer ${
                              student.status === 'Late'
                                ? 'bg-amber-500 text-white shadow-md shadow-amber-500/20'
                                : 'bg-slate-800/80 text-slate-400 hover:text-amber-400 hover:bg-slate-700'
                            }`}
                            style={{
                              width: '32px',
                              height: '32px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxSizing: 'border-box',
                            }}
                          >
                            <Clock style={{ width: '14px', height: '14px' }} />
                          </button>

                          {/* Absent */}
                          <button
                            type="button"
                            onClick={() => updateStudentStatus(student.id, 'Absent')}
                            title="Mark Absent"
                            className={`rounded-lg transition-all cursor-pointer ${
                              student.status === 'Absent'
                                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/20'
                                : 'bg-slate-800/80 text-slate-400 hover:text-rose-400 hover:bg-slate-700'
                            }`}
                            style={{
                              width: '32px',
                              height: '32px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxSizing: 'border-box',
                            }}
                          >
                            <X style={{ width: '14px', height: '14px' }} />
                          </button>

                          {/* Excused */}
                          <button
                            type="button"
                            onClick={() => updateStudentStatus(student.id, 'Excused')}
                            title="Mark Excused"
                            className={`rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                              student.status === 'Excused'
                                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                                : 'bg-slate-800/80 text-slate-400 hover:text-indigo-300 hover:bg-slate-700'
                            }`}
                            style={{
                              height: '32px',
                              padding: '0 8px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxSizing: 'border-box',
                            }}
                          >
                            EXC
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} style={{ padding: '40px 20px', textAlign: 'center' }}>
                    <p className="text-xs text-slate-400">No students found matching your search.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
