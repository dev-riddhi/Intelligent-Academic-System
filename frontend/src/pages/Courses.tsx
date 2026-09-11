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
  Clock,
  LayoutGrid,
  List,
  MoreHorizontal,
  Eye,
  Trash2,
  X,
  Building2,
  FileText,
  Layers,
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

export interface Course {
  id: string; // e.g. "CS101"
  title: string;
  department: string;
  instructor: string;
  credits: number;
  enrolled: number;
  maxCapacity: number;
  schedule: string;
  room: string;
  status: 'Active' | 'Upcoming' | 'Full' | 'Completed';
  prerequisites: string[];
  description: string;
  term: string;
}

const initialCourses: Course[] = [
  {
    id: 'CS101',
    title: 'Introduction to Computer Science & Algorithms',
    department: 'Computer Science',
    instructor: 'Dr. Sarah Chen',
    credits: 3,
    enrolled: 142,
    maxCapacity: 150,
    schedule: 'MWF 10:00 - 11:15',
    room: 'Turing Hall 102',
    status: 'Active',
    prerequisites: ['None'],
    description: 'Foundational principles of algorithmic problem solving, computational complexity, memory representation, and software programming in high-level languages.',
    term: 'Fall Term 2026',
  },
  {
    id: 'MATH201',
    title: 'Calculus II: Analytic Geometry & Series',
    department: 'Mathematics',
    instructor: 'Prof. Michael Rodriguez',
    credits: 4,
    enrolled: 95,
    maxCapacity: 100,
    schedule: 'MWF 09:00 - 10:15',
    room: 'Euler Annex 101',
    status: 'Active',
    prerequisites: ['MATH101 Calculus I'],
    description: 'Integration techniques, applications of definite integrals, infinite sequences and series, parametric equations, and polar coordinates with applications.',
    term: 'Fall Term 2026',
  },
  {
    id: 'PHYS101',
    title: 'General Physics I: Classical Mechanics',
    department: 'Physics',
    instructor: 'Dr. Emily Watson',
    credits: 4,
    enrolled: 150,
    maxCapacity: 150,
    schedule: 'TTh 11:00 - 12:30',
    room: 'Fermi Aud 1',
    status: 'Full',
    prerequisites: ['MATH101 Calculus I'],
    description: 'Kinematics, Newton’s laws of motion, work and energy, conservation principles, rotational dynamics, gravitation, and harmonic oscillation.',
    term: 'Fall Term 2026',
  },
  {
    id: 'CS405',
    title: 'Machine Learning & High-Dimensional Systems',
    department: 'Computer Science',
    instructor: 'Dr. Sarah Chen',
    credits: 4,
    enrolled: 48,
    maxCapacity: 50,
    schedule: 'TTh 13:30 - 15:00',
    room: 'Tech Lab 204',
    status: 'Active',
    prerequisites: ['CS202 Data Structures', 'MATH201 Calculus II'],
    description: 'Supervised and unsupervised learning formulations, neural networks, gradient optimization, dimension reduction, and statistical inference.',
    term: 'Fall Term 2026',
  },
  {
    id: 'ENG102',
    title: 'Academic Writing & Rhetorical Analysis',
    department: 'Humanities',
    instructor: 'Prof. Clara Oswald',
    credits: 3,
    enrolled: 190,
    maxCapacity: 200,
    schedule: 'MWF 14:00 - 15:15',
    room: 'Liberal Arts 205',
    status: 'Active',
    prerequisites: ['ENG101'],
    description: 'Advanced critical argumentation, scholarly literature review, primary source attribution, and academic publishing conventions across disciplines.',
    term: 'Fall Term 2026',
  },
  {
    id: 'BUS301',
    title: 'Principles of Strategic Management',
    department: 'Business & Economics',
    instructor: 'Dr. Linda Johnson',
    credits: 3,
    enrolled: 0,
    maxCapacity: 60,
    schedule: 'MWF 13:00 - 14:15',
    room: 'Executive Hall',
    status: 'Upcoming',
    prerequisites: ['BUS101 Introduction to Business'],
    description: 'Organizational leadership strategies, operational planning, corporate financial evaluation, human resource dynamics, and global supply chains.',
    term: 'Fall Term 2026',
  },
  {
    id: 'DS201',
    title: 'Statistical Modeling & Data Visualization',
    department: 'Data Science',
    instructor: 'Dr. David Kim',
    credits: 3,
    enrolled: 72,
    maxCapacity: 80,
    schedule: 'MWF 11:30 - 12:45',
    room: 'Shannon Lab 2',
    status: 'Active',
    prerequisites: ['CS101 Intro to CS', 'MATH201 Calculus II'],
    description: 'Exploratory data analysis, multivariate probability distributions, linear regression, Markov processes, and communicative visualization pipelines.',
    term: 'Fall Term 2026',
  },
  {
    id: 'EE201',
    title: 'Electric Circuits, Signals & Systems',
    department: 'Electrical Engineering',
    instructor: 'Prof. James Smith',
    credits: 4,
    enrolled: 58,
    maxCapacity: 60,
    schedule: 'MWF 08:30 - 09:45',
    room: 'Tesla Wing 105',
    status: 'Active',
    prerequisites: ['PHYS101 Physics I', 'MATH201 Calculus II'],
    description: 'Circuit analysis theorems, operational amplifiers, transient response of first- and second-order RLC circuits, frequency response, and Laplace transforms.',
    term: 'Fall Term 2026',
  },
  {
    id: 'CHEM301',
    title: 'Organic Chemistry & Reaction Mechanisms',
    department: 'Chemistry',
    instructor: 'Prof. Clara Oswald',
    credits: 4,
    enrolled: 40,
    maxCapacity: 40,
    schedule: 'TTh 09:30 - 11:00',
    room: 'Curie Lab 105',
    status: 'Full',
    prerequisites: ['CHEM101 General Chemistry'],
    description: 'Structure, nomenclature, stereochemistry, and reactivity of aliphatic and aromatic compounds, substitution, elimination, and spectroscopic identification.',
    term: 'Fall Term 2026',
  },
  {
    id: 'BIO101',
    title: 'Cellular, Molecular & Evolutionary Biology',
    department: 'Biology',
    instructor: 'Prof. Arthur Pendelton',
    credits: 3,
    enrolled: 115,
    maxCapacity: 120,
    schedule: 'MWF 09:00 - 10:15',
    room: 'Darwin Aud 1',
    status: 'Active',
    prerequisites: ['None'],
    description: 'Cell structure and energetics, Mendelian and molecular genetics, gene expression, evolutionary theory, and phylogenetic biodiversity.',
    term: 'Fall Term 2026',
  },
  {
    id: 'MATH304',
    title: 'Abstract Algebra & Modern Group Theory',
    department: 'Mathematics',
    instructor: 'Prof. Michael Rodriguez',
    credits: 3,
    enrolled: 34,
    maxCapacity: 40,
    schedule: 'TTh 10:00 - 11:30',
    room: 'Euler Annex 203',
    status: 'Active',
    prerequisites: ['MATH201 Calculus II'],
    description: 'Groups, subgroups, cyclic groups, cosets, Lagrange’s theorem, homomorphisms, normal subgroups, quotient groups, and introduction to rings and fields.',
    term: 'Fall Term 2026',
  },
  {
    id: 'CS315',
    title: 'Database Systems Architecture & Design',
    department: 'Computer Science',
    instructor: 'Dr. Robert Lee',
    credits: 3,
    enrolled: 64,
    maxCapacity: 70,
    schedule: 'TTh 14:00 - 15:30',
    room: 'Tech Lab 102',
    status: 'Active',
    prerequisites: ['CS202 Data Structures'],
    description: 'Relational database systems, normalization, SQL, concurrency control, B+ tree indexing, transaction management, and modern distributed stores.',
    term: 'Fall Term 2026',
  },
];

