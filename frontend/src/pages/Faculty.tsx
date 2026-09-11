import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Download,
  Filter,
  BookOpen,
  Award,
  GraduationCap,
  Users,
  Mail,
  Phone,
  Clock,
  LayoutGrid,
  List,
  MoreHorizontal,
  Eye,
  Trash2,
  X,
  Building2,
  Calendar,
  Sparkles,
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

export interface FacultyCourse {
  code: string;
  title: string;
  schedule: string;
  room: string;
}

export interface FacultyMember {
  id: string;
  name: string;
  title: 'Professor' | 'Associate Professor' | 'Assistant Professor' | 'Lecturer' | 'Adjunct Professor';
  department: string;
  email: string;
  phone: string;
  office: string;
  officeHours: string;
  status: 'Active' | 'On Sabbatical' | 'Department Chair';
  coursesTaught: FacultyCourse[];
  adviseesCount: number;
  researchFocus: string;
  joinedYear: number;
}

const initialFaculty: FacultyMember[] = [
  {
    id: 'FAC001',
    name: 'Dr. Sarah Chen',
    title: 'Professor',
    department: 'Computer Science',
    email: 's.chen@academia.edu',
    phone: '+1 (555) 019-2831',
    office: 'Turing Hall 402',
    officeHours: 'Mon & Wed 14:00 - 16:00',
    status: 'Department Chair',
    coursesTaught: [
      { code: 'CS101', title: 'Intro to Computer Science', schedule: 'MWF 10:00 - 11:00', room: 'Lecture Hall A' },
      { code: 'CS405', title: 'Machine Learning & Systems', schedule: 'TTh 13:30 - 15:00', room: 'Tech Lab 204' },
    ],
    adviseesCount: 24,
    researchFocus: 'Distributed Systems & Compilers',
    joinedYear: 2014,
  },
  {
    id: 'FAC002',
    name: 'Prof. Michael Rodriguez',
    title: 'Associate Professor',
    department: 'Mathematics',
    email: 'm.rodriguez@academia.edu',
    phone: '+1 (555) 014-9982',
    office: 'Euler Annex 204',
    officeHours: 'Tue & Thu 10:00 - 12:00',
    status: 'Active',
    coursesTaught: [
      { code: 'MATH201', title: 'Calculus II', schedule: 'MWF 09:00 - 10:00', room: 'Math Hall 101' },
      { code: 'MATH304', title: 'Abstract Algebra', schedule: 'TTh 11:00 - 12:30', room: 'Math Hall 203' },
    ],
    adviseesCount: 18,
    researchFocus: 'Algebraic Geometry & Topology',
    joinedYear: 2018,
  },
  {
    id: 'FAC003',
    name: 'Dr. Emily Watson',
    title: 'Assistant Professor',
    department: 'Physics',
    email: 'e.watson@academia.edu',
    phone: '+1 (555) 012-4439',
    office: 'Fermi Lab 101',
    officeHours: 'Wed & Fri 13:00 - 15:00',
    status: 'Active',
    coursesTaught: [
      { code: 'PHYS101', title: 'General Physics I', schedule: 'MWF 11:00 - 12:00', room: 'Fermi Aud 1' },
      { code: 'PHYS302', title: 'Quantum Mechanics', schedule: 'TTh 14:00 - 15:30', room: 'Fermi Lab 3' },
    ],
    adviseesCount: 14,
    researchFocus: 'Quantum Condensed Matter',
    joinedYear: 2021,
  },
  {
    id: 'FAC004',
    name: 'Prof. James Smith',
    title: 'Professor',
    department: 'Electrical Engineering',
    email: 'j.smith@academia.edu',
    phone: '+1 (555) 018-7711',
    office: 'Tesla Center 309',
    officeHours: 'Mon & Fri 15:00 - 17:00',
    status: 'Department Chair',
    coursesTaught: [
      { code: 'EE201', title: 'Circuits and Systems', schedule: 'MWF 08:30 - 09:30', room: 'Tesla Wing 105' },
      { code: 'EE410', title: 'Embedded Microcontrollers', schedule: 'TTh 09:30 - 11:00', room: 'Robotics Lab' },
    ],
    adviseesCount: 22,
    researchFocus: 'Low-Power VLSI & Robotics',
    joinedYear: 2011,
  },
  {
    id: 'FAC005',
    name: 'Dr. Linda Johnson',
    title: 'Associate Professor',
    department: 'Business & Economics',
    email: 'l.johnson@academia.edu',
    phone: '+1 (555) 015-3344',
    office: 'Smith Hall 512',
    officeHours: 'Tue 13:00 - 16:00',
    status: 'Active',
    coursesTaught: [
      { code: 'BUS301', title: 'Principles of Management', schedule: 'MWF 13:00 - 14:00', room: 'Executive Hall' },
      { code: 'ECON202', title: 'Macroeconomic Analysis', schedule: 'TTh 15:30 - 17:00', room: 'Smith Hall 202' },
    ],
    adviseesCount: 20,
    researchFocus: 'Organizational Dynamics & Markets',
    joinedYear: 2017,
  },
  {
    id: 'FAC006',
    name: 'Dr. Robert Lee',
    title: 'Assistant Professor',
    department: 'Computer Science',
    email: 'r.lee@academia.edu',
    phone: '+1 (555) 019-1122',
    office: 'Turing Hall 408',
    officeHours: 'Mon & Thu 11:00 - 13:00',
    status: 'Active',
    coursesTaught: [
      { code: 'CS202', title: 'Data Structures & Algorithms', schedule: 'MWF 14:00 - 15:00', room: 'Lecture Hall B' },
      { code: 'CS315', title: 'Database Systems', schedule: 'TTh 10:00 - 11:30', room: 'Tech Lab 102' },
    ],
    adviseesCount: 16,
    researchFocus: 'Cloud Databases & Indexing',
    joinedYear: 2022,
  },
  {
    id: 'FAC007',
    name: 'Prof. Clara Oswald',
    title: 'Professor',
    department: 'Chemistry',
    email: 'c.oswald@academia.edu',
    phone: '+1 (555) 017-6644',
    office: 'Curie Complex 210',
    officeHours: 'Wed 10:00 - 13:00',
    status: 'On Sabbatical',
    coursesTaught: [
      { code: 'CHEM301', title: 'Organic Chemistry II', schedule: 'MWF 10:00 - 11:00', room: 'Curie Lab 105' },
    ],
    adviseesCount: 19,
    researchFocus: 'Bio-Organic Synthesis',
    joinedYear: 2015,
  },
  {
    id: 'FAC008',
    name: 'Dr. David Kim',
    title: 'Associate Professor',
    department: 'Data Science',
    email: 'd.kim@academia.edu',
    phone: '+1 (555) 013-8833',
    office: 'Shannon Center 304',
    officeHours: 'Tue & Thu 14:00 - 16:00',
    status: 'Active',
    coursesTaught: [
      { code: 'DS201', title: 'Statistical Modeling', schedule: 'MWF 11:00 - 12:00', room: 'Shannon Lab 2' },
      { code: 'DS305', title: 'Data Visualization & Ethics', schedule: 'TTh 13:00 - 14:30', room: 'Lecture Hall C' },
    ],
    adviseesCount: 21,
    researchFocus: 'High-Dimensional Statistics',
    joinedYear: 2019,
  },
  {
    id: 'FAC009',
    name: 'Prof. Arthur Pendelton',
    title: 'Lecturer',
    department: 'Biology',
    email: 'a.pendelton@academia.edu',
    phone: '+1 (555) 016-5599',
    office: 'Darwin Hall 118',
    officeHours: 'Mon & Wed 09:00 - 11:00',
    status: 'Active',
    coursesTaught: [
      { code: 'BIO101', title: 'General Biology', schedule: 'MWF 09:00 - 10:00', room: 'Darwin Aud 1' },
      { code: 'BIO204', title: 'Genetics Lab', schedule: 'Fri 13:00 - 16:00', room: 'BioLab 3' },
    ],
    adviseesCount: 12,
    researchFocus: 'Cellular Genomics',
    joinedYear: 2023,
  },
  {
    id: 'FAC010',
    name: 'Dr. Helena Vance',
    title: 'Professor',
    department: 'Mathematics',
    email: 'h.vance@academia.edu',
    phone: '+1 (555) 011-7722',
    office: 'Euler Annex 310',
    officeHours: 'Thu 13:00 - 16:00',
    status: 'Department Chair',
    coursesTaught: [
      { code: 'MATH302', title: 'Differential Equations', schedule: 'MWF 12:00 - 13:00', room: 'Math Hall 201' },
      { code: 'MATH405', title: 'Numerical Analysis', schedule: 'TTh 10:30 - 12:00', room: 'Math Lab 4' },
    ],
    adviseesCount: 25,
    researchFocus: 'Applied PDEs & Computational Fluids',
    joinedYear: 2013,
  },
];

