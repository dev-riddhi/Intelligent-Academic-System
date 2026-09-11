import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  UserX,
  GraduationCap,
  Award,
  BookOpen,
  UserCheck,
  Download,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import MetricCard from '@/components/common/MetricCard';
import StatusIndicator from '@/components/common/StatusIndicator';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export interface Student {
  id: string;
  name: string;
  email: string;
  major: string;
  year: 'Freshman' | 'Sophomore' | 'Junior' | 'Senior';
  gpa: number;
  status: 'Active' | 'Graduating' | 'Inactive';
  advisor: string;
  enrolledCourses: string[];
  attendanceRate: number;
}

const initialStudents: Student[] = [
  {
    id: 'STU001',
    name: 'Alice Johnson',
    email: 'alice.j@academia.edu',
    major: 'Computer Science',
    year: 'Junior',
    gpa: 3.84,
    status: 'Active',
    advisor: 'Dr. Sarah Chen',
    enrolledCourses: ['CS101 Intro to CS', 'MATH201 Calculus II', 'CS405 Artificial Intelligence'],
    attendanceRate: 98.2,
  },
  {
    id: 'STU002',
    name: 'Bob Smith',
    email: 'bob.s@academia.edu',
    major: 'Mathematics',
    year: 'Senior',
    gpa: 3.52,
    status: 'Active',
    advisor: 'Prof. Michael Rodriguez',
    enrolledCourses: ['MATH201 Calculus II', 'MATH304 Abstract Algebra', 'PHYS101 General Physics I'],
    attendanceRate: 94.5,
  },
  {
    id: 'STU003',
    name: 'Charlie Brown',
    email: 'charlie.b@academia.edu',
    major: 'Physics',
    year: 'Sophomore',
    gpa: 3.20,
    status: 'Active',
    advisor: 'Dr. Emily Watson',
    enrolledCourses: ['PHYS101 General Physics I', 'MATH201 Calculus II', 'ENG102 English Composition'],
    attendanceRate: 91.0,
  },
  {
    id: 'STU004',
    name: 'Diana Prince',
    email: 'diana.p@academia.edu',
    major: 'Electrical Engineering',
    year: 'Freshman',
    gpa: 4.00,
    status: 'Active',
    advisor: 'Prof. James Smith',
    enrolledCourses: ['CS101 Intro to CS', 'PHYS101 General Physics I', 'ENG102 English Composition'],
    attendanceRate: 100.0,
  },
  {
    id: 'STU005',
    name: 'Ethan Hunt',
    email: 'ethan.h@academia.edu',
    major: 'Business Administration',
    year: 'Senior',
    gpa: 3.12,
    status: 'Inactive',
    advisor: 'Dr. Linda Johnson',
    enrolledCourses: ['BUS301 Principles of Management'],
    attendanceRate: 78.4,
  },
  {
    id: 'STU006',
    name: 'Fiona Gallagher',
    email: 'fiona.g@academia.edu',
    major: 'Data Science',
    year: 'Junior',
    gpa: 3.91,
    status: 'Active',
    advisor: 'Dr. Robert Lee',
    enrolledCourses: ['CS101 Intro to CS', 'CS405 Artificial Intelligence', 'MATH201 Calculus II'],
    attendanceRate: 96.8,
  },
  {
    id: 'STU007',
    name: 'George Clark',
    email: 'george.c@academia.edu',
    major: 'Biology',
    year: 'Sophomore',
    gpa: 3.65,
    status: 'Active',
    advisor: 'Dr. Emily Watson',
    enrolledCourses: ['BIO101 General Biology', 'CHEM101 General Chemistry', 'ENG102 English Composition'],
    attendanceRate: 95.0,
  },
  {
    id: 'STU008',
    name: 'Hannah Abbott',
    email: 'hannah.a@academia.edu',
    major: 'Chemistry',
    year: 'Senior',
    gpa: 3.78,
    status: 'Graduating',
    advisor: 'Prof. Clara Oswald',
    enrolledCourses: ['CHEM301 Organic Chemistry II', 'CHEM401 Biochemistry', 'PHYS101 General Physics I'],
    attendanceRate: 97.4,
  },
  {
    id: 'STU009',
    name: 'Ian Malcolm',
    email: 'ian.m@academia.edu',
    major: 'Mathematics',
    year: 'Junior',
    gpa: 3.45,
    status: 'Active',
    advisor: 'Prof. Michael Rodriguez',
    enrolledCourses: ['MATH201 Calculus II', 'MATH302 Differential Equations'],
    attendanceRate: 92.6,
  },
  {
    id: 'STU010',
    name: 'Julia Roberts',
    email: 'julia.r@academia.edu',
    major: 'Computer Science',
    year: 'Freshman',
    gpa: 3.95,
    status: 'Active',
    advisor: 'Dr. Sarah Chen',
    enrolledCourses: ['CS101 Intro to CS', 'MATH201 Calculus II', 'ENG102 English Composition'],
    attendanceRate: 99.1,
  },
];