const deptColors: Record<string, { bg: string; text: string; border: string }> = {
  'Computer Science': { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/25' },
  'Mathematics': { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/25' },
  'Physics': { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/25' },
  'Electrical Engineering': { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/25' },
  'Business & Economics': { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/25' },
  'Humanities': { bg: 'bg-orange-500/10', text: 'text-orange-400', border: 'border-orange-500/25' },
  'Chemistry': { bg: 'bg-pink-500/10', text: 'text-pink-400', border: 'border-pink-500/25' },
  'Biology': { bg: 'bg-teal-500/10', text: 'text-teal-400', border: 'border-teal-500/25' },
  'Data Science': { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/25' },
};

export default function Courses() {
  const [courses, setCourses] = useState<Course[]>(initialCourses);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [selectedCredits, setSelectedCredits] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedCourseForView, setSelectedCourseForView] = useState<Course | null>(null);

  // New Course Form State
  const [formData, setFormData] = useState({
    id: '',
    title: '',
    department: 'Computer Science',
    instructor: 'Dr. Sarah Chen',
    credits: '3',
    maxCapacity: '60',
    schedule: 'MWF 10:00 - 11:15',
    room: 'Turing Hall 101',
    status: 'Active' as Course['status'],
    prerequisites: 'None',
    description: '',
  });

  const availableDepts = useMemo(() => {
    return Array.from(new Set(courses.map((c) => c.department)));
  }, [courses]);

  const filteredCourses = useMemo(() => {
    return courses.filter((course) => {
      const matchesSearch =
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.instructor.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.room.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesDept = selectedDept === 'All' || course.department === selectedDept;
      const matchesCredits = selectedCredits === 'All' || course.credits.toString() === selectedCredits;
      const matchesStatus =
        selectedStatus === 'All'
          ? true
          : selectedStatus === 'Available'
          ? course.enrolled < course.maxCapacity
          : course.status === selectedStatus;

      return matchesSearch && matchesDept && matchesCredits && matchesStatus;
    });
  }, [courses, searchTerm, selectedDept, selectedCredits, selectedStatus]);

  // Aggregate Stats
  const stats = useMemo(() => {
    const totalCourses = 186; // Institutional catalog count
    const activeEnrolled = courses.reduce((acc, c) => acc + c.enrolled, 0);
    const totalCapacity = courses.reduce((acc, c) => acc + c.maxCapacity, 0);
    const fullCount = courses.filter((c) => c.enrolled >= c.maxCapacity).length;
    const avgClassSize = Math.round(activeEnrolled / (courses.filter((c) => c.enrolled > 0).length || 1));
    return { totalCourses, activeEnrolled, totalCapacity, fullCount, avgClassSize };
  }, [courses]);

  const handleAddCourseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.id.trim() || !formData.title.trim()) return;

    const newCourse: Course = {
      id: formData.id.trim().toUpperCase(),
      title: formData.title.trim(),
      department: formData.department,
      instructor: formData.instructor.trim() || 'Staff Faculty',
      credits: parseInt(formData.credits, 10) || 3,
      enrolled: 0,
      maxCapacity: parseInt(formData.maxCapacity, 10) || 60,
      schedule: formData.schedule.trim() || 'TBA',
      room: formData.room.trim() || 'Main Campus Hall',
      status: formData.status,
      prerequisites: formData.prerequisites.split(',').map((p) => p.trim()),
      description: formData.description.trim() || 'Standard collegiate curriculum and laboratory syllabus.',
      term: 'Fall Term 2026',
    };

    setCourses([newCourse, ...courses]);
    setIsAddModalOpen(false);
    setFormData({
      id: '',
      title: '',
      department: 'Computer Science',
      instructor: 'Dr. Sarah Chen',
      credits: '3',
      maxCapacity: '60',
      schedule: 'MWF 10:00 - 11:15',
      room: 'Turing Hall 101',
      status: 'Active',
      prerequisites: 'None',
      description: '',
    });
  };

  const handleDeleteCourse = (id: string) => {
    setCourses(courses.filter((c) => c.id !== id));
  };

  const handleExportCSV = () => {
    const headers = ['Course Code', 'Title', 'Department', 'Instructor', 'Credits', 'Enrolled', 'Capacity', 'Schedule', 'Room', 'Status'];
    const rows = filteredCourses.map((c) => [
      c.id,
      `"${c.title}"`,
      `"${c.department}"`,
      `"${c.instructor}"`,
      c.credits,
      c.enrolled,
      c.maxCapacity,
      `"${c.schedule}"`,
      `"${c.room}"`,
      c.status,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'courses_catalog_fall_2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearFilters = () => {
    setSearchTerm('');
    setSelectedDept('All');
    setSelectedCredits('All');
    setSelectedStatus('All');
  };

  const hasActiveFilters = searchTerm !== '' || selectedDept !== 'All' || selectedCredits !== 'All' || selectedStatus !== 'All';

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
        title="Courses & Curriculum"
        subtitle="Master course catalog, section capacities, prerequisite tracks, and departmental curriculum for Fall Term 2026."
        badge="186 Active Courses • Fall Term 2026"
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
              <span>Export Catalog</span>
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
              <span>Create Course</span>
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
          label="Active Course Offerings"
          value="186 Courses"
          icon={BookOpen}
          trend="+12 vs last term"
          trendDirection="up"
          iconTheme="indigo"
          subtext="Across 14 Academic Faculties"
        />
        <MetricCard
          label="Total Student Enrollment"
          value="4,820 Seats"
          icon={Users}
          trend="92.7% Overall Capacity"
          trendDirection="up"
          iconTheme="emerald"
          subtext={`${stats.activeEnrolled} Enrolled in Active Modules`}
        />
        <MetricCard
          label="Average Class Size"
          value={`${stats.avgClassSize} Students`}
          icon={GraduationCap}
          trend="Optimal Ratio"
          trendDirection="neutral"
          iconTheme="cyan"
          subtext="Range: 15 to 150 Students"
        />
        <MetricCard
          label="Full / Waitlisted Sections"
          value={`${stats.fullCount + 22} Sections`}
          icon={Award}
          trend="High Demand in CS & Chem"
          trendDirection="neutral"
          iconTheme="violet"
          subtext="Add/Drop closes in 10 days"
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
        {/* Left: Search input + Department, Credits & Availability Selects */}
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
              placeholder="Search course code, title, instructor, room..."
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

          {/* Credits Select */}
          <div
            style={{
              position: 'relative',
              height: '40px',
              boxSizing: 'border-box',
            }}
          >
            <select
              value={selectedCredits}
              onChange={(e) => setSelectedCredits(e.target.value)}
              className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer shadow-inner"
              style={{
                height: '40px',
                padding: '0 14px',
                boxSizing: 'border-box',
                lineHeight: 1,
              }}
            >
              <option value="All">All Credit Units</option>
              <option value="3">3 Credits</option>
              <option value="4">4 Credits</option>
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
              <option value="Available">Available Seats Only</option>
              <option value="Full">Full / Waitlisted</option>
              <option value="Upcoming">Upcoming</option>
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
            Showing <strong className="text-white">{filteredCourses.length}</strong> of{' '}
            <strong className="text-white">{courses.length}</strong> offerings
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
              title="Catalog Table View"
            >
              <List style={{ width: '13px', height: '13px' }} />
              <span>Table</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4. Courses Display Section (Grid or Table) */}
      {filteredCourses.length === 0 ? (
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
            <h3 className="text-base font-bold text-white">No Courses Found</h3>
            <p className="text-xs text-slate-400 max-w-sm">
              We couldn't find any course offerings matching your search criteria. Try modifying your department or status filters.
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
          {filteredCourses.map((course) => {
            const deptStyle = deptColors[course.department] || {
              bg: 'bg-slate-500/10',
              text: 'text-slate-300',
              border: 'border-slate-500/25',
            };
            const enrollmentPercentage = Math.round((course.enrolled / course.maxCapacity) * 100);
            const isFull = course.enrolled >= course.maxCapacity;

            return (
              <div
                key={course.id}
                className="rounded-2xl border border-slate-800/80 bg-[#0E1526]/90 backdrop-blur-md shadow-md hover:border-slate-700/90 hover:shadow-xl transition-all duration-200 group"
                style={{
                  minHeight: '350px',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '20px',
                  boxSizing: 'border-box',
                }}
              >
                {/* Upper Section: Code, Dept Badge, Title & Status */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', boxSizing: 'border-box' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                      boxSizing: 'border-box',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span className="font-mono text-xs font-bold text-indigo-300 bg-indigo-500/15 px-2.5 py-1 rounded-lg border border-indigo-500/30">
                        {course.id}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${deptStyle.bg} ${deptStyle.text} ${deptStyle.border}`}
                      >
                        {course.department}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <StatusIndicator
                        status={
                          course.status === 'Active'
                            ? 'active'
                            : course.status === 'Full'
                            ? 'error'
                            : 'pending'
                        }
                        label={course.status}
                        size="sm"
                      />

                      <DropdownMenu>
                        <DropdownMenuTrigger
                          className="rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer outline-none"
                          style={{
                            width: '28px',
                            height: '28px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxSizing: 'border-box',
                          }}
                        >
                          <MoreHorizontal style={{ width: '15px', height: '15px' }} />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="w-44 bg-[#0E1526] border-slate-800 text-slate-200"
                        >
                          <DropdownMenuLabel className="text-[11px] text-slate-400 uppercase">
                            Course Options
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator className="bg-slate-800" />
                          <DropdownMenuItem
                            onClick={() => setSelectedCourseForView(course)}
                            className="text-xs cursor-pointer hover:bg-slate-800/80"
                          >
                            <Eye className="mr-2 h-3.5 w-3.5 text-indigo-400" /> View Syllabus
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => setSelectedCourseForView(course)}
                            className="text-xs cursor-pointer hover:bg-slate-800/80"
                          >
                            <Users className="mr-2 h-3.5 w-3.5 text-cyan-400" /> View Roster ({course.enrolled})
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-slate-800" />
                          <DropdownMenuItem
                            onClick={() => handleDeleteCourse(course.id)}
                            className="text-xs cursor-pointer text-rose-400 hover:bg-rose-500/10"
                          >
                            <Trash2 className="mr-2 h-3.5 w-3.5" /> Remove Offering
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {/* Title & Instructor */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <h3
                      onClick={() => setSelectedCourseForView(course)}
                      className="font-bold text-sm text-white group-hover:text-indigo-400 transition-colors cursor-pointer line-clamp-2 leading-snug"
                      title={course.title}
                    >
                      {course.title}
                    </h3>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <GraduationCap className="text-slate-400 shrink-0" style={{ width: '14px', height: '14px' }} />
                      <span className="text-xs text-slate-300 font-medium truncate">
                        Instructor: <span className="text-white font-semibold">{course.instructor}</span>
                      </span>
                    </div>
                  </div>

                  {/* Schedule & Classroom Box */}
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
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Clock className="text-slate-400 shrink-0" style={{ width: '14px', height: '14px' }} />
                        <span className="text-xs text-slate-300 font-medium truncate">{course.schedule}</span>
                      </div>
                      <span className="text-[11px] font-semibold text-indigo-300 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20 shrink-0">
                        {course.credits} Credits
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Building2 className="text-slate-400 shrink-0" style={{ width: '14px', height: '14px' }} />
                      <span className="text-xs text-slate-300 font-medium truncate">
                        Room: <span className="text-slate-200">{course.room}</span>
                      </span>
                    </div>
                  </div>

                  {/* Capacity Progress Bar */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span className="text-[11px] font-semibold text-slate-400">
                        Seats Enrolled: <strong className="text-white">{course.enrolled}</strong> / {course.maxCapacity}
                      </span>
                      <span
                        className={`text-[11px] font-bold ${
                          isFull ? 'text-rose-400' : enrollmentPercentage > 85 ? 'text-amber-400' : 'text-emerald-400'
                        }`}
                      >
                        {isFull ? 'Section Full' : `${enrollmentPercentage}% Filled`}
                      </span>
                    </div>

                    <div
                      className="rounded-full bg-slate-800/80 overflow-hidden border border-slate-700/50"
                      style={{
                        width: '100%',
                        height: '6px',
                        boxSizing: 'border-box',
                      }}
                    >
                      <div
                        className={`transition-all duration-300 rounded-full ${
                          isFull
                            ? 'bg-rose-500'
                            : enrollmentPercentage > 85
                            ? 'bg-amber-500'
                            : 'bg-gradient-to-r from-indigo-500 to-cyan-500'
                        }`}
                        style={{
                          width: `${Math.min(enrollmentPercentage, 100)}%`,
                          height: '100%',
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Lower Section: Action Buttons */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '10px',
                    paddingTop: '12px',
                    borderTop: '1px solid rgba(255, 255, 255, 0.06)',
                    boxSizing: 'border-box',
                  }}
                >
                  <button
                    onClick={() => setSelectedCourseForView(course)}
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
                    <span>Syllabus</span>
                  </button>

                  <button
                    onClick={() => setSelectedCourseForView(course)}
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
                    <Users style={{ width: '13px', height: '13px' }} />
                    <span>Roster</span>
                  </button>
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
                minWidth: '1080px',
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
                    Course Code & Title
                  </th>
                  <th style={{ width: '190px', padding: '0 16px', boxSizing: 'border-box' }}>
                    Department & Credits
                  </th>
                  <th style={{ width: '200px', padding: '0 16px', boxSizing: 'border-box' }}>
                    Instructor
                  </th>
                  <th style={{ width: '210px', padding: '0 16px', boxSizing: 'border-box' }}>
                    Schedule & Location
                  </th>
                  <th style={{ width: '180px', padding: '0 16px', boxSizing: 'border-box' }}>
                    Seat Capacity
                  </th>
                  <th style={{ width: '130px', padding: '0 16px', boxSizing: 'border-box' }}>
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
                {filteredCourses.map((course) => {
                  const deptStyle = deptColors[course.department] || {
                    bg: 'bg-slate-500/10',
                    text: 'text-slate-300',
                    border: 'border-slate-500/25',
                  };
                  const enrollmentPercentage = Math.round((course.enrolled / course.maxCapacity) * 100);
                  const isFull = course.enrolled >= course.maxCapacity;

                  return (
                    <tr
                      key={course.id}
                      className="border-b border-slate-800/50 hover:bg-white/[0.02] transition-colors"
                      style={{ height: '68px', boxSizing: 'border-box' }}
                    >
                      {/* Code & Title */}
                      <td style={{ width: '280px', padding: '0 20px', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: 0 }}>
                          <span
                            onClick={() => setSelectedCourseForView(course)}
                            className="font-mono text-xs font-bold text-indigo-400 hover:text-indigo-300 cursor-pointer w-fit"
                          >
                            {course.id}
                          </span>
                          <span
                            onClick={() => setSelectedCourseForView(course)}
                            className="font-bold text-xs text-white hover:text-indigo-300 cursor-pointer truncate"
                            title={course.title}
                          >
                            {course.title}
                          </span>
                        </div>
                      </td>

                      {/* Department & Credits */}
                      <td style={{ width: '190px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border w-fit ${deptStyle.bg} ${deptStyle.text} ${deptStyle.border}`}
                          >
                            {course.department}
                          </span>
                          <span className="text-[11px] text-slate-300 font-medium">
                            {course.credits} Academic Credits
                          </span>
                        </div>
                      </td>

                      {/* Instructor */}
                      <td style={{ width: '200px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <Avatar
                            style={{
                              width: '32px',
                              height: '32px',
                              flexShrink: 0,
                            }}
                            className="border border-slate-700"
                          >
                            <AvatarFallback className="bg-indigo-950 text-indigo-300 font-bold text-xs">
                              {course.instructor
                                .split(' ')
                                .filter((n) => !n.includes('.'))
                                .map((n) => n[0])
                                .join('')}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs text-white font-medium truncate">{course.instructor}</span>
                        </div>
                      </td>

                      {/* Schedule & Room */}
                      <td style={{ width: '210px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span className="text-xs font-semibold text-slate-200 truncate">{course.schedule}</span>
                          <span className="text-[11px] text-slate-400 truncate">{course.room}</span>
                        </div>
                      </td>

                      {/* Capacity Progress */}
                      <td style={{ width: '180px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span className="text-xs font-bold text-white">
                              {course.enrolled} / {course.maxCapacity}
                            </span>
                            <span
                              className={`text-[10px] font-bold ${
                                isFull ? 'text-rose-400' : 'text-slate-400'
                              }`}
                            >
                              {enrollmentPercentage}%
                            </span>
                          </div>
                          <div
                            className="rounded-full bg-slate-800 overflow-hidden"
                            style={{ width: '100%', height: '5px' }}
                          >
                            <div
                              className={`h-full rounded-full ${
                                isFull ? 'bg-rose-500' : 'bg-indigo-500'
                              }`}
                              style={{ width: `${Math.min(enrollmentPercentage, 100)}%` }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Status */}
                      <td style={{ width: '130px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <StatusIndicator
                          status={
                            course.status === 'Active'
                              ? 'active'
                              : course.status === 'Full'
                              ? 'error'
                              : 'pending'
                          }
                          label={course.status}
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
                            className="w-44 bg-[#0E1526] border-slate-800 text-slate-200"
                          >
                            <DropdownMenuItem
                              onClick={() => setSelectedCourseForView(course)}
                              className="text-xs cursor-pointer hover:bg-slate-800/80"
                            >
                              <Eye className="mr-2 h-3.5 w-3.5 text-indigo-400" /> View Syllabus
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => setSelectedCourseForView(course)}
                              className="text-xs cursor-pointer hover:bg-slate-800/80"
                            >
                              <Users className="mr-2 h-3.5 w-3.5 text-cyan-400" /> View Roster
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-slate-800" />
                            <DropdownMenuItem
                              onClick={() => handleDeleteCourse(course.id)}
                              className="text-xs cursor-pointer text-rose-400 hover:bg-rose-500/10"
                            >
                              <Trash2 className="mr-2 h-3.5 w-3.5" /> Archive Offering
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

      {/* 5. Create New Course Modal */}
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
                  <BookOpen style={{ width: '18px', height: '18px' }} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Create Course Offering</h2>
                  <p className="text-xs text-slate-400">Add an accredited course section to Fall Term 2026</p>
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
              onSubmit={handleAddCourseSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}
            >
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '140px 1fr',
                  gap: '14px',
                  boxSizing: 'border-box',
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Course Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CS205"
                    value={formData.id}
                    onChange={(e) => setFormData({ ...formData, id: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white uppercase placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                    style={{ height: '40px', padding: '0 14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Course Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Advanced Operating Systems"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Lead Instructor</label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Sarah Chen"
                    value={formData.instructor}
                    onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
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
                  <label className="text-xs font-semibold text-slate-300">Credit Units *</label>
                  <select
                    value={formData.credits}
                    onChange={(e) => setFormData({ ...formData, credits: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                    style={{ height: '40px', padding: '0 14px', boxSizing: 'border-box' }}
                  >
                    <option value="1">1 Credit</option>
                    <option value="2">2 Credits</option>
                    <option value="3">3 Credits</option>
                    <option value="4">4 Credits</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Max Seat Capacity *</label>
                  <input
                    type="number"
                    min="1"
                    max="500"
                    value={formData.maxCapacity}
                    onChange={(e) => setFormData({ ...formData, maxCapacity: e.target.value })}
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
                  <label className="text-xs font-semibold text-slate-300">Schedule (Days & Time)</label>
                  <input
                    type="text"
                    placeholder="e.g. MWF 10:00 - 11:15"
                    value={formData.schedule}
                    onChange={(e) => setFormData({ ...formData, schedule: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                    style={{ height: '40px', padding: '0 14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Classroom / Room</label>
                  <input
                    type="text"
                    placeholder="e.g. Turing Hall 102"
                    value={formData.room}
                    onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                    style={{ height: '40px', padding: '0 14px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">Prerequisites (comma-separated)</label>
                <input
                  type="text"
                  placeholder="e.g. CS101, MATH201"
                  value={formData.prerequisites}
                  onChange={(e) => setFormData({ ...formData, prerequisites: e.target.value })}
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
                  className="rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:via-violet-500 hover:to-cyan-500 active:scale-95 transition-all cursor-pointer"
                  style={{
                    height: '40px',
                    padding: '0 20px',
                    boxSizing: 'border-box',
                  }}
                >
                  Create Course Offering
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Course Syllabus & Details Modal */}
      {selectedCourseForView && (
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
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
                <div
                  className="rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-indigo-400 font-mono font-bold text-sm"
                  style={{
                    padding: '10px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    lineHeight: 1,
                  }}
                >
                  {selectedCourseForView.id}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <h2 className="text-base font-bold text-white">{selectedCourseForView.title}</h2>
                    <StatusIndicator
                      status={
                        selectedCourseForView.status === 'Active'
                          ? 'active'
                          : selectedCourseForView.status === 'Full'
                          ? 'error'
                          : 'pending'
                      }
                      label={selectedCourseForView.status}
                      size="sm"
                    />
                  </div>
                  <p className="text-xs text-slate-400 font-medium">
                    {selectedCourseForView.department} • {selectedCourseForView.credits} Credit Units
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Academic Term: <span className="text-slate-300 font-semibold">{selectedCourseForView.term}</span>
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedCourseForView(null)}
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
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: '12px',
                boxSizing: 'border-box',
              }}
            >
              <div
                className="rounded-xl border border-slate-800 bg-[#121A2C] p-3 text-center"
                style={{ boxSizing: 'border-box' }}
              >
                <p className="text-[10px] uppercase font-bold text-slate-400">Enrolled</p>
                <p className="text-base font-extrabold text-cyan-400 mt-0.5">
                  {selectedCourseForView.enrolled} / {selectedCourseForView.maxCapacity}
                </p>
              </div>
              <div
                className="rounded-xl border border-slate-800 bg-[#121A2C] p-3 text-center"
                style={{ boxSizing: 'border-box' }}
              >
                <p className="text-[10px] uppercase font-bold text-slate-400">Available</p>
                <p className="text-base font-extrabold text-emerald-400 mt-0.5">
                  {Math.max(0, selectedCourseForView.maxCapacity - selectedCourseForView.enrolled)}
                </p>
              </div>
              <div
                className="rounded-xl border border-slate-800 bg-[#121A2C] p-3 text-center"
                style={{ boxSizing: 'border-box' }}
              >
                <p className="text-[10px] uppercase font-bold text-slate-400">Credits</p>
                <p className="text-base font-extrabold text-indigo-400 mt-0.5">
                  {selectedCourseForView.credits} Units
                </p>
              </div>
              <div
                className="rounded-xl border border-slate-800 bg-[#121A2C] p-3 text-center"
                style={{ boxSizing: 'border-box' }}
              >
                <p className="text-[10px] uppercase font-bold text-slate-400">Capacity</p>
                <p className="text-base font-extrabold text-amber-400 mt-0.5">
                  {Math.round((selectedCourseForView.enrolled / selectedCourseForView.maxCapacity) * 100)}%
                </p>
              </div>
            </div>

            {/* Schedule & Location Box */}
            <div
              className="rounded-xl border border-slate-800 bg-[#121A2C]/60"
              style={{
                padding: '16px',
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '14px',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Lead Instructor</span>
                <span className="text-xs text-white font-semibold">{selectedCourseForView.instructor}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Class Meeting Schedule</span>
                <span className="text-xs text-white font-semibold">{selectedCourseForView.schedule}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Assigned Lecture Hall</span>
                <span className="text-xs text-white font-semibold">{selectedCourseForView.room}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Prerequisites</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {selectedCourseForView.prerequisites.map((req) => (
                    <span
                      key={req}
                      className="text-[10px] font-semibold text-slate-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700"
                    >
                      {req}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Description & Syllabus Overview */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', boxSizing: 'border-box' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <FileText className="text-indigo-400" style={{ width: '15px', height: '15px' }} />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Course Description & Objectives
                </h4>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed bg-[#121A2C]/40 p-3.5 rounded-xl border border-slate-800/80">
                {selectedCourseForView.description}
              </p>
            </div>

            {/* Curriculum Breakdown */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', boxSizing: 'border-box' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Layers className="text-cyan-400" style={{ width: '15px', height: '15px' }} />
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Instructional Modules (Syllabus Structure)
                </h4>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div className="rounded-lg border border-slate-800 bg-[#121A2C]/60 p-2.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">Module 1: Foundations, Methodology & Core Concepts</span>
                  <span className="text-slate-400 font-mono text-[11px]">Weeks 1 - 4</span>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#121A2C]/60 p-2.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">Module 2: Advanced Theoretical Frameworks & Problem Analysis</span>
                  <span className="text-slate-400 font-mono text-[11px]">Weeks 5 - 9</span>
                </div>
                <div className="rounded-lg border border-slate-800 bg-[#121A2C]/60 p-2.5 flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">Module 3: Practical Laboratory Practicum & Capstone Evaluation</span>
                  <span className="text-slate-400 font-mono text-[11px]">Weeks 10 - 15</span>
                </div>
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
                onClick={() => setSelectedCourseForView(null)}
                className="rounded-xl border border-slate-700 bg-slate-800/80 text-xs font-semibold text-slate-300 hover:bg-slate-700 hover:text-white transition-all cursor-pointer"
                style={{
                  height: '38px',
                  padding: '0 18px',
                  boxSizing: 'border-box',
                }}
              >
                Close
              </button>
              <button
                onClick={() => {
                  alert(`Opening complete roster of ${selectedCourseForView.enrolled} students for ${selectedCourseForView.id}`);
                }}
                className="rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-600 text-xs font-semibold text-white shadow-lg shadow-indigo-500/25 hover:from-indigo-500 hover:via-violet-500 hover:to-cyan-500 transition-all cursor-pointer"
                style={{
                  height: '38px',
                  padding: '0 20px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxSizing: 'border-box',
                }}
              >
                <Users style={{ width: '14px', height: '14px' }} />
                <span>Manage Course Roster</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
