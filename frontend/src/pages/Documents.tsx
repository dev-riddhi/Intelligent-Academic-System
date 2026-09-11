import { useState, useMemo } from 'react';
import {
  Files,
  Search,
  Upload,
  Download,
  CheckCircle2,
  Clock,
  LayoutGrid,
  List,
  MoreHorizontal,
  Eye,
  Trash2,
  X,
  FileText,
  ShieldCheck,
  Building,
  Calendar,
  Filter,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import MetricCard from '@/components/common/MetricCard';
import StatusIndicator from '@/components/common/StatusIndicator';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export interface AcademicRecord {
  id: string;
  title: string;
  fileName: string;
  fileType: 'PDF' | 'DOCX' | 'XLSX';
  fileSize: string;
  category: 'Transcripts' | 'Curriculum & Syllabi' | 'Faculty Records' | 'Degree Audits' | 'Student Petitions' | 'Accreditations';
  uploadedAt: string;
  status: 'Verified' | 'Pending Review' | 'Archived';
  signer: string;
  department: string;
  description: string;
}

const initialRecords: AcademicRecord[] = [
  {
    id: 'DOC-001',
    title: 'Official Academic Transcript - Fall Term 2026',
    fileName: 'Alice_Johnson_Official_Transcript.pdf',
    fileType: 'PDF',
    fileSize: '1.4 MB',
    category: 'Transcripts',
    uploadedAt: 'Sep 02, 2026',
    status: 'Verified',
    signer: 'Office of the University Registrar',
    department: 'Computer Science',
    description: 'Cryptographically signed institutional transcript reflecting cumulative GPA 3.84 and degree milestones.',
  },
  {
    id: 'DOC-002',
    title: 'CS101 Master Syllabus & Laboratory Curriculum',
    fileName: 'CS101_Fall2026_Syllabus.pdf',
    fileType: 'PDF',
    fileSize: '2.8 MB',
    category: 'Curriculum & Syllabi',
    uploadedAt: 'Aug 28, 2026',
    status: 'Verified',
    signer: 'Dr. Sarah Chen (Dept Chair)',
    department: 'Computer Science',
    description: 'Accredited ABET course structure, weekly laboratory exercises, exam schedules, and grading standards.',
  },
  {
    id: 'DOC-003',
    title: 'Faculty Tenure Dossier & Scholarly Portfolio',
    fileName: 'Chen_Sarah_Tenure_Dossier_2026.pdf',
    fileType: 'PDF',
    fileSize: '18.4 MB',
    category: 'Faculty Records',
    uploadedAt: 'Jul 15, 2026',
    status: 'Verified',
    signer: 'Dean of Faculty & Academic Affairs',
    department: 'Computer Science',
    description: 'Comprehensive academic service record, published monographs, advisee roster, and departmental evaluations.',
  },
  {
    id: 'DOC-004',
    title: 'Senior Degree Audit & Graduation Clearance',
    fileName: 'Bob_Smith_Senior_Degree_Audit.pdf',
    fileType: 'PDF',
    fileSize: '1.1 MB',
    category: 'Degree Audits',
    uploadedAt: 'Sep 10, 2026',
    status: 'Pending Review',
    signer: 'Academic Advising Center',
    department: 'Mathematics',
    description: 'Evaluation of major electives, general education core requirements, and prerequisite capstone project.',
  },
  {
    id: 'DOC-005',
    title: 'Institutional Accreditation Letter (2026-2030)',
    fileName: 'HLC_University_Accreditation_2026.pdf',
    fileType: 'PDF',
    fileSize: '4.2 MB',
    category: 'Accreditations',
    uploadedAt: 'Jun 20, 2026',
    status: 'Verified',
    signer: 'Higher Learning Commission (HLC)',
    department: 'Administration',
    description: 'Ten-year institutional re-accreditation certification validating institutional academic standards.',
  },
  {
    id: 'DOC-006',
    title: 'Undergraduate Credit Overload Authorization',
    fileName: 'Diana_Prince_Credit_Petition.docx',
    fileType: 'DOCX',
    fileSize: '420 KB',
    category: 'Student Petitions',
    uploadedAt: 'Sep 08, 2026',
    status: 'Verified',
    signer: 'Prof. James Smith (Associate Dean)',
    department: 'Electrical Engineering',
    description: 'Approved petition permitting 22 semester credit hours based on maintaining a 4.00 cumulative GPA.',
  },
  {
    id: 'DOC-007',
    title: 'Fall Term Master Course Schedule & Hall Allocations',
    fileName: 'Fall_2026_Catalog_Schedule.xlsx',
    fileType: 'XLSX',
    fileSize: '8.6 MB',
    category: 'Curriculum & Syllabi',
    uploadedAt: 'Aug 15, 2026',
    status: 'Verified',
    signer: 'Registrar Scheduling Committee',
    department: 'Administration',
    description: 'Finalized course meeting times, instructor allocations, and laboratory occupancy matrices.',
  },
  {
    id: 'DOC-008',
    title: 'Annual Department Assessment & Student Learning Outcomes',
    fileName: 'Math_Dept_Assessment_2026.pdf',
    fileType: 'PDF',
    fileSize: '3.5 MB',
    category: 'Faculty Records',
    uploadedAt: 'Sep 09, 2026',
    status: 'Pending Review',
    signer: 'Prof. Michael Rodriguez',
    department: 'Mathematics',
    description: 'Departmental benchmark report analyzing calculus series pass rates and retention statistics.',
  },
];

const categoryColors: Record<string, { bg: string; text: string; border: string }> = {
  'Transcripts': { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/25' },
  'Curriculum & Syllabi': { bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/25' },
  'Faculty Records': { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/25' },
  'Degree Audits': { bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/25' },
  'Student Petitions': { bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/25' },
  'Accreditations': { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'border-rose-500/25' },
};

export default function Documents() {
  const [records, setRecords] = useState<AcademicRecord[]>(initialRecords);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedFileType, setSelectedFileType] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<string>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  // Modals state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedRecordForView, setSelectedRecordForView] = useState<AcademicRecord | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Upload Record Form State
  const [formData, setFormData] = useState({
    title: '',
    category: 'Transcripts' as AcademicRecord['category'],
    fileType: 'PDF' as AcademicRecord['fileType'],
    department: 'Computer Science',
    signer: 'Office of the Registrar',
    description: '',
  });

  const availableCategories = useMemo(() => {
    return Array.from(new Set(records.map((r) => r.category)));
  }, [records]);

  const filteredRecords = useMemo(() => {
    return records.filter((rec) => {
      const matchesSearch =
        rec.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.fileName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.signer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
        rec.id.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory = selectedCategory === 'All' || rec.category === selectedCategory;
      const matchesFileType = selectedFileType === 'All' || rec.fileType === selectedFileType;
      const matchesStatus = selectedStatus === 'All' || rec.status === selectedStatus;

      return matchesSearch && matchesCategory && matchesFileType && matchesStatus;
    });
  }, [records, searchQuery, selectedCategory, selectedFileType, selectedStatus]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    const newRecord: AcademicRecord = {
      id: `DOC-00${records.length + 1}`,
      title: formData.title.trim(),
      fileName: `${formData.title.trim().replace(/\s+/g, '_')}.${formData.fileType.toLowerCase()}`,
      fileType: formData.fileType,
      fileSize: '2.4 MB',
      category: formData.category,
      uploadedAt: 'Just now',
      status: 'Verified',
      signer: formData.signer.trim() || 'Academic Administration',
      department: formData.department,
      description: formData.description.trim() || 'Archived official academic document.',
    };

    setRecords([newRecord, ...records]);
    setIsUploadModalOpen(false);
    showToast(`Document "${newRecord.title}" archived successfully with cryptographic verification.`);
    setFormData({
      title: '',
      category: 'Transcripts',
      fileType: 'PDF',
      department: 'Computer Science',
      signer: 'Office of the Registrar',
      description: '',
    });
  };

  const handleDeleteRecord = (id: string) => {
    setRecords(records.filter((r) => r.id !== id));
    showToast('Record removed from active archive.');
  };

  const handleExportIndex = () => {
    const headers = ['Record ID', 'Document Title', 'File Name', 'Category', 'Type', 'Size', 'Signer', 'Department', 'Status', 'Archived Date'];
    const rows = filteredRecords.map((r) => [
      r.id,
      `"${r.title}"`,
      `"${r.fileName}"`,
      `"${r.category}"`,
      r.fileType,
      r.fileSize,
      `"${r.signer}"`,
      `"${r.department}"`,
      r.status,
      r.uploadedAt,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'academic_records_archive_fall_2026.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedFileType('All');
    setSelectedStatus('All');
  };

  const hasActiveFilters = searchQuery !== '' || selectedCategory !== 'All' || selectedFileType !== 'All' || selectedStatus !== 'All';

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
        title="Documents & Academic Records"
        subtitle="Centralized repository for official student transcripts, degree audits, course syllabi, faculty dossiers, and FERPA-compliant records."
        badge="842 Archived Records • FERPA Compliant"
        badgeVariant="cyan"
        actions={
          <>
            <button
              onClick={handleExportIndex}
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
              <span>Export Index</span>
            </button>

            <button
              onClick={() => setIsUploadModalOpen(true)}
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
              <Upload style={{ width: '14px', height: '14px', flexShrink: 0 }} />
              <span>Upload Document</span>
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
          label="Total Archival Records"
          value="842 Documents"
          icon={Files}
          trend="+28 this semester"
          trendDirection="up"
          iconTheme="indigo"
          subtext="14 Academic Departments"
        />
        <MetricCard
          label="Digitally Certified"
          value="818 Records"
          icon={CheckCircle2}
          trend="97.1% Verified"
          trendDirection="up"
          iconTheme="emerald"
          subtext="Cryptographic FERPA seal"
        />
        <MetricCard
          label="Pending Registrar Review"
          value="24 Requests"
          icon={Clock}
          trend="Avg 24h Turnaround"
          trendDirection="neutral"
          iconTheme="amber"
          subtext="Dean & Registrar Queue"
        />
        <MetricCard
          label="Archival Cloud Storage"
          value="14.2 GB / 50 GB"
          icon={FileText}
          trend="28.4% Quota"
          trendDirection="neutral"
          iconTheme="cyan"
          subtext="7-Year Retention Mandate"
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
        {/* Left: Search input + Category, File Type & Status Dropdowns */}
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
              placeholder="Search document title, ID, or signer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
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

          {/* Category Select */}
          <div style={{ position: 'relative', height: '40px', boxSizing: 'border-box' }}>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer shadow-inner"
              style={{
                height: '40px',
                padding: '0 14px',
                boxSizing: 'border-box',
                lineHeight: 1,
              }}
            >
              <option value="All">All Document Categories</option>
              {availableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* File Type Select */}
          <div style={{ position: 'relative', height: '40px', boxSizing: 'border-box' }}>
            <select
              value={selectedFileType}
              onChange={(e) => setSelectedFileType(e.target.value)}
              className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-slate-200 focus:outline-none focus:border-indigo-500 cursor-pointer shadow-inner"
              style={{
                height: '40px',
                padding: '0 14px',
                boxSizing: 'border-box',
                lineHeight: 1,
              }}
            >
              <option value="All">All Formats</option>
              <option value="PDF">PDF</option>
              <option value="DOCX">DOCX</option>
              <option value="XLSX">XLSX</option>
            </select>
          </div>

          {/* Status Select */}
          <div style={{ position: 'relative', height: '40px', boxSizing: 'border-box' }}>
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
              <option value="Verified">Verified & Certified</option>
              <option value="Pending Review">Pending Review</option>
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
            Showing <strong className="text-white">{filteredRecords.length}</strong> of{' '}
            <strong className="text-white">{records.length}</strong> records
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

      {/* 4. Documents Display Section (Grid or Table) */}
      {filteredRecords.length === 0 ? (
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
            <h3 className="text-base font-bold text-white">No Academic Records Found</h3>
            <p className="text-xs text-slate-400 max-w-sm">
              We couldn't find any documents matching your criteria. Try adjusting your search query or category filters.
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
          {filteredRecords.map((doc) => {
            const catStyle = categoryColors[doc.category] || {
              bg: 'bg-slate-500/10',
              text: 'text-slate-300',
              border: 'border-slate-500/25',
            };

            return (
              <div
                key={doc.id}
                className="rounded-2xl border border-slate-800/80 bg-[#0E1526]/90 backdrop-blur-md shadow-md hover:border-slate-700/90 hover:shadow-xl transition-all duration-200 group"
                style={{
                  minHeight: '340px',
                  padding: '24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '18px',
                  boxSizing: 'border-box',
                }}
              >
                {/* Upper Section */}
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
                      <span className="font-mono text-xs font-bold text-slate-300 bg-slate-800 px-2 py-0.5 rounded border border-slate-700">
                        {doc.fileType} • {doc.fileSize}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
                      >
                        {doc.category}
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <StatusIndicator
                        status={doc.status === 'Verified' ? 'active' : 'scheduled'}
                        label={doc.status}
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
                          className="w-48 bg-[#0E1526] border-slate-800 text-slate-200"
                        >
                          <DropdownMenuLabel className="text-[11px] text-slate-400 uppercase">
                            Record Options
                          </DropdownMenuLabel>
                          <DropdownMenuSeparator className="bg-slate-800" />
                          <DropdownMenuItem
                            onClick={() => setSelectedRecordForView(doc)}
                            className="text-xs cursor-pointer hover:bg-slate-800/80"
                          >
                            <Eye className="mr-2 h-3.5 w-3.5 text-indigo-400" /> Preview Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => showToast(`Downloaded ${doc.fileName}`)}
                            className="text-xs cursor-pointer hover:bg-slate-800/80"
                          >
                            <Download className="mr-2 h-3.5 w-3.5 text-cyan-400" /> Download Copy
                          </DropdownMenuItem>
                          <DropdownMenuSeparator className="bg-slate-800" />
                          <DropdownMenuItem
                            onClick={() => handleDeleteRecord(doc.id)}
                            className="text-xs cursor-pointer text-rose-400 hover:bg-rose-500/10"
                          >
                            <Trash2 className="mr-2 h-3.5 w-3.5" /> Remove from Archive
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  {/* Title & Description */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <h3
                      onClick={() => setSelectedRecordForView(doc)}
                      className="font-bold text-sm text-white group-hover:text-indigo-400 transition-colors cursor-pointer line-clamp-2 leading-snug"
                      title={doc.title}
                    >
                      {doc.title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
                      {doc.description}
                    </p>
                  </div>

                  {/* Metadata Card */}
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <ShieldCheck className="text-emerald-400 shrink-0" style={{ width: '14px', height: '14px' }} />
                      <span className="text-xs text-slate-300 font-medium truncate">
                        Signer: <span className="text-white font-semibold">{doc.signer}</span>
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Building className="text-slate-400 shrink-0" style={{ width: '14px', height: '14px' }} />
                      <span className="text-xs text-slate-300 font-medium truncate">
                        Dept: <span className="text-slate-200">{doc.department}</span>
                      </span>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Calendar className="text-slate-400 shrink-0" style={{ width: '14px', height: '14px' }} />
                      <span className="text-[11px] text-slate-400 truncate">
                        Archived: <span className="text-slate-300">{doc.uploadedAt}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Section */}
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
                    onClick={() => setSelectedRecordForView(doc)}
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
                    <span>View Record</span>
                  </button>

                  <button
                    onClick={() => showToast(`Downloaded ${doc.fileName}`)}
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
                    <Download style={{ width: '13px', height: '13px' }} />
                    <span>Download</span>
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
                    Document Title & File
                  </th>
                  <th style={{ width: '190px', padding: '0 16px', boxSizing: 'border-box' }}>
                    Category & Format
                  </th>
                  <th style={{ width: '220px', padding: '0 16px', boxSizing: 'border-box' }}>
                    Certified Signer
                  </th>
                  <th style={{ width: '160px', padding: '0 16px', boxSizing: 'border-box' }}>
                    Archived Date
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
                {filteredRecords.map((doc) => {
                  const catStyle = categoryColors[doc.category] || {
                    bg: 'bg-slate-500/10',
                    text: 'text-slate-300',
                    border: 'border-slate-500/25',
                  };

                  return (
                    <tr
                      key={doc.id}
                      className="border-b border-slate-800/50 hover:bg-white/[0.02] transition-colors"
                      style={{ height: '68px', boxSizing: 'border-box' }}
                    >
                      {/* Title & File */}
                      <td style={{ width: '280px', padding: '0 20px', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', minWidth: 0 }}>
                          <span
                            onClick={() => setSelectedRecordForView(doc)}
                            className="font-bold text-xs text-white hover:text-indigo-400 cursor-pointer truncate"
                            title={doc.title}
                          >
                            {doc.title}
                          </span>
                          <span className="font-mono text-[11px] text-slate-400 truncate">{doc.fileName}</span>
                        </div>
                      </td>

                      {/* Category & Format */}
                      <td style={{ width: '190px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border w-fit ${catStyle.bg} ${catStyle.text} ${catStyle.border}`}
                          >
                            {doc.category}
                          </span>
                          <span className="text-[11px] text-slate-300 font-medium">
                            {doc.fileType} • {doc.fileSize}
                          </span>
                        </div>
                      </td>

                      {/* Signer */}
                      <td style={{ width: '220px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span className="text-xs font-semibold text-white truncate">{doc.signer}</span>
                          <span className="text-[11px] text-slate-400 truncate">{doc.department}</span>
                        </div>
                      </td>

                      {/* Archived Date */}
                      <td style={{ width: '160px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <span className="text-xs text-slate-300">{doc.uploadedAt}</span>
                      </td>

                      {/* Status */}
                      <td style={{ width: '130px', padding: '0 16px', boxSizing: 'border-box' }}>
                        <StatusIndicator
                          status={doc.status === 'Verified' ? 'active' : 'scheduled'}
                          label={doc.status}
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
                              onClick={() => setSelectedRecordForView(doc)}
                              className="text-xs cursor-pointer hover:bg-slate-800/80"
                            >
                              <Eye className="mr-2 h-3.5 w-3.5 text-indigo-400" /> Preview
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => showToast(`Downloaded ${doc.fileName}`)}
                              className="text-xs cursor-pointer hover:bg-slate-800/80"
                            >
                              <Download className="mr-2 h-3.5 w-3.5 text-cyan-400" /> Download
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-slate-800" />
                            <DropdownMenuItem
                              onClick={() => handleDeleteRecord(doc.id)}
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

      {/* 5. Upload Document Modal */}
      {isUploadModalOpen && (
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
              maxWidth: '560px',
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
                  <Upload style={{ width: '18px', height: '18px' }} />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">Deposit Official Record</h2>
                  <p className="text-xs text-slate-400">Archive official transcripts, syllabi, or petitions</p>
                </div>
              </div>

              <button
                onClick={() => setIsUploadModalOpen(false)}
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
              onSubmit={handleUploadSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '16px', boxSizing: 'border-box' }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label className="text-xs font-semibold text-slate-300">Document Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Official Degree Clearance - Fall 2026"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
                  <label className="text-xs font-semibold text-slate-300">Record Category *</label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value as AcademicRecord['category'] })
                    }
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                    style={{ height: '40px', padding: '0 14px', boxSizing: 'border-box' }}
                  >
                    <option value="Transcripts">Transcripts</option>
                    <option value="Curriculum & Syllabi">Curriculum & Syllabi</option>
                    <option value="Faculty Records">Faculty Records</option>
                    <option value="Degree Audits">Degree Audits</option>
                    <option value="Student Petitions">Student Petitions</option>
                    <option value="Accreditations">Accreditations</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Document Format</label>
                  <select
                    value={formData.fileType}
                    onChange={(e) =>
                      setFormData({ ...formData, fileType: e.target.value as AcademicRecord['fileType'] })
                    }
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                    style={{ height: '40px', padding: '0 14px', boxSizing: 'border-box' }}
                  >
                    <option value="PDF">PDF (Portable Document)</option>
                    <option value="DOCX">DOCX (Word Document)</option>
                    <option value="XLSX">XLSX (Spreadsheet Data)</option>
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
                  <label className="text-xs font-semibold text-slate-300">Department</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white focus:outline-none focus:border-indigo-500 cursor-pointer"
                    style={{ height: '40px', padding: '0 14px', boxSizing: 'border-box' }}
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="Electrical Engineering">Electrical Engineering</option>
                    <option value="Business & Economics">Business & Economics</option>
                    <option value="Administration">Administration</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <label className="text-xs font-semibold text-slate-300">Certified Signer</label>
                  <input
                    type="text"
                    placeholder="e.g. Office of the Registrar"
                    value={formData.signer}
                    onChange={(e) => setFormData({ ...formData, signer: e.target.value })}
                    className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                    style={{ height: '40px', padding: '0 14px', boxSizing: 'border-box' }}
                  />
                </div>
              </div>

              {/* Upload Dropzone */}
              <div
                className="rounded-xl border-2 border-dashed border-slate-700 bg-[#121A2C]/60 text-center hover:border-indigo-500/50 transition-colors cursor-pointer"
                style={{ padding: '24px 16px', boxSizing: 'border-box' }}
              >
                <Files style={{ width: '28px', height: '28px' }} className="text-indigo-400 mx-auto mb-2" />
                <p className="text-xs font-semibold text-white">Click or drag academic file to upload</p>
                <p className="text-[11px] text-slate-400 mt-1">FERPA-encrypted storage • Max 50 MB per document</p>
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
                  onClick={() => setIsUploadModalOpen(false)}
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
                  Archive Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Document Preview Modal */}
      {selectedRecordForView && (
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
              maxWidth: '640px',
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
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                paddingBottom: '16px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
                boxSizing: 'border-box',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div
                  className="rounded-xl bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 font-mono font-bold text-xs"
                  style={{
                    padding: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {selectedRecordForView.fileType}
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">{selectedRecordForView.title}</h2>
                  <p className="text-xs text-slate-400 font-mono">{selectedRecordForView.fileName}</p>
                </div>
              </div>

              <button
                onClick={() => setSelectedRecordForView(null)}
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

            {/* Document Details Grid */}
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
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Category</span>
                <span className="text-xs text-white font-medium">{selectedRecordForView.category}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">File Size & Format</span>
                <span className="text-xs text-white font-medium">
                  {selectedRecordForView.fileSize} ({selectedRecordForView.fileType})
                </span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Certified Signer</span>
                <span className="text-xs text-white font-medium">{selectedRecordForView.signer}</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Archived Date</span>
                <span className="text-xs text-white font-medium">{selectedRecordForView.uploadedAt}</span>
              </div>
            </div>

            {/* Description & Integrity Note */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', boxSizing: 'border-box' }}>
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Archival Summary</span>
              <p className="text-xs text-slate-300 leading-relaxed bg-[#121A2C]/40 p-3 rounded-xl border border-slate-800/80">
                {selectedRecordForView.description}
              </p>
            </div>

            <div
              className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 flex items-center gap-3 text-xs text-emerald-300"
              style={{ boxSizing: 'border-box' }}
            >
              <ShieldCheck className="text-emerald-400 shrink-0" style={{ width: '16px', height: '16px' }} />
              <span>Cryptographically signed and archived in compliance with FERPA records retention laws.</span>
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
                onClick={() => setSelectedRecordForView(null)}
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
                onClick={() => showToast(`Downloaded ${selectedRecordForView.fileName}`)}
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
                <Download style={{ width: '14px', height: '14px' }} />
                <span>Download Official Copy</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
