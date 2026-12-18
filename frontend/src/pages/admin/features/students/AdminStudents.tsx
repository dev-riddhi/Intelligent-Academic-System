import './students.css';
import { ResetPasswordButton } from '../../components/ResetPasswordButton';
import { useStaffAccess } from '@/pages/employee/provider/StaffAccess';
import { useState, useEffect, useRef } from 'react';
import { UserPlus, Loader2, Search, Pencil, Trash2, GraduationCap, ChevronDown } from 'lucide-react';
import {
  Button,
  Badge,
  Card,
  CardContent,
  Table,
  TableContainer,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableEmptyState,
  Modal,
  Dropdown,
  Notice,
  Pagination,
} from '@/components/common';
import {
  adminApi,
  type AdminEnrollment,
  type AdminStudentItem,
  type AdminProgramItem,
  type AdminAcademicYearItem,
  type AdminBatchItem,
  type AdminClassItem,
} from '@/pages/admin/api';
import { useDialog } from '@/provider/dialogContext';

import EnrollmentModal from './EnrollmentModal';

const pageSize = 20;

export default function AdminStudents() {
  const { can } = useStaffAccess();
  const canWrite = can('users:write');
  const { alert: alertDialog, confirm: confirmDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<AdminStudentItem[]>([]);
  const [programs, setPrograms] = useState<AdminProgramItem[]>([]);
  const [years, setYears] = useState<AdminAcademicYearItem[]>([]);
  const [batches, setBatches] = useState<AdminBatchItem[]>([]);
  const [classes, setClasses] = useState<AdminClassItem[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  // Create / Edit student modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    userName: '',
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    studentCode: '',
    rollNumber: '',
    dateOfBirth: '2004-01-01',
    gender: 'MALE',
    guardianName: '',
    guardianPhone: '',
    address: '',
  });

  const [editor, setEditor] = useState<{ student: AdminStudentItem; enrollment?: AdminEnrollment } | null>(null);
  const [loadError, setLoadError] = useState('');
  const [optionsError, setOptionsError] = useState('');
  const [optionsLoading, setOptionsLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [query, setQuery] = useState('');
  const requestId = useRef(0);

  const loadOptions = async () => {
    setOptionsLoading(true);
    try {
      const { data } = await adminApi.getEnrollmentOptions();
      setPrograms(data.programs);
      setYears(data.years);
      setBatches(data.batches);
      setClasses(data.classes);
      setOptionsError('');
    } catch (err) {
      setOptionsError(err instanceof Error ? err.message : 'Could not load enrollment options.');
    } finally {
      setOptionsLoading(false);
    }
  };

  const fetchData = async (nextPage = page, nextQuery = query) => {
    const id = ++requestId.current;
    setLoading(true);
    setLoadError('');
    try {
      const result = await adminApi.getStudents({ q: nextQuery, page: nextPage, limit: pageSize });
      if (id !== requestId.current) return;
      const lastPage = result.pagination?.totalPages ?? 1;
      if (nextPage > lastPage) {
        await fetchData(lastPage, nextQuery);
        return;
      }
      setStudents(result.data);
      setTotal(result.pagination?.total ?? result.data.length);
      setPage(nextPage);
      setQuery(nextQuery);
    } catch (err) {
      if (id === requestId.current) setLoadError(err instanceof Error ? err.message : 'Could not load students.');
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  useEffect(() => {
    void loadOptions();
    void fetchData();
  }, []);

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      if (editingId) {
        await adminApi.updateStudent(editingId, {
          email: formData.email.trim().toLowerCase(),
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          phoneNumber: formData.phoneNumber.trim() || undefined,
          guardianName: formData.guardianName.trim() || undefined,
          guardianPhone: formData.guardianPhone.trim() || undefined,
          address: formData.address.trim() || undefined,
        });
      } else {
        await adminApi.createStudent({
          userName: formData.userName.trim().toLowerCase(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password || 'Student@123',
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          phoneNumber: formData.phoneNumber.trim() || undefined,
          studentCode: formData.studentCode.trim(),
          rollNumber: formData.rollNumber.trim(),
          dateOfBirth: formData.dateOfBirth,
          gender: formData.gender,
          guardianName: formData.guardianName.trim() || undefined,
          guardianPhone: formData.guardianPhone.trim() || undefined,
          address: formData.address.trim() || undefined,
        });
      }
      setIsModalOpen(false);
      await fetchData();
    } catch (err: any) {
      await alertDialog({
        title: 'Save Failed',
        message: err?.message || 'Could not save student.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (s: AdminStudentItem) => {
    const ok = await confirmDialog({
      title: 'Delete Student',
      message: `Delete student "${s.name}"?`,
      confirmText: 'Delete',
      variant: 'danger',
    });
    if (!ok) return;
    await adminApi.deleteStudent(s.userId || s.id);
    await fetchData();
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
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
        <h1 className="text-slate-900 dark:text-white font-bold tracking-tight" style={{ fontSize: '24px', lineHeight: 1.2, margin: 0 }}>
          Students &amp; Enrollments
        </h1>
        <Button
          variant="primary"
          size="md"
          leftIcon={<UserPlus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
          disabled={!canWrite} onClick={() => {
            setEditingId(null);
            setFormData({
              userName: '',
              email: '',
              password: '',
              firstName: '',
              lastName: '',
              phoneNumber: '',
              studentCode: '',
              rollNumber: '',
              dateOfBirth: '2004-01-01',
              gender: 'MALE',
              guardianName: '',
              guardianPhone: '',
              address: '',
            });
            setIsModalOpen(true);
          }}
        >
          Add Student
        </Button>
      </section>

      <section style={{ width: '100%', minWidth: 0, display: 'flex', alignItems: 'center', gap: '12px', boxSizing: 'border-box' }}>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void fetchData(1, searchTerm.trim());
          }}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0, maxWidth: '380px' }}
        >
          <div
            className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1, minWidth: 0, height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
          >
            <Search className="text-zinc-400 pointer-events-none" style={{ width: '14px', height: '14px', flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Search student, roll no, code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="text-xs text-zinc-900 dark:text-white placeholder-zinc-400 bg-transparent outline-none"
              style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
            />
          </div>
          <Button type="submit" variant="secondary" size="md">
            Search
          </Button>
        </form>
      </section>

      {optionsError && (
        <Notice variant="error">
          Enrollment options unavailable. {optionsError}{' '}
          <Button size="sm" variant="secondary" onClick={loadOptions}>Retry</Button>
        </Notice>
      )}
      {loadError && (
        <Notice variant="error">
          {loadError}{' '}
          <Button size="sm" variant="secondary" onClick={() => void fetchData(1, searchTerm.trim())}>Retry</Button>
        </Notice>
      )}

      <Card>
        <CardContent noPadding>
          <TableContainer className="student-roster">
            <Table minWidth="0">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '24%', padding: '12px 16px' }}>Student</TableHead>
                  <TableHead style={{ width: '16%', padding: '12px 12px' }}>Code / Roll</TableHead>
                  <TableHead style={{ padding: '12px 12px' }}>Enrollments</TableHead>
                  <TableHead style={{ width: '244px', padding: '12px 16px', textAlign: 'right' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={4} style={{ padding: '40px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }} className="text-xs text-zinc-500">
                        <Loader2 className="animate-spin" style={{ width: '16px', height: '16px' }} />
                        <span>Loading students...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : loadError ? (
                  <TableEmptyState colSpan={4} title="Students could not be loaded" />
                ) : students.length === 0 ? (
                  <TableEmptyState colSpan={4} title="No students found" description="Click Add Student to register a student." />
                ) : (
                  students.map((s) => (
                    <TableRow key={s.id}>
                      <TableCell style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                          <span className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{s.name}</span>
                          <span className="text-[11px] text-zinc-500 truncate">{s.email}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                          <span className="text-xs text-zinc-800 dark:text-zinc-200">{s.studentCode}</span>
                          <span className="text-[11px] text-zinc-500">Roll: {s.rollNumber}</span>
                        </div>
                      </TableCell>
                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="student-enrollment-label text-[11px] text-zinc-500">Enrollments</span>
                        {s.enrollments && s.enrollments.length > 0 ? (
                          <div className="flex flex-col gap-2">
                            {s.enrollments.map(enr => (
                              <button key={enr.id} type="button"
                                disabled={!canWrite || optionsLoading || !!optionsError}
                                onClick={() => setEditor({ student: s, enrollment: enr })}
                                className="flex min-w-0 max-w-full flex-col items-start gap-1 text-left text-xs hover:underline disabled:opacity-60"
                                aria-label={`Edit ${enr.program?.code} enrollment for ${s.name}`}>
                                <span className="flex max-w-full flex-wrap items-center gap-2">
                                  <Badge size="sm" variant={enr.status === 'ACTIVE' ? 'success' : 'neutral'}>
                                    {enr.status}
                                  </Badge>
                                  {enr.program?.code} · {enr.academicYear?.name}
                                  <Pencil size={12} aria-hidden />
                                </span>
                                <span className="max-w-full text-zinc-500">
                                  {enr.batch?.name || 'No batch'}
                                  {enr.class && ` · ${enr.class.name} (Sec ${enr.class.section})`}
                                </span>
                              </button>
                            ))}
                          </div>
                        ) : (
                          <span className="text-xs text-zinc-400">Not enrolled</span>
                        )}
                      </TableCell>
                      <TableCell style={{ padding: '12px 16px', textAlign: 'right' }}>
                        <div className="flex flex-wrap items-center justify-end gap-1">
                          <Button
                            variant="secondary"
                            size="sm"
                            leftIcon={<GraduationCap style={{ width: '13px', height: '13px' }} />}
                            disabled={!canWrite || optionsLoading || !!optionsError}
                            onClick={() => setEditor({ student: s, enrollment: s.enrollments.find(row => row.status === 'ACTIVE') })}
                          >
                            {s.enrollments.some(row => row.status === 'ACTIVE') ? 'Manage' : 'Enroll'}
                          </Button>
                          <Button
                            variant="ghost"
                            aria-label={`Edit ${s.name}`}
                            size="icon-sm"
                            disabled={!canWrite} onClick={() => {
                              setEditingId(s.userId || s.id);
                              setFormData({
                                userName: s.userName || '',
                                email: s.email || '',
                                password: '',
                                firstName: s.firstName || '',
                                lastName: s.lastName || '',
                                phoneNumber: s.phoneNumber || '',
                                studentCode: s.studentCode || '',
                                rollNumber: s.rollNumber || '',
                                dateOfBirth: s.dateOfBirth || '2004-01-01',
                                gender: s.gender || 'MALE',
                                guardianName: s.guardianName || '',
                                guardianPhone: s.guardianPhone || '',
                                address: s.address || '',
                              });
                              setIsModalOpen(true);
                            }}
                          >
                            <Pencil style={{ width: '14px', height: '14px' }} />
                          </Button>
                          <ResetPasswordButton userId={s.userId} name={s.name} email={s.email} userType="student" />
                          <Button variant="ghost" size="icon-sm" aria-label={`Delete ${s.name}`} disabled={!can('users:delete')} onClick={() => handleDelete(s)}>
                            <Trash2 style={{ width: '14px', height: '14px' }} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
      {!loading && !loadError && total > pageSize && (
        <Pagination page={page} pageSize={pageSize} totalItems={total} itemLabel="students"
          totalPages={Math.ceil(total / pageSize)} onPageChange={next => void fetchData(next)} />
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingId ? 'Edit Student' : 'Add Student'}>
        <form onSubmit={handleSaveStudent} style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <input
              type="text"
              required
              placeholder="First Name"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
              style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
            />
            <input
              type="text"
              required
              placeholder="Last Name"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
              style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            {!editingId && (
              <input
                type="text"
                required
                placeholder="Username"
                value={formData.userName}
                onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              />
            )}
            <input
              type="email"
              required
              placeholder="Email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
              style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
            />
          </div>
          {!editingId && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <input
                  type="text"
                  required
                  placeholder="Student Code (e.g. STU-001)"
                  value={formData.studentCode}
                  onChange={(e) => setFormData({ ...formData, studentCode: e.target.value })}
                  className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                  style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
                />
                <input
                  type="text"
                  required
                  placeholder="Roll Number"
                  value={formData.rollNumber}
                  onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                  className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                  style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
                />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <input
                  type="date"
                  required
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                  style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
                />
                <Dropdown
                  align="left"
                  width="200px"
                  triggerClassName="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md"
                  triggerStyle={{ width: '100%', height: '36px', padding: '8px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxSizing: 'border-box' }}
                  trigger={
                    <>
                      <span>{formData.gender}</span>
                      <ChevronDown style={{ width: '14px', height: '14px' }} />
                    </>
                  }
                  items={['MALE', 'FEMALE', 'OTHER'].map((g) => ({
                    label: g,
                    checked: formData.gender === g,
                    onClick: () => setFormData({ ...formData, gender: g }),
                  }))}
                />
              </div>
              <input
                type="password"
                placeholder="Password (default: Student@123)"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              />
            </>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', paddingTop: '8px' }}>
            <Button type="button" variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="md" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : editingId ? 'Update Student' : 'Create Student'}
            </Button>
          </div>
        </form>
      </Modal>

      {editor && (
        <EnrollmentModal
          {...editor}
          programs={programs}
          years={years}
          batches={batches}
          classes={classes}
          onClose={() => setEditor(null)}
          onSaved={() => { setEditor(null); void fetchData(); }}
        />
      )}
    </div>
  );
}