const majorColors: Record<string, { bg: string; text: string; border: string }> = {
  'Computer Science': { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20' },
  'Mathematics': { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/20' },
  'Physics': { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/20' },
  'Electrical Engineering': { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/20' },
  'Business Administration': { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20' },
  'Data Science': { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/20' },
  'Biology': { bg: 'bg-teal-500/10', text: 'text-teal-400', border: 'border-teal-500/20' },
  'Chemistry': { bg: 'bg-pink-500/10', text: 'text-pink-400', border: 'border-pink-500/20' },
};

export default function Students() {
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [selectedMajor, setSelectedMajor] = useState<string>('All');
  const [selectedYear, setSelectedYear] = useState<string>('All');

  // Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedStudentForView, setSelectedStudentForView] = useState<Student | null>(null);

  // New Student Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    major: 'Computer Science',
    year: 'Freshman' as Student['year'],
    gpa: '3.50',
    status: 'Active' as Student['status'],
    advisor: 'Dr. Sarah Chen',
  });

  const availableMajors = useMemo(() => {
    return Array.from(new Set(students.map((s) => s.major)));
  }, [students]);

  const filteredStudents = useMemo(() => {
    return students.filter((student) => {
      const matchesSearch =
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.major.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        selectedStatus === 'All' || student.status.toLowerCase() === selectedStatus.toLowerCase();

      const matchesMajor = selectedMajor === 'All' || student.major === selectedMajor;

      const matchesYear = selectedYear === 'All' || student.year === selectedYear;

      return matchesSearch && matchesStatus && matchesMajor && matchesYear;
    });
  }, [students, searchTerm, selectedStatus, selectedMajor, selectedYear]);

  // Statistics
  const stats = useMemo(() => {
    const total = students.length;
    const active = students.filter((s) => s.status === 'Active').length;
    const avgGpa = (students.reduce((acc, s) => acc + s.gpa, 0) / (total || 1)).toFixed(2);
    const totalMajors = new Set(students.map((s) => s.major)).size;
    return { total, active, avgGpa, totalMajors };
  }, [students]);

  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) return;

    const newId = `STU0${String(students.length + 1).padStart(2, '0')}`;
    const newStudent: Student = {
      id: newId,
      name: formData.name.trim(),
      email: formData.email.trim(),
      major: formData.major,
      year: formData.year,
      gpa: parseFloat(formData.gpa) || 3.0,
      status: formData.status,
      advisor: formData.advisor,
      enrolledCourses: ['CS101 Intro to CS', 'ENG102 English Composition'],
      attendanceRate: 100.0,
    };

    setStudents([newStudent, ...students]);
    setIsAddModalOpen(false);
    setFormData({
      name: '',
      email: '',
      major: 'Computer Science',
      year: 'Freshman',
      gpa: '3.50',
      status: 'Active',
      advisor: 'Dr. Sarah Chen',
    });
  };

  const handleDeleteStudent = (id: string) => {
    setStudents(students.filter((s) => s.id !== id));
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'Email', 'Major', 'Year', 'GPA', 'Status', 'Advisor'];
    const rows = filteredStudents.map((s) => [
      s.id,
      `"${s.name}"`,
      s.email,
      `"${s.major}"`,
      s.year,
      s.gpa.toFixed(2),
      s.status,
      `"${s.advisor}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'student_roster_fall_2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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
      {/* 1. Page Header Widget */}
      <PageHeader
        title="Students Directory"
        subtitle="Manage institutional student enrollment, degree progression, academic standing, and departmental cohorts."
        badge="2,840 Enrolled • Fall 2026"
        badgeVariant="indigo"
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
              <span>Export Roster</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:via-violet-500 hover:to-cyan-500 active:scale-95 transition-all cursor-pointer"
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
              <Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />
              <span>Add New Student</span>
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
          label="Total Enrolled Students"
          value="2,840"
          icon={GraduationCap}
          trend="+3.4% this term"
          trendDirection="up"
          iconTheme="indigo"
          subtext="Undergraduate & Graduate"
        />
        <MetricCard
          label="Good Academic Standing"
          value="2,764"
          icon={UserCheck}
          trend="97.3% Active"
          trendDirection="up"
          iconTheme="emerald"
          subtext="76 on Academic Review"
        />
        <MetricCard
          label="Institutional Avg. GPA"
          value={stats.avgGpa}
          icon={Award}
          trend="+0.12 vs 2025"
          trendDirection="up"
          iconTheme="cyan"
          subtext="Dean's List: 684 students"
        />
        <MetricCard
          label="Academic Majors"
          value={`${stats.totalMajors} Departments`}
          icon={BookOpen}
          trend="CS & Math Leading"
          trendDirection="neutral"
          iconTheme="violet"
          subtext="42 Active Cohorts"
        />
      </div>

      {/* 3. Filter & Search Station Toolbar */}
      <div
        className="rounded-2xl border border-slate-800/80 bg-[#0E1526]/90 backdrop-blur-md shadow-md"
        style={{
          width: '100%',
          padding: '16px 20px',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          boxSizing: 'border-box',
        }}
      >
        {/* Search input with fixed 380px max-width */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            maxWidth: '380px',
            height: '40px',
            boxSizing: 'border-box',
          }}
        >
          <Search
            className="text-slate-400"
            style={{
              position: 'absolute',
              left: '14px',
              top: '50%',
              transform: 'translateY(-50%)',
              width: '16px',
              height: '16px',
              pointerEvents: 'none',
            }}
          />
          <input
            type="text"
            placeholder="Search by name, ID, email, or major..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
            style={{
              width: '100%',
              height: '40px',
              paddingLeft: '40px',
              paddingRight: '16px',
              boxSizing: 'border-box',
            }}
          />
        </div>

        {/* Filters Group */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            boxSizing: 'border-box',
          }}
        >
          {/* Status Tabs */}
          <div
            className="rounded-xl border border-white/10 bg-slate-900/60 p-1 backdrop-blur-sm"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              boxSizing: 'border-box',
            }}
          >
            {['All', 'Active', 'Graduating', 'Inactive'].map((status) => (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={`rounded-lg text-xs font-semibold transition-all cursor-pointer ${selectedStatus === status
                    ? 'bg-gradient-to-r from-indigo-500/30 to-violet-500/30 text-white border border-indigo-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }`}
                style={{
                  height: '32px',
                  padding: '0 12px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  lineHeight: 1,
                  boxSizing: 'border-box',
                }}
              >
                {status}
              </button>
            ))}
          </div>

          {/* Major Filter */}
          <select
            value={selectedMajor}
            onChange={(e) => setSelectedMajor(e.target.value)}
            className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
            style={{
              height: '40px',
              padding: '0 12px',
              boxSizing: 'border-box',
            }}
          >
            <option value="All">All Majors</option>
            {availableMajors.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          {/* Year Filter */}
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all cursor-pointer"
            style={{
              height: '40px',
              padding: '0 12px',
              boxSizing: 'border-box',
            }}
          >
            <option value="All">All Levels</option>
            <option value="Freshman">Freshman</option>
            <option value="Sophomore">Sophomore</option>
            <option value="Junior">Junior</option>
            <option value="Senior">Senior</option>
          </select>

          {(searchTerm || selectedStatus !== 'All' || selectedMajor !== 'All' || selectedYear !== 'All') && (
            <button
              onClick={() => {
                setSearchTerm('');
                setSelectedStatus('All');
                setSelectedMajor('All');
                setSelectedYear('All');
              }}
              className="rounded-xl border border-slate-700 bg-slate-800/80 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-600 transition-colors cursor-pointer"
              style={{
                height: '40px',
                padding: '0 14px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                boxSizing: 'border-box',
              }}
            >
              <X style={{ width: '14px', height: '14px' }} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* 4. Students Directory Table */}
      <div
        className="rounded-2xl border border-slate-800/80 bg-[#0E1526]/90 backdrop-blur-md shadow-xl overflow-hidden"
        style={{
          width: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
        }}
      >
        <div style={{ width: '100%', overflowX: 'auto', boxSizing: 'border-box' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              textAlign: 'left',
              boxSizing: 'border-box',
            }}
          >
            <thead>
              <tr
                className="border-b border-slate-800/80 bg-[#121A2C]"
                style={{
                  height: '48px',
                  boxSizing: 'border-box',
                }}
              >
                <th
                  className="text-slate-400 font-bold uppercase tracking-wider"
                  style={{
                    fontSize: '11px',
                    padding: '0 20px',
                    width: '30%',
                    minWidth: '240px',
                    boxSizing: 'border-box',
                  }}
                >
                  Student Profile
                </th>
                <th
                  className="text-slate-400 font-bold uppercase tracking-wider"
                  style={{
                    fontSize: '11px',
                    padding: '0 16px',
                    width: '12%',
                    minWidth: '100px',
                    boxSizing: 'border-box',
                  }}
                >
                  Student ID
                </th>
                <th
                  className="text-slate-400 font-bold uppercase tracking-wider"
                  style={{
                    fontSize: '11px',
                    padding: '0 16px',
                    width: '20%',
                    minWidth: '160px',
                    boxSizing: 'border-box',
                  }}
                >
                  Major / Department
                </th>
                <th
                  className="text-slate-400 font-bold uppercase tracking-wider"
                  style={{
                    fontSize: '11px',
                    padding: '0 16px',
                    width: '12%',
                    minWidth: '110px',
                    boxSizing: 'border-box',
                  }}
                >
                  Class Level
                </th>
                <th
                  className="text-slate-400 font-bold uppercase tracking-wider"
                  style={{
                    fontSize: '11px',
                    padding: '0 16px',
                    width: '10%',
                    minWidth: '90px',
                    boxSizing: 'border-box',
                  }}
                >
                  GPA
                </th>
                <th
                  className="text-slate-400 font-bold uppercase tracking-wider"
                  style={{
                    fontSize: '11px',
                    padding: '0 16px',
                    width: '10%',
                    minWidth: '110px',
                    boxSizing: 'border-box',
                  }}
                >
                  Status
                </th>
                <th
                  className="text-slate-400 font-bold uppercase tracking-wider text-right"
                  style={{
                    fontSize: '11px',
                    padding: '0 20px',
                    width: '6%',
                    minWidth: '70px',
                    boxSizing: 'border-box',
                  }}
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length > 0 ? (
                filteredStudents.map((student) => {
                  const mStyle = majorColors[student.major] || {
                    bg: 'bg-indigo-500/10',
                    text: 'text-indigo-400',
                    border: 'border-indigo-500/20',
                  };

                  return (
                    <tr
                      key={student.id}
                      className="border-b border-slate-800/50 hover:bg-[#141C2E]/70 transition-colors"
                      style={{
                        height: '68px',
                        boxSizing: 'border-box',
                      }}
                    >
                      {/* Name & Avatar */}
                      <td style={{ padding: '0 20px', boxSizing: 'border-box' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            minWidth: 0,
                          }}
                        >
                          <Avatar
                            className="border border-indigo-500/30"
                            style={{
                              width: '38px',
                              height: '38px',
                              minWidth: '38px',
                              minHeight: '38px',
                              borderRadius: '9999px',
                              flexShrink: 0,
                            }}
                          >
                            <AvatarFallback
                              className="bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-bold"
                              style={{
                                width: '100%',
                                height: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '13px',
                              }}
                            >
                              {student.name
                                .split(' ')
                                .map((n) => n[0])
                                .join('')}
                            </AvatarFallback>
                          </Avatar>
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '2px',
                              minWidth: 0,
                            }}
                          >
                            <span
                              className="text-white font-semibold hover:text-indigo-300 transition-colors cursor-pointer truncate"
                              style={{ fontSize: '13px' }}
                              onClick={() => setSelectedStudentForView(student)}
                            >
                              {student.name}
                            </span>
                            <span
                              className="text-slate-400 truncate"
                              style={{ fontSize: '11px' }}
                            >
                              {student.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Student ID */}
                      <td style={{ padding: '0 16px', boxSizing: 'border-box' }}>
                        <span
                          className="font-mono text-slate-300 font-semibold"
                          style={{ fontSize: '12px' }}
                        >
                          {student.id}
                        </span>
                      </td>

                      {/* Major / Department */}
                      <td style={{ padding: '0 16px', boxSizing: 'border-box' }}>
                        <span
                          className={`rounded-full font-semibold border ${mStyle.bg} ${mStyle.text} ${mStyle.border}`}
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            height: '24px',
                            padding: '0 10px',
                            fontSize: '11px',
                            whiteSpace: 'nowrap',
                            boxSizing: 'border-box',
                            lineHeight: 1,
                          }}
                        >
                          {student.major}
                        </span>
                      </td>

                      {/* Year Level */}
                      <td style={{ padding: '0 16px', boxSizing: 'border-box' }}>
                        <span
                          className="text-slate-300 font-medium"
                          style={{ fontSize: '13px' }}
                        >
                          {student.year}
                        </span>
                      </td>

                      {/* GPA */}
                      <td style={{ padding: '0 16px', boxSizing: 'border-box' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                          }}
                        >
                          <span
                            className={`font-mono font-bold ${student.gpa >= 3.8
                                ? 'text-emerald-400'
                                : student.gpa >= 3.5
                                  ? 'text-cyan-400'
                                  : student.gpa >= 3.0
                                    ? 'text-indigo-400'
                                    : 'text-amber-400'
                              }`}
                            style={{ fontSize: '13px' }}
                          >
                            {student.gpa.toFixed(2)}
                          </span>
                          {student.gpa >= 3.8 && (
                            <Award style={{ width: '13px', height: '13px' }} className="text-amber-400" />
                          )}
                        </div>
                      </td>

                      {/* Status */}
                      <td style={{ padding: '0 16px', boxSizing: 'border-box' }}>
                        <StatusIndicator
                          status={student.status.toLowerCase()}
                          label={student.status}
                          size="sm"
                        />
                      </td>

                      {/* Actions */}
                      <td style={{ padding: '0 20px', textAlign: 'right', boxSizing: 'border-box' }}>
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            className="rounded-lg border border-slate-700 bg-slate-800/60 text-slate-400 hover:text-white hover:border-slate-600 transition-colors cursor-pointer outline-none"
                            style={{
                              width: '32px',
                              height: '32px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxSizing: 'border-box',
                            }}
                          >
                            <MoreHorizontal style={{ width: '14px', height: '14px' }} />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-44 border-slate-700 bg-[#111827] text-slate-200 shadow-xl">
                            <DropdownMenuLabel className="text-xs font-bold text-white">Student Actions</DropdownMenuLabel>
                            <DropdownMenuSeparator className="bg-slate-700/80" />
                            <DropdownMenuItem
                              onClick={() => setSelectedStudentForView(student)}
                              className="text-xs cursor-pointer hover:bg-[#162036]"
                            >
                              <Eye className="mr-2 h-3.5 w-3.5 text-cyan-400" /> View Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                setSelectedStudentForView(student);
                              }}
                              className="text-xs cursor-pointer hover:bg-[#162036]"
                            >
                              <Edit className="mr-2 h-3.5 w-3.5 text-indigo-400" /> Edit Record
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-slate-700/80" />
                            <DropdownMenuItem
                              onClick={() => handleDeleteStudent(student.id)}
                              className="text-xs cursor-pointer text-rose-400 hover:bg-rose-500/10 focus:text-rose-300"
                            >
                              <Trash2 className="mr-2 h-3.5 w-3.5" /> Remove Student
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} style={{ padding: '60px 20px', textAlign: 'center' }}>
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '12px',
                      }}
                    >
                      <div
                        className="rounded-full bg-slate-800/80 border border-slate-700"
                        style={{
                          width: '48px',
                          height: '48px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <UserX className="h-6 w-6 text-slate-400" />
                      </div>
                      <h3 className="text-base font-bold text-white">No matching students found</h3>
                      <p className="text-xs text-slate-400" style={{ maxWidth: '380px' }}>
                        No records match your query for "{searchTerm}". Check filters or reset to view all students.
                      </p>
                      <button
                        onClick={() => {
                          setSearchTerm('');
                          setSelectedStatus('All');
                          setSelectedMajor('All');
                          setSelectedYear('All');
                        }}
                        className="rounded-xl border border-slate-700 bg-[#1a253c] text-xs font-semibold text-slate-200 hover:text-white transition-colors cursor-pointer shadow-sm"
                        style={{
                          height: '36px',
                          padding: '0 16px',
                          marginTop: '8px',
                        }}
                      >
                        Reset All Filters
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* 5. Custom Pagination Bar */}
        <div
          className="border-t border-slate-800/80 bg-[#121A2C]"
          style={{
            height: '52px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 20px',
            boxSizing: 'border-box',
          }}
        >
          <div className="text-xs text-slate-400">
            Showing <span className="font-semibold text-white">{filteredStudents.length}</span> of{' '}
            <span className="font-semibold text-white">{students.length}</span> students in directory
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <button
              disabled
              className="rounded-lg border border-slate-700 bg-slate-800/40 text-xs font-semibold text-slate-500 cursor-not-allowed opacity-60"
              style={{
                height: '32px',
                padding: '0 12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                boxSizing: 'border-box',
              }}
            >
              <ChevronLeft style={{ width: '12px', height: '12px' }} />
              <span>Previous</span>
            </button>
            <button
              disabled
              className="rounded-lg border border-slate-700 bg-slate-800/40 text-xs font-semibold text-slate-500 cursor-not-allowed opacity-60"
              style={{
                height: '32px',
                padding: '0 12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                boxSizing: 'border-box',
              }}
            >
              <span>Next</span>
              <ChevronRight style={{ width: '12px', height: '12px' }} />
            </button>
          </div>
        </div>
      </div>

      {/* 6. Add Student Modal */}
      {isAddModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            boxSizing: 'border-box',
          }}
        >
          <div
            className="rounded-2xl border border-slate-700 bg-[#0E1526] shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            style={{
              width: '100%',
              maxWidth: '520px',
              padding: '28px',
              boxSizing: 'border-box',
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '16px',
                marginBottom: '20px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div
                  className="rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400"
                  style={{
                    width: '36px',
                    height: '36px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Plus style={{ width: '18px', height: '18px' }} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Enroll New Student</h3>
                  <p className="text-xs text-slate-400">Add a new student profile to the academic directory.</p>
                </div>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleAddStudentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Eleanor Vance"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
                  style={{
                    height: '40px',
                    padding: '0 14px',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">Institutional Email</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. eleanor.v@academia.edu"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
                  style={{
                    height: '40px',
                    padding: '0 14px',
                    boxSizing: 'border-box',
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Major / Department</label>
                  <select
                    value={formData.major}
                    onChange={(e) => setFormData({ ...formData, major: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white focus:outline-none focus:border-indigo-500 transition-all"
                    style={{
                      height: '40px',
                      padding: '0 12px',
                      boxSizing: 'border-box',
                    }}
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="Electrical Engineering">Electrical Engineering</option>
                    <option value="Data Science">Data Science</option>
                    <option value="Business Administration">Business Administration</option>
                    <option value="Biology">Biology</option>
                    <option value="Chemistry">Chemistry</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Class Level</label>
                  <select
                    value={formData.year}
                    onChange={(e) => setFormData({ ...formData, year: e.target.value as Student['year'] })}
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white focus:outline-none focus:border-indigo-500 transition-all"
                    style={{
                      height: '40px',
                      padding: '0 12px',
                      boxSizing: 'border-box',
                    }}
                  >
                    <option value="Freshman">Freshman</option>
                    <option value="Sophomore">Sophomore</option>
                    <option value="Junior">Junior</option>
                    <option value="Senior">Senior</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Cumulative GPA</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="4.0"
                    value={formData.gpa}
                    onChange={(e) => setFormData({ ...formData, gpa: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white focus:outline-none focus:border-indigo-500 transition-all"
                    style={{
                      height: '40px',
                      padding: '0 14px',
                      boxSizing: 'border-box',
                    }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Academic Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as Student['status'] })}
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white focus:outline-none focus:border-indigo-500 transition-all"
                    style={{
                      height: '40px',
                      padding: '0 12px',
                      boxSizing: 'border-box',
                    }}
                  >
                    <option value="Active">Active</option>
                    <option value="Graduating">Graduating</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>

              {/* Form Buttons */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: '12px',
                  paddingTop: '16px',
                  marginTop: '8px',
                  borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                  boxSizing: 'border-box',
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl border border-slate-700 bg-slate-800/80 text-xs font-semibold text-slate-300 hover:text-white transition-colors cursor-pointer"
                  style={{
                    height: '38px',
                    padding: '0 16px',
                    boxSizing: 'border-box',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:to-cyan-500 active:scale-95 transition-all cursor-pointer"
                  style={{
                    height: '38px',
                    padding: '0 20px',
                    boxSizing: 'border-box',
                  }}
                >
                  Confirm Enrollment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. Student Profile Details Modal */}
      {selectedStudentForView && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(8px)',
            boxSizing: 'border-box',
          }}
        >
          <div
            className="rounded-2xl border border-slate-700 bg-[#0E1526] shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            style={{
              width: '100%',
              maxWidth: '560px',
              padding: '28px',
              boxSizing: 'border-box',
            }}
          >
            {/* Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '18px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <Avatar
                  className="border-2 border-indigo-500/40 shadow-lg"
                  style={{
                    width: '46px',
                    height: '46px',
                    minWidth: '46px',
                    minHeight: '46px',
                    borderRadius: '9999px',
                    flexShrink: 0,
                  }}
                >
                  <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-violet-600 text-white font-bold text-sm">
                    {selectedStudentForView.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className="text-base font-bold text-white">{selectedStudentForView.name}</h3>
                  <p className="text-xs text-slate-400">{selectedStudentForView.email}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedStudentForView(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Metrics */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '12px',
                margin: '20px 0',
                boxSizing: 'border-box',
              }}
            >
              <div
                className="rounded-xl border border-slate-800 bg-[#121A2C] p-3 text-center"
                style={{ boxSizing: 'border-box' }}
              >
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Cumulative GPA</span>
                <p className="text-lg font-mono font-extrabold text-emerald-400 mt-1">
                  {selectedStudentForView.gpa.toFixed(2)}
                </p>
              </div>
              <div
                className="rounded-xl border border-slate-800 bg-[#121A2C] p-3 text-center"
                style={{ boxSizing: 'border-box' }}
              >
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Attendance</span>
                <p className="text-lg font-mono font-extrabold text-cyan-400 mt-1">
                  {selectedStudentForView.attendanceRate}%
                </p>
              </div>
              <div
                className="rounded-xl border border-slate-800 bg-[#121A2C] p-3 text-center"
                style={{ boxSizing: 'border-box' }}
              >
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Academic Standing</span>
                <div style={{ display: 'flex', justifyContent: 'center', marginTop: '6px' }}>
                  <StatusIndicator
                    status={selectedStudentForView.status.toLowerCase()}
                    label={selectedStudentForView.status}
                    size="sm"
                  />
                </div>
              </div>
            </div>

            {/* Academic Details List */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                padding: '16px',
                borderRadius: '14px',
                backgroundColor: '#121A2C',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span className="text-slate-400">Student ID:</span>
                <span className="font-mono text-white font-semibold">{selectedStudentForView.id}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span className="text-slate-400">Department / Major:</span>
                <span className="text-indigo-300 font-semibold">{selectedStudentForView.major}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span className="text-slate-400">Academic Level:</span>
                <span className="text-slate-200">{selectedStudentForView.year}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                <span className="text-slate-400">Faculty Advisor:</span>
                <span className="text-slate-200 font-semibold">{selectedStudentForView.advisor}</span>
              </div>
            </div>

            {/* Active Enrolled Courses */}
            <div style={{ marginTop: '20px' }}>
              <span className="text-xs font-bold text-white uppercase tracking-wider">Enrolled Courses</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                {selectedStudentForView.enrolledCourses.map((c) => (
                  <div
                    key={c}
                    className="rounded-xl border border-slate-800 bg-[#121A2C] text-xs text-slate-200"
                    style={{
                      height: '36px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '0 12px',
                      boxSizing: 'border-box',
                    }}
                  >
                    <BookOpen style={{ width: '13px', height: '13px' }} className="text-cyan-400 flex-shrink-0" />
                    <span className="truncate">{c}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: '24px',
                paddingTop: '16px',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <button
                onClick={() => setSelectedStudentForView(null)}
                className="rounded-xl bg-[#1a253c] border border-slate-700 text-xs font-semibold text-white hover:bg-[#202e4a] transition-colors cursor-pointer"
                style={{
                  height: '38px',
                  padding: '0 18px',
                  boxSizing: 'border-box',
                }}
              >
                Close Profile
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