const deptColors: Record<string, { bg: string; text: string; border: string }> = {
  'Computer Science': { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/25' },
  'Mathematics': { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/25' },
  'Physics': { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/25' },
  'Electrical Engineering': { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/25' },
  'Business & Economics': { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/25' },
  'Chemistry': { bg: 'bg-pink-500/10', text: 'text-pink-400', border: 'border-pink-500/25' },
  'Biology': { bg: 'bg-teal-500/10', text: 'text-teal-400', border: 'border-teal-500/25' },
  'Data Science': { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/25' },
};

export default function Faculty() {
  const [facultyList, setFacultyList] = useState<FacultyMember[]>(initialFaculty);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [selectedTitle, setSelectedTitle] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedFacultyForView, setSelectedFacultyForView] = useState<FacultyMember | null>(null);

  // Add Faculty Form State
  const [formData, setFormData] = useState({
    name: '',
    title: 'Assistant Professor' as FacultyMember['title'],
    department: 'Computer Science',
    email: '',
    phone: '',
    office: '',
    officeHours: '',
    status: 'Active' as FacultyMember['status'],
    researchFocus: '',
  });

  const availableDepts = useMemo(() => {
    return Array.from(new Set(facultyList.map((f) => f.department)));
  }, [facultyList]);

  const availableTitles = useMemo(() => {
    return Array.from(new Set(facultyList.map((f) => f.title)));
  }, [facultyList]);

  const filteredFaculty = useMemo(() => {
    return facultyList.filter((member) => {
      const matchesSearch =
        member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.office.toLowerCase().includes(searchTerm.toLowerCase()) ||
        member.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDept = selectedDept === 'All' || member.department === selectedDept;
      const matchesTitle = selectedTitle === 'All' || member.title === selectedTitle;
      const matchesStatus = selectedStatus === 'All' || member.status === selectedStatus;

      return matchesSearch && matchesDept && matchesTitle && matchesStatus;
    });
  }, [facultyList, searchTerm, selectedDept, selectedTitle, selectedStatus]);

  // Aggregate Stats
  const stats = useMemo(() => {
    const total = 142; // Institutional count
    const displayed = facultyList.length;
    const fullProfs = facultyList.filter((f) => f.title === 'Professor').length;
    const chairs = facultyList.filter((f) => f.status === 'Department Chair').length;
    const totalDepts = new Set(facultyList.map((f) => f.department)).size;
    return { total, displayed, fullProfs, chairs, totalDepts };
  }, [facultyList]);

  const handleAddFacultySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) return;

    const newId = `FAC0${String(facultyList.length + 1).padStart(2, '0')}`;
    const newMember: FacultyMember = {
      id: newId,
      name: formData.name.trim(),
      title: formData.title,
      department: formData.department,
      email: formData.email.trim(),
      phone: formData.phone.trim() || '+1 (555) 010-0000',
      office: formData.office.trim() || 'Academic Hall 100',
      officeHours: formData.officeHours.trim() || 'By Appointment',
      status: formData.status,
      coursesTaught: [
        { code: 'GEN101', title: 'Introductory Academic Seminar', schedule: 'MWF 10:00 - 11:00', room: 'Hall A' },
      ],
      adviseesCount: 15,
      researchFocus: formData.researchFocus.trim() || 'General Academic Studies',
      joinedYear: 2026,
    };

    setFacultyList([newMember, ...facultyList]);
    setIsAddModalOpen(false);
    setFormData({
      name: '',
      title: 'Assistant Professor',
      department: 'Computer Science',
      email: '',
      phone: '',
      office: '',
      officeHours: '',
      status: 'Active',
      researchFocus: '',
    });
  };

  const handleDeleteFaculty = (id: string) => {
    setFacultyList(facultyList.filter((f) => f.id !== id));
  };

  const handleExportCSV = () => {
    const headers = ['ID', 'Name', 'Title', 'Department', 'Email', 'Phone', 'Office', 'Office Hours', 'Status', 'Advisees'];
    const rows = filteredFaculty.map((f) => [
      f.id,
      `"${f.name}"`,
      `"${f.title}"`,
      `"${f.department}"`,
      f.email,
      f.phone,
      `"${f.office}"`,
      `"${f.officeHours}"`,
      f.status,
      f.adviseesCount,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'faculty_directory_fall_2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedDept('All');
    setSelectedTitle('All');
    setSelectedStatus('All');
  };

  const hasActiveFilters = searchTerm !== '' || selectedDept !== 'All' || selectedTitle !== 'All' || selectedStatus !== 'All';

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
        title="Faculty & Teachers Directory"
        subtitle="Academic staff roster, department leadership, teaching assignments, and advising capacity across university faculties."
        badge="142 Academic Staff • Active Term"
        badgeVariant="violet"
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
              className="rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-600 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-violet-500 hover:via-indigo-500 hover:to-cyan-500 active:scale-95 transition-all cursor-pointer"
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
              <span>Add Faculty Member</span>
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
          label="Total Academic Staff"
          value="142 Faculty"
          icon={Users}
          trend="+6 this academic year"
          trendDirection="up"
          iconTheme="indigo"
          subtext="94 Full-Time • 48 Adjunct"
        />
        <MetricCard
          label="Full Professors & Chairs"
          value={`${stats.fullProfs + 44} Tenured`}
          icon={Award}
          trend="34% of Faculty Roster"
          trendDirection="up"
          iconTheme="emerald"
          subtext="14 Department Chairs"
        />
        <MetricCard
          label="Active Departments"
          value={`${stats.totalDepts + 6} Programs`}
          icon={BookOpen}
          trend="All faculties active"
          trendDirection="neutral"
          iconTheme="cyan"
          subtext="STEM, Business & Humanities"
        />
        <MetricCard
          label="Student-Faculty Ratio"
          value="18:1 Ratio"
          icon={GraduationCap}
          trend="Optimal bandwidth"
          trendDirection="up"
          iconTheme="violet"
          subtext="Avg. 3.2 courses per term"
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
        {/* Left: Search input + Department, Title & Status Dropdowns */}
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
          {/* Search input with fixed 360px max-width */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '360px',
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
              placeholder="Search faculty, title, department, office..."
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

          {/* Department Select */}
          <div
            style={{
              position: 'relative',
              height: '40px',
              boxSizing: 'border-box',
            }}
          >
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer shadow-inner"
              style={{
                height: '40px',
                padding: '0 14px',
                boxSizing: 'border-box',
                lineHeight: 1,
              }}
            >
              <option value="All">All Departments</option>
              {availableDepts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {/* Title Select */}
          <div
            style={{
              position: 'relative',
              height: '40px',
              boxSizing: 'border-box',
            }}
          >
            <select
              value={selectedTitle}
              onChange={(e) => setSelectedTitle(e.target.value)}
              className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer shadow-inner"
              style={{
                height: '40px',
                padding: '0 14px',
                boxSizing: 'border-box',
                lineHeight: 1,
              }}
            >
              <option value="All">All Academic Ranks</option>
              {availableTitles.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          {/* Status Select */}
          <div
            style={{
              position: 'relative',
              height: '40px',
              boxSizing: 'border-box',
            }}
          >
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer shadow-inner"
              style={{
                height: '40px',
                padding: '0 14px',
                boxSizing: 'border-box',
                lineHeight: 1,
              }}
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Department Chair">Department Chair</option>
              <option value="On Sabbatical">On Sabbatical</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-xs text-indigo-400 hover:text-indigo-300 underline font-medium cursor-pointer transition-colors"
              style={{
                height: '40px',
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0 8px',
                boxSizing: 'border-box',
              }}
            >
              Reset Filters
            </button>
          )}
        </div>

        {/* Right: View Mode Toggle & Total Counter */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            boxSizing: 'border-box',
          }}
        >
          <span className="text-xs text-slate-400 font-medium">
            Showing <strong className="text-white">{filteredFaculty.length}</strong> of{' '}
            <strong className="text-white">{facultyList.length}</strong> faculty
          </span>

          <div
            className="rounded-xl border border-slate-700 bg-[#121A2C]"
            style={{
              height: '38px',
              padding: '3px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              boxSizing: 'border-box',
            }}
          >
            <button
              onClick={() => setViewMode('grid')}
              className={`rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
              style={{
                height: '30px',
                padding: '0 12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                boxSizing: 'border-box',
                lineHeight: 1,
              }}
              title="Cards Grid View"
            >
              <LayoutGrid style={{ width: '13px', height: '13px' }} />
              <span>Grid</span>
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
              style={{
                height: '30px',
                padding: '0 12px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                boxSizing: 'border-box',
                lineHeight: 1,
              }}
              title="Directory Table View"
            >
              <List style={{ width: '13px', height: '13px' }} />
              <span>Table</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. Faculty Display Section (Grid or Table) */}
      {filteredFaculty.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed border-slate-800 bg-[#0E1526]/50 text-center"
          style={{
            width: '100%',
            padding: '60px 24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
            boxSizing: 'border-box',
          }}
        >
          <div
            className="rounded-full bg-slate-800/60 border border-slate-700 text-slate-400"
            style={{
              width: '54px',
              height: '54px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Filter style={{ width: '22px', height: '22px' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <h3 className="text-base font-bold text-white">No Faculty Members Found</h3>
            <p className="text-xs text-slate-400 max-w-sm">
              We couldn't find any academic staff matching your search criteria. Try modifying your department or title filters.
            </p>
          </div>
          <button
            onClick={clearFilters}
            className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-xs font-semibold text-indigo-400 hover:bg-indigo-500/20 transition-all cursor-pointer"
            style={{
              height: '36px',
              padding: '0 16px',
              boxSizing: 'border-box',
              display: 'inline-flex',
              alignItems: 'center',
            }}
          >
            Clear All Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        /* GRID VIEW */
        <div
          style={{
            width: '100%',
            minWidth: 0,
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))',
            gap: '20px',
            boxSizing: 'border-box',
          }}
        >
          {filteredFaculty.map((member) => {
            const deptStyle = deptColors[member.department] || {
              bg: 'bg-slate-500/10',
              text: 'text-slate-300',
              border: 'border-slate-500/25',
            };
            const initials = member.name
              .split(' ')
              .filter((n) => !n.includes('.'))
              .map((n) => n[0])
              .join('');

            return (
              <div
                key={member.id}
                className="rounded-2xl border border-slate-800/80 bg-[#0E1526]/90 backdrop-blur-md shadow-md hover:border-slate-700/90 hover:shadow-xl transition-all duration-200 group"
                style={{
                  minHeight: '340px',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '20px',
                  boxSizing: 'border-box',
                }}
              >
                {/* Upper Section: Avatar, Name, Title, Status & Actions */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      justifyContent: 'space-between',
                      gap: '12px',
                      boxSizing: 'border-box',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0, flex: 1 }}>
                      <Avatar
                        className="border border-slate-700/80 shadow-md ring-2 ring-indigo-500/20 group-hover:ring-indigo-500/40 transition-all"
                        style={{
                          width: '52px',
                          height: '52px',
                          flexShrink: 0,
                        }}
                      >
                        <AvatarFallback className="bg-gradient-to-br from-indigo-900/60 to-slate-900 text-indigo-300 font-bold text-sm">
                          {initials}
                        </AvatarFallback>
                      </Avatar>

                      <div style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                        <h3
                          onClick={() => setSelectedFacultyForView(member)}
                          className="font-bold text-sm text-white group-hover:text-indigo-400 transition-colors truncate cursor-pointer"
                          title={member.name}
                        >
                          {member.name}
                        </h3>
                        <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wide truncate">
                          {member.title}
                        </p>
                        <span
                          className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border w-fit mt-0.5 ${deptStyle.bg} ${deptStyle.text} ${deptStyle.border}`}
                          style={{ lineHeight: 1.2 }}
                        >
                          {member.department}
                        </span>
                      </div>
                    </div>

                    {/* Actions dropdown */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          className="rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer outline-none"
                          style={{
                            width: '32px',
                            height: '32px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxSizing: 'border-box',
                          }}
                        >
                          <MoreHorizontal style={{ width: '16px', height: '16px' }} />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="w-48 bg-[#0E1526] border-slate-800 text-slate-200"
                        >
                          <DropdownMenuLabel className="text-[11px] text-slate-400 uppercase">
                            Faculty Actions
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator className="bg-slate-800" />
                          <DropdownMenuItem
                            onClick={() => setSelectedFacultyForView(member)}
                            className="text-xs cursor-pointer hover:bg-slate-800/80"
                          >
                            <Eye className="mr-2 h-3.5 w-3.5 text-indigo-400" /> View Full Profile
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => (window.location.href = `mailto:${member.email}`)}
                            className="text-xs cursor-pointer hover:bg-slate-800/80"
                          >
                            <Mail className="mr-2 h-3.5 w-3.5 text-cyan-400" /> Send Email
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-slate-800" />
                          <DropdownMenuItem
                            onClick={() => handleDeleteFaculty(member.id)}
                            className="text-xs cursor-pointer text-rose-400 hover:bg-rose-500/10"
                          >
                            <Trash2 className="mr-2 h-3.5 w-3.5" /> Remove from Directory
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {/* Status Indicator pill */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <StatusIndicator
                      status={
                        member.status === 'Active'
                          ? 'active'
                          : member.status === 'Department Chair'
                          ? 'completed'
                          : 'scheduled'
                      }
                      label={member.status}
                      size="sm"
                    />
                    <span className="text-[11px] text-slate-400">
                      Since <strong className="text-slate-300">{member.joinedYear}</strong>
                    </span>
                  </div>

                  {/* Contact & Location Details */}
                  <div
                    className="rounded-xl border border-white/5 bg-[#121A2C]/60"
                    style={{
                      padding: '12px 14px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      boxSizing: 'border-box',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Building2
                        className="text-slate-400 shrink-0"
                        style={{ width: '14px', height: '14px' }}
                      />
                      <span className="text-xs text-slate-300 font-medium truncate">
                        Office: <span className="text-white font-semibold">{member.office}</span>
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Clock
                        className="text-slate-400 shrink-0"
                        style={{ width: '14px', height: '14px' }}
                      />
                      <span className="text-xs text-slate-300 font-medium truncate">
                        Hours: <span className="text-slate-200">{member.officeHours}</span>
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Phone
                        className="text-slate-400 shrink-0"
                        style={{ width: '14px', height: '14px' }}
                      />
                      <span className="text-xs text-slate-300 font-medium truncate">
                        {member.phone}
                      </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <Mail
                        className="text-slate-400 shrink-0"
                        style={{ width: '14px', height: '14px' }}
                      />
                      <a
                        href={`mailto:${member.email}`}
                        className="text-xs text-indigo-400 hover:underline truncate"
                      >
                        {member.email}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Lower Section: Teaching Load, Advisees & Action Buttons */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', boxSizing: 'border-box' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      paddingTop: '12px',
                      borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                      boxSizing: 'border-box',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <BookOpen className="text-cyan-400" style={{ width: '13px', height: '13px' }} />
                      <span className="text-xs text-slate-300 font-medium">
                        <strong className="text-white">{member.coursesTaught.length}</strong> Courses
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <GraduationCap className="text-indigo-400" style={{ width: '14px', height: '14px' }} />
                      <span className="text-xs text-slate-300 font-medium">
                        <strong className="text-white">{member.adviseesCount}</strong> Advisees
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '10px',
                      boxSizing: 'border-box',
                    }}
                  >
                    <button
                      onClick={() => setSelectedFacultyForView(member)}
                      className="rounded-xl border border-slate-700 bg-slate-800/80 text-xs font-semibold text-slate-200 hover:bg-slate-700/80 hover:text-white transition-all cursor-pointer shadow-sm"
                      style={{
                        height: '36px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        boxSizing: 'border-box',
                        lineHeight: 1,
                      }}
                    >
                      <Eye style={{ width: '13px', height: '13px' }} className="text-indigo-400" />
                      <span>Profile</span>
                    </button>

                    <a
                      href={`mailto:${member.email}`}
                      className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-xs font-semibold text-indigo-300 hover:bg-indigo-500/20 hover:text-white transition-all cursor-pointer shadow-sm"
                      style={{
                        height: '36px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        boxSizing: 'border-box',
                        lineHeight: 1,
                      }}
                    >
                      <Mail style={{ width: '13px', height: '13px' }} />
                      <span>Contact</span>
                    </a>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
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
                minWidth: '1050px',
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
                  <th style={{ width: '280px', padding: '0 20px', boxSizing: 'border-box' }}>
                    Faculty Member
                  </th>
                  <th style={{ width: '210px', padding: '0 16px', boxSizing: 'border-box' }}>
                    Department & Rank
                  </th>
                  <th style={{ width: '220px', padding: '0 16px', boxSizing: 'border-box' }}>
                    Office & Schedule
                  </th>
                  <th style={{ width: '160px', padding: '0 16px', boxSizing: 'border-box' }}>
                    Teaching Load
                  </th>
                  <th style={{ width: '140px', padding: '0 16px', boxSizing: 'border-box' }}>
                    Status
                  </th>
                  <th
                    style={{
                      width: '100px',
                      padding: '0 20px',
                      boxSizing: 'border-box',
                      textAlign: 'right',
                    }}
                  >
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredFaculty.map((member) => {
                  const deptStyle = deptColors[member.department] || {
                    bg: 'bg-slate-500/10',
                    text: 'text-slate-300',
                    border: 'border-slate-500/25',
                  };
                  const initials = member.name
                    .split(' ')
                    .filter((n) => !n.includes('.'))
                    .map((n) => n[0])
                    .join('');

                  return (
                    <tr
                      key={member.id}
                      className="border-b border-slate-800/50 hover:bg-white/[0.02] transition-colors"
                      style={{ height: '68px', boxSizing: 'border-box' }}
                    >
                      {/* Name & Avatar */}
                      <td style={{ width: '280px', padding: '0 20px', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <Avatar
                            style={{
                              width: '38px',
                              height: '38px',
                              flexShrink: 0,
                            }}
                            className="border border-slate-700 shadow-sm"
                          >
                            <AvatarFallback className="bg-indigo-900/40 text-indigo-300 font-bold text-xs">
                              {initials}
                            </AvatarFallback>
                          </Avatar>
                          <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                            <span
                              onClick={() => setSelectedFacultyForView(member)}
                              className="font-bold text-xs text-white hover:text-indigo-400 cursor-pointer truncate"
                            >
                              {member.name}
                            </span>
                            <span className="text-[11px] text-slate-400 truncate">{member.email}</span>
                          </div>
                        </div>
                      </td>

                      {/* Department & Rank */}
                      <td style={{ width: '210px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border w-fit ${deptStyle.bg} ${deptStyle.text} ${deptStyle.border}`}
                          >
                            {member.department}
                          </span>
                          <span className="text-[11px] text-slate-300 font-medium truncate">
                            {member.title}
                          </span>
                        </div>
                      </td>

                      {/* Office & Hours */}
                      <td style={{ width: '220px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span className="text-xs font-semibold text-slate-200 truncate">
                            {member.office}
                          </span>
                          <span className="text-[11px] text-slate-400 truncate">
                            {member.officeHours}
                          </span>
                        </div>
                      </td>

                      {/* Teaching Load & Advisees */}
                      <td style={{ width: '160px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span className="text-xs font-semibold text-cyan-300">
                            {member.coursesTaught.length} Courses Active
                          </span>
                          <span className="text-[11px] text-slate-400">
                            {member.adviseesCount} Advisees
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td style={{ width: '140px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <StatusIndicator
                          status={
                            member.status === 'Active'
                              ? 'active'
                              : member.status === 'Department Chair'
                              ? 'completed'
                              : 'scheduled'
                          }
                          label={member.status}
                          size="sm"
                        />
                      </td>

                      {/* Action Menu */}
                      <td
                        style={{
                          width: '100px',
                          padding: '0 20px',
                          boxSizing: 'border-box',
                          textAlign: 'right',
                        }}
                      >
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            className="rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer outline-none"
                            style={{
                              width: '32px',
                              height: '32px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              boxSizing: 'border-box',
                            }}
                          >
                            <MoreHorizontal style={{ width: '16px', height: '16px' }} />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="w-48 bg-[#0E1526] border-slate-800 text-slate-200"
                          >
                            <DropdownMenuItem
                              onClick={() => setSelectedFacultyForView(member)}
                              className="text-xs cursor-pointer hover:bg-slate-800/80"
                            >
                              <Eye className="mr-2 h-3.5 w-3.5 text-indigo-400" /> View Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => (window.location.href = `mailto:${member.email}`)}
                              className="text-xs cursor-pointer hover:bg-slate-800/80"
                            >
                              <Mail className="mr-2 h-3.5 w-3.5 text-cyan-400" /> Send Email
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-slate-800" />
                            <DropdownMenuItem
                              onClick={() => handleDeleteFaculty(member.id)}
                              className="text-xs cursor-pointer text-rose-400 hover:bg-rose-500/10"
                            >
                              <Trash2 className="mr-2 h-3.5 w-3.5" /> Remove
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Add Faculty Member Modal */}
      {isAddModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50,
            padding: '20px',
            boxSizing: 'border-box',
          }}
        >
          <div
            className="rounded-2xl border border-slate-700/80 bg-[#0E1526] text-white shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            style={{
              width: '100%',
              maxWidth: '580px',
              padding: '28px',
              display: 'flex',
              flexDirection: 'column',
              gap: '22px',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '16px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                boxSizing: 'border-box',
              }}
            >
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
                  <Users style={{ width: '18px', height: '18px' }} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Add New Faculty Member</h2>
                  <p className="text-xs text-slate-400">Register a new professor, lecturer, or department chair</p>
                </div>
              </div>

              <button
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                style={{
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X style={{ width: '18px', height: '18px' }} />
              </button>
            </div>

            <form
              onSubmit={handleAddFacultySubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">Full Name & Honorific *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g., Dr. Jane Austin"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  style={{ height: '40px', padding: '0 14px', boxSizing: 'border-box' }}
                />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '14px',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Academic Title *</label>
                  <select
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value as FacultyMember['title'] })
                    }
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                    style={{ height: '40px', padding: '0 14px', boxSizing: 'border-box' }}
                  >
                    <option value="Professor">Professor</option>
                    <option value="Associate Professor">Associate Professor</option>
                    <option value="Assistant Professor">Assistant Professor</option>
                    <option value="Lecturer">Lecturer</option>
                    <option value="Adjunct Professor">Adjunct Professor</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Department *</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                    style={{ height: '40px', padding: '0 14px', boxSizing: 'border-box' }}
                  >
                    {availableDepts.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '14px',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Institutional Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="j.austin@academia.edu"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                    style={{ height: '40px', padding: '0 14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Office Phone</label>
                  <input
                    type="text"
                    placeholder="+1 (555) 012-3456"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                    style={{ height: '40px', padding: '0 14px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '14px',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Office Room</label>
                  <input
                    type="text"
                    placeholder="Turing Hall 305"
                    value={formData.office}
                    onChange={(e) => setFormData({ ...formData, office: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                    style={{ height: '40px', padding: '0 14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value as FacultyMember['status'] })
                    }
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                    style={{ height: '40px', padding: '0 14px', boxSizing: 'border-box' }}
                  >
                    <option value="Active">Active</option>
                    <option value="Department Chair">Department Chair</option>
                    <option value="On Sabbatical">On Sabbatical</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">Office Hours</label>
                <input
                  type="text"
                  placeholder="e.g., Tue & Thu 14:00 - 16:00"
                  value={formData.officeHours}
                  onChange={(e) => setFormData({ ...formData, officeHours: e.target.value })}
                  className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                  style={{ height: '40px', padding: '0 14px', boxSizing: 'border-box' }}
                />
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  gap: '12px',
                  marginTop: '10px',
                  boxSizing: 'border-box',
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl border border-slate-700 bg-slate-800/70 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-all cursor-pointer"
                  style={{
                    height: '40px',
                    padding: '0 18px',
                    boxSizing: 'border-box',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-600 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-violet-500 hover:via-indigo-500 hover:to-cyan-500 active:scale-95 transition-all cursor-pointer"
                  style={{
                    height: '40px',
                    padding: '0 20px',
                    boxSizing: 'border-box',
                  }}
                >
                  Register Faculty
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Faculty Profile Details Modal */}
      {selectedFacultyForView && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 50,
            padding: '20px',
            boxSizing: 'border-box',
          }}
        >
          <div
            className="rounded-2xl border border-slate-700/80 bg-[#0E1526] text-white shadow-2xl animate-in fade-in zoom-in-95 duration-200"
            style={{
              width: '100%',
              maxWidth: '680px',
              maxHeight: '90vh',
              overflowY: 'auto',
              padding: '28px',
              display: 'flex',
              flexDirection: 'column',
              gap: '22px',
              boxSizing: 'border-box',
            }}
          >
            {/* Modal Header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                paddingBottom: '16px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <Avatar
                  className="border-2 border-indigo-500/40 shadow-lg"
                  style={{ width: '64px', height: '64px' }}
                >
                  <AvatarFallback className="bg-gradient-to-br from-indigo-900 to-slate-900 text-indigo-300 font-bold text-lg">
                    {selectedFacultyForView.name
                      .split(' ')
                      .filter((n) => !n.includes('.'))
                      .map((n) => n[0])
                      .join('')}
                  </AvatarFallback>
                </Avatar>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h2 className="text-lg font-bold text-white">{selectedFacultyForView.name}</h2>
                    <StatusIndicator
                      status={
                        selectedFacultyForView.status === 'Active'
                          ? 'active'
                          : selectedFacultyForView.status === 'Department Chair'
                          ? 'completed'
                          : 'scheduled'
                      }
                      label={selectedFacultyForView.status}
                      size="sm"
                    />
                  </div>
                  <p className="text-xs text-slate-400 font-medium">
                    {selectedFacultyForView.title} • {selectedFacultyForView.department}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Faculty ID: <span className="text-slate-300 font-mono">{selectedFacultyForView.id}</span> • Member since {selectedFacultyForView.joinedYear}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedFacultyForView(null)}
                className="rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                style={{
                  width: '32px',
                  height: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X style={{ width: '18px', height: '18px' }} />
              </button>
            </div>

            {/* Quick Metrics Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '12px',
                boxSizing: 'border-box',
              }}
            >
              <div
                className="rounded-xl border border-slate-800 bg-[#121A2C] p-3 text-center"
                style={{ boxSizing: 'border-box' }}
              >
                <p className="text-[10px] uppercase font-bold text-slate-400">Courses Assigned</p>
                <p className="text-lg font-extrabold text-cyan-400 mt-1">
                  {selectedFacultyForView.coursesTaught.length}
                </p>
              </div>
              <div
                className="rounded-xl border border-slate-800 bg-[#121A2C] p-3 text-center"
                style={{ boxSizing: 'border-box' }}
              >
                <p className="text-[10px] uppercase font-bold text-slate-400">Student Advisees</p>
                <p className="text-lg font-extrabold text-indigo-400 mt-1">
                  {selectedFacultyForView.adviseesCount}
                </p>
              </div>
              <div
                className="rounded-xl border border-slate-800 bg-[#121A2C] p-3 text-center"
                style={{ boxSizing: 'border-box' }}
              >
                <p className="text-[10px] uppercase font-bold text-slate-400">Service Tenure</p>
                <p className="text-lg font-extrabold text-emerald-400 mt-1">
                  {2026 - selectedFacultyForView.joinedYear} Yrs
                </p>
              </div>
            </div>

            {/* Teaching Schedule */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', boxSizing: 'border-box' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Calendar className="text-indigo-400" style={{ width: '15px', height: '15px' }} />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Current Term Teaching Schedule
                </h4>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', boxSizing: 'border-box' }}>
                {selectedFacultyForView.coursesTaught.map((course) => (
                  <div
                    key={course.code}
                    className="rounded-xl border border-slate-800/90 bg-[#121A2C]/80"
                    style={{
                      padding: '12px 16px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      boxSizing: 'border-box',
                    }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                          {course.code}
                        </span>
                        <span className="text-xs font-bold text-white">{course.title}</span>
                      </div>
                      <span className="text-[11px] text-slate-400">{course.schedule}</span>
                    </div>

                    <span className="text-xs font-semibold text-slate-300 bg-slate-800 px-2.5 py-1 rounded-lg border border-slate-700">
                      {course.room}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Office & Contact info */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', boxSizing: 'border-box' }}>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Contact & Office Details
              </h4>
              <div
                className="rounded-xl border border-slate-800 bg-[#121A2C]/60"
                style={{
                  padding: '14px',
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: '12px',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Office Location</span>
                  <span className="text-xs text-white font-medium">{selectedFacultyForView.office}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Office Hours</span>
                  <span className="text-xs text-white font-medium">{selectedFacultyForView.officeHours}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Email Address</span>
                  <a
                    href={`mailto:${selectedFacultyForView.email}`}
                    className="text-xs text-indigo-400 hover:underline truncate"
                  >
                    {selectedFacultyForView.email}
                  </a>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Direct Phone</span>
                  <span className="text-xs text-white font-medium">{selectedFacultyForView.phone}</span>
                </div>
              </div>
            </div>

            {/* Research & Specialization */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', boxSizing: 'border-box' }}>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Academic Specialization & Research
              </h4>
              <div
                className="rounded-xl border border-slate-800 bg-[#121A2C]/40 flex items-center gap-2.5"
                style={{ padding: '12px 14px', boxSizing: 'border-box' }}
              >
                <Sparkles className="text-amber-400 shrink-0" style={{ width: '16px', height: '16px' }} />
                <span className="text-xs text-slate-200">{selectedFacultyForView.researchFocus}</span>
              </div>
            </div>

            {/* Footer Buttons */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                gap: '12px',
                paddingTop: '16px',
                borderTop: '1px solid rgba(255, 255, 255, 0.08)',
                boxSizing: 'border-box',
              }}
            >
              <button
                onClick={() => setSelectedFacultyForView(null)}
                className="rounded-xl border border-slate-700 bg-slate-800/80 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-all cursor-pointer"
                style={{
                  height: '38px',
                  padding: '0 18px',
                  boxSizing: 'border-box',
                }}
              >
                Close
              </button>
              <a
                href={`mailto:${selectedFacultyForView.email}`}
                className="rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-600 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-violet-500 hover:via-indigo-500 hover:to-cyan-500 transition-all cursor-pointer"
                style={{
                  height: '38px',
                  padding: '0 20px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxSizing: 'border-box',
                }}
              >
                <Mail style={{ width: '14px', height: '14px' }} />
                <span>Send Direct Email</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
