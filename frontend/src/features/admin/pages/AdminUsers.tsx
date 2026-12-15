import { useState, useEffect, useMemo } from 'react';
import {
  UserPlus,
  Trash2,
  Pencil,
  Loader2,
  GraduationCap,
  Briefcase,
  CheckCircle2,
  Shield,
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  PageHeader,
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
  TableLoadingState,
  Modal,
  Input,
  SearchInput,
  Select,
  Pagination,
  Tabs,
} from '@/components/common';
import {
  adminApi,
  type AdminUserItem,
  type AdminDepartmentItem,
  type AdminRoleItem,
  type AdminSchoolItem,
  type AdminProgramItem,
  type AdminAcademicYearItem,
  type AdminUserRoleAssignment,
} from '../api';
import { useDialog } from '@/provider/dialogContext';

interface FormattedUser {
  id: string;
  name: string;
  email: string;
  role: string;
  subRole: string;
  department: string;
  code: string;
  status: 'Active' | 'Suspended';
}

const PAGE_SIZE = 10;

export default function AdminUsers() {
  const { confirm: confirmDialog, alert: alertDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<FormattedUser[]>([]);
  const [departments, setDepartments] = useState<AdminDepartmentItem[]>([]);
  const [roles, setRoles] = useState<AdminRoleItem[]>([]);
  const [schools, setSchools] = useState<AdminSchoolItem[]>([]);
  const [programs, setPrograms] = useState<AdminProgramItem[]>([]);
  const [years, setYears] = useState<AdminAcademicYearItem[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [isScopeModalOpen, setIsScopeModalOpen] = useState(false);
  const [scopeUser, setScopeUser] = useState<FormattedUser | null>(null);
  const [scopeSubmitting, setScopeSubmitting] = useState(false);
  const [revokeAssignmentId, setRevokeAssignmentId] = useState('');
  const [recentAssignments, setRecentAssignments] = useState<AdminUserRoleAssignment[]>([]);
  const [scopeForm, setScopeForm] = useState({
    roleId: '',
    schoolId: '',
    departmentId: '',
    programId: '',
    batchId: '',
    academicYearId: '',
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<FormattedUser | null>(null);
  const [newUserType, setNewUserType] = useState<'employee' | 'student'>('employee');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    userName: '',
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    employeeCode: '',
    departmentId: '',
    designation: '',
    joiningDate: new Date().toISOString().split('T')[0],
    employmentType: 'FULL_TIME',
    roleType: 'TEACHER',
    isFaculty: true,
    studentCode: '',
    rollNumber: '',
    dateOfBirth: '',
    gender: 'MALE',
    bloodGroup: '',
    guardianName: '',
    guardianPhone: '',
    address: '',
  });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const [usersRes, deptsRes, rolesRes, schoolsRes, programsRes, yearsRes] = await Promise.allSettled([
        adminApi.getUsers({
          role: roleFilter === 'All' ? undefined : roleFilter.toLowerCase(),
          q: search.trim() || undefined,
        }),
        adminApi.getDepartments(),
        adminApi.getRoles(),
        adminApi.getSchools(),
        adminApi.getPrograms(),
        adminApi.getYears(),
      ]);

      if (deptsRes.status === 'fulfilled' && deptsRes.value.data) {
        setDepartments(deptsRes.value.data);
      }
      if (rolesRes.status === 'fulfilled' && rolesRes.value.data) {
        setRoles(rolesRes.value.data);
      }
      if (schoolsRes.status === 'fulfilled' && schoolsRes.value.data) {
        setSchools(schoolsRes.value.data);
      }
      if (programsRes.status === 'fulfilled' && programsRes.value.data) {
        setPrograms(programsRes.value.data);
      }
      if (yearsRes.status === 'fulfilled' && yearsRes.value.data) {
        setYears(yearsRes.value.data);
      }

      if (usersRes.status === 'fulfilled' && usersRes.value.data) {
        const raw = usersRes.value.data as (AdminUserItem | any)[];
        const formatted: FormattedUser[] = raw.map((u) => {
          const name =
            u.firstName && u.lastName
              ? `${u.firstName} ${u.lastName}`.trim()
              : u.name || u.userName || (u.email ? u.email.split('@')[0] : '—');

          const departmentStr =
            typeof u.department === 'object' && u.department !== null
              ? u.department.name || '—'
              : typeof u.department === 'string' && u.department
                ? u.department
                : '—';

          const roleStr = (u.role || 'user').toLowerCase();
          const subRoleStr =
            u.subRole ||
            u.roleType ||
            u.designation ||
            '—';

          return {
            id: u.id,
            name,
            email: u.email || '—',
            role: roleStr,
            subRole: String(subRoleStr),
            department: departmentStr,
            code: u.employeeCode || u.studentCode || u.rollNumber || '—',
            status: u.isActive !== false ? 'Active' : 'Suspended',
          };
        });
        setUsers(formatted);
        setCurrentPage(1);
      } else {
        setUsers([]);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchUsers();
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setNewUserType('employee');
    setFormData({
      userName: '',
      email: '',
      password: '',
      firstName: '',
      lastName: '',
      phoneNumber: '',
      employeeCode: '',
      departmentId: departments[0]?.id || '',
      designation: '',
      joiningDate: new Date().toISOString().split('T')[0],
      employmentType: 'FULL_TIME',
      roleType: 'TEACHER',
      isFaculty: true,
      studentCode: '',
      rollNumber: '',
      dateOfBirth: '',
      gender: 'MALE',
      bloodGroup: '',
      guardianName: '',
      guardianPhone: '',
      address: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = async (u: FormattedUser) => {
    setEditingUser(u);
    const isStudent = u.role === 'student';
    setNewUserType(isStudent ? 'student' : 'employee');
    try {
      const res = isStudent
        ? await adminApi.getStudentById(u.id)
        : await adminApi.getEmployeeById(u.id);
      const detail = res.data || {};
      setFormData({
        userName: detail.userName || '',
        email: detail.email || u.email,
        password: '',
        firstName: detail.firstName || '',
        lastName: detail.lastName || '',
        phoneNumber: detail.phoneNumber || '',
        employeeCode: detail.employeeCode || '',
        departmentId: detail.department?.id || detail.departmentId || departments[0]?.id || '',
        designation: detail.designation || '',
        joiningDate: detail.joiningDate ? String(detail.joiningDate).slice(0, 10) : '',
        employmentType: detail.employmentType || 'FULL_TIME',
        roleType: detail.roleType || 'TEACHER',
        isFaculty: detail.isFaculty ?? true,
        studentCode: detail.studentCode || '',
        rollNumber: detail.rollNumber || '',
        dateOfBirth: detail.dateOfBirth ? String(detail.dateOfBirth).slice(0, 10) : '',
        gender: detail.gender || 'MALE',
        bloodGroup: detail.bloodGroup || '',
        guardianName: detail.guardianName || '',
        guardianPhone: detail.guardianPhone || '',
        address: detail.address || '',
      });
      setIsModalOpen(true);
    } catch (err: any) {
      await alertDialog({
        title: 'Load Failed',
        message: err?.message || 'Unable to load user profile.',
        variant: 'danger',
      });
    }
  };

  const handleDeleteUser = async (u: FormattedUser) => {
    const isConfirmed = await confirmDialog({
      title: 'Revoke Member Access',
      message: `Are you sure you want to revoke system credentials for ${u.name}?`,
      confirmText: 'Revoke Access',
      cancelText: 'Keep Access',
      variant: 'danger',
    });

    if (!isConfirmed) return;

    try {
      if (u.role === 'student') {
        await adminApi.deleteStudent(u.id);
      } else {
        await adminApi.deleteEmployee(u.id);
      }
      setToastMessage(`Revoked access for ${u.name}`);
      setTimeout(() => setToastMessage(null), 3500);
      await fetchUsers();
    } catch (err) {
      console.error('Failed to delete user:', err);
      await alertDialog({
        title: 'Revocation Failed',
        message: 'Could not remove member record.',
        variant: 'danger',
      });
    }
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsSubmitting(true);
      if (editingUser) {
        if (newUserType === 'employee') {
          await adminApi.updateEmployee(editingUser.id, {
            email: formData.email.trim().toLowerCase(),
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            phoneNumber: formData.phoneNumber.trim() || undefined,
            departmentId: formData.departmentId || undefined,
            designation: formData.designation.trim() || undefined,
            employmentType: formData.employmentType,
            roleType: formData.roleType,
          });
        } else {
          await adminApi.updateStudent(editingUser.id, {
            email: formData.email.trim().toLowerCase(),
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            phoneNumber: formData.phoneNumber.trim() || undefined,
            guardianName: formData.guardianName.trim() || undefined,
            guardianPhone: formData.guardianPhone.trim() || undefined,
            address: formData.address.trim() || undefined,
          });
        }
        setToastMessage(`Updated ${formData.firstName} ${formData.lastName}`);
      } else if (newUserType === 'employee') {
        await adminApi.createEmployee({
          userName: formData.userName.trim().toLowerCase(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          phoneNumber: formData.phoneNumber.trim() || undefined,
          employeeCode: formData.employeeCode.trim(),
          departmentId: formData.departmentId,
          designation: formData.designation.trim(),
          joiningDate: formData.joiningDate,
          employmentType: formData.employmentType,
          roleType: formData.roleType,
          isFaculty: formData.roleType === 'TEACHER',
        });
        setToastMessage(`Registered ${formData.firstName} ${formData.lastName}`);
      } else {
        await adminApi.createStudent({
          userName: formData.userName.trim().toLowerCase(),
          email: formData.email.trim().toLowerCase(),
          password: formData.password,
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          phoneNumber: formData.phoneNumber.trim() || undefined,
          studentCode: formData.studentCode.trim(),
          rollNumber: formData.rollNumber.trim(),
          dateOfBirth: formData.dateOfBirth,
          gender: formData.gender,
          bloodGroup: formData.bloodGroup.trim() || undefined,
          guardianName: formData.guardianName.trim() || undefined,
          guardianPhone: formData.guardianPhone.trim() || undefined,
          address: formData.address.trim() || undefined,
        });
        setToastMessage(`Registered ${formData.firstName} ${formData.lastName}`);
      }

      setTimeout(() => setToastMessage(null), 4000);
      setIsModalOpen(false);
      await fetchUsers();
    } catch (err: any) {
      console.error('Failed to save user:', err);
      await alertDialog({
        title: 'Save Error',
        message: err.message || 'Failed to save user.',
        variant: 'danger',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const totalPages = Math.max(1, Math.ceil(users.length / PAGE_SIZE));
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return users.slice(start, start + PAGE_SIZE);
  }, [users, currentPage]);

  const roleFilterOptions = [
    { value: 'All', label: 'All Roles' },
    { value: 'student', label: 'Students' },
    { value: 'employee', label: 'Employees' },
    { value: 'admin', label: 'Administrators' },
  ];

  return (
    <>
      {toastMessage && (
        <div
          role="status"
          className="academic-surface border border-emerald-500/30 rounded-lg text-xs font-semibold text-emerald-800 dark:text-emerald-400"
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '8px 16px', boxSizing: 'border-box' }}
        >
          <CheckCircle2 style={{ width: '16px', height: '16px', flexShrink: 0 }} className="text-emerald-600 dark:text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      <PageHeader
        title="Users"
        actions={
          <Button
            variant="primary"
            size="md"
            leftIcon={<UserPlus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            onClick={openCreateModal}
          >
            Add User
          </Button>
        }
      />

      <section style={{ width: '100%', minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', boxSizing: 'border-box' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', flex: 1, minWidth: 0, boxSizing: 'border-box' }}>
          <div style={{ width: '100%', maxWidth: '320px', minWidth: 0, boxSizing: 'border-box' }}>
            <SearchInput
              placeholder="Search name, email, code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onClear={() => setSearch('')}
            />
          </div>

          <Select
            value={roleFilter}
            onChange={setRoleFilter}
            options={roleFilterOptions}
            style={{ minWidth: '160px' }}
          />

          <Button type="submit" variant="secondary" size="md">
            Filter
          </Button>
        </form>
      </section>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="780px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '250px', padding: '12px 16px' }}>Member</TableHead>
                  <TableHead style={{ width: '140px', padding: '12px 12px' }}>Role</TableHead>
                  <TableHead style={{ width: '140px', padding: '12px 12px' }}>ID / Code</TableHead>
                  <TableHead style={{ minWidth: '160px', padding: '12px 12px' }}>Department</TableHead>
                  <TableHead align="right" style={{ width: '130px', padding: '12px 16px' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableLoadingState colSpan={5} message="Loading users..." />
                ) : paginatedUsers.length === 0 ? (
                  <TableEmptyState title="No users found" colSpan={5} />
                ) : (
                  paginatedUsers.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell style={{ width: '250px', padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, width: '100%' }}>
                          <Avatar style={{ width: '32px', height: '32px', flexShrink: 0 }}>
                            <AvatarFallback className="bg-zinc-100 dark:bg-white/10 text-zinc-900 dark:text-white text-xs font-bold">
                              {u.name.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0, flex: 1, overflow: 'hidden' }}>
                            <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate">
                              {u.name}
                            </span>
                            <span className="text-[11px] font-mono text-zinc-500 truncate">
                              {u.email}
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start', minWidth: 0, overflow: 'hidden' }}>
                          <Badge variant={u.role === 'admin' ? 'neutral' : u.role === 'student' ? 'scholar' : 'success'} size="sm">
                            {u.role.toUpperCase()}
                          </Badge>
                          <span className="text-[10px] text-zinc-500 truncate" style={{ maxWidth: '130px' }}>
                            {u.subRole}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs font-mono text-zinc-700 dark:text-zinc-300 truncate block">
                            {u.code}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell style={{ minWidth: '160px', padding: '12px 12px' }}>
                        <div style={{ minWidth: 0, overflow: 'hidden' }}>
                          <span className="text-xs text-zinc-800 dark:text-zinc-200 truncate block">
                            {u.department}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell align="right" style={{ width: '130px', padding: '12px 16px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => {
                              setScopeUser(u);
                              setScopeForm({
                                roleId: roles[0]?.id || '',
                                schoolId: '',
                                departmentId: '',
                                programId: '',
                                batchId: '',
                                academicYearId: '',
                              });
                              setRevokeAssignmentId('');
                              setIsScopeModalOpen(true);
                            }}
                            title="Scoped Role Assignments"
                          >
                            <Shield style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                          </Button>
                          {u.role !== 'admin' && (
                            <Button variant="ghost" size="icon-sm" onClick={() => openEditModal(u)} title="Edit User">
                              <Pencil style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => handleDeleteUser(u)}
                            title="Revoke User Access"
                            className="text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20"
                          >
                            <Trash2 style={{ width: '14px', height: '14px', flexShrink: 0 }} />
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

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={users.length}
        pageSize={PAGE_SIZE}
        onPageChange={setCurrentPage}
      />

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingUser ? `Edit ${editingUser.name}` : 'Add User'}
        maxWidth="680px"
        footer={
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button type="button" variant="secondary" size="md" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              form="add-member-form"
              variant="primary"
              size="md"
              disabled={isSubmitting || !formData.email}
              leftIcon={isSubmitting ? <Loader2 style={{ width: '14px', height: '14px', flexShrink: 0 }} className="animate-spin" /> : <UserPlus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            >
              {isSubmitting ? 'Saving...' : 'Save User'}
            </Button>
          </div>
        }
      >
        <form id="add-member-form" onSubmit={handleSaveUser} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0, boxSizing: 'border-box' }}>
          {!editingUser && (
            <div>
              <Tabs
                tabs={[
                  { id: 'employee', label: 'Staff', icon: <Briefcase style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
                  { id: 'student', label: 'Student', icon: <GraduationCap style={{ width: '14px', height: '14px', flexShrink: 0 }} /> },
                ]}
                activeTab={newUserType}
                onChange={(id) => setNewUserType(id as 'employee' | 'student')}
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
            {!editingUser && (
              <Input
                label="Username"
                required
                value={formData.userName}
                onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
              />
            )}

            <Input
              label="Email Address"
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />

            {!editingUser && (
              <Input
                label="Password"
                type="password"
                required
                minLength={6}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
            )}

            <Input
              label="Phone Number"
              type="tel"
              value={formData.phoneNumber}
              onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
            />

            <Input
              label="First Name"
              required
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
            />

            <Input
              label="Last Name"
              required
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
            />

            {newUserType === 'employee' ? (
              <>
                <Select
                  label="Department"
                  fullWidth
                  value={formData.departmentId}
                  onChange={(val) => setFormData({ ...formData, departmentId: val })}
                  options={departments.map((d) => ({ value: d.id, label: `${d.name} (${d.code})` }))}
                  placeholder="Select department..."
                />

                <Select
                  label="Role Specialization"
                  fullWidth
                  value={formData.roleType}
                  onChange={(val) => setFormData({ ...formData, roleType: val })}
                  options={[
                    { value: 'VC', label: 'Vice Chancellor (VC)' },
                    { value: 'PRO_VC', label: 'Pro-Vice Chancellor' },
                    { value: 'REGISTRAR', label: 'Registrar' },
                    { value: 'COE', label: 'Controller of Examinations (CoE)' },
                    { value: 'DEAN', label: 'Dean' },
                    { value: 'HOD', label: 'Head of Department (HoD)' },
                    { value: 'PROGRAM_COORDINATOR', label: 'Program Coordinator' },
                    { value: 'TEACHER', label: 'Teacher / Faculty' },
                    { value: 'TA_LAB_INSTRUCTOR', label: 'TA / Lab Instructor' },
                    { value: 'EXTERNAL_EXAMINER', label: 'External Examiner' },
                    { value: 'ACCOUNTS', label: 'Accounts / Finance' },
                    { value: 'IT', label: 'IT Systems' },
                    { value: 'LIBRARIAN', label: 'Librarian' },
                    { value: 'STAFF', label: 'General Staff' },
                  ]}
                />

                <Input
                  label="Designation"
                  required
                  value={formData.designation}
                  onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                />

                {!editingUser && (
                  <Input
                    label="Employee Code"
                    required
                    value={formData.employeeCode}
                    onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })}
                  />
                )}

                <Select
                  label="Employment Type"
                  fullWidth
                  value={formData.employmentType}
                  onChange={(val) => setFormData({ ...formData, employmentType: val })}
                  options={[
                    { value: 'FULL_TIME', label: 'Full-Time' },
                    { value: 'PART_TIME', label: 'Part-Time' },
                    { value: 'CONTRACT', label: 'Contract' },
                    { value: 'ADJUNCT', label: 'Adjunct' },
                  ]}
                />
              </>
            ) : (
              <>
                {!editingUser && (
                  <>
                    <Input
                      label="Student Code"
                      required
                      value={formData.studentCode}
                      onChange={(e) => setFormData({ ...formData, studentCode: e.target.value })}
                    />

                    <Input
                      label="Roll Number"
                      required
                      value={formData.rollNumber}
                      onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                    />

                    <Input
                      label="Date of Birth"
                      type="date"
                      required
                      value={formData.dateOfBirth}
                      onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                    />

                    <Select
                      label="Gender"
                      fullWidth
                      value={formData.gender}
                      onChange={(val) => setFormData({ ...formData, gender: val })}
                      options={[
                        { value: 'MALE', label: 'Male' },
                        { value: 'FEMALE', label: 'Female' },
                        { value: 'OTHER', label: 'Other' },
                      ]}
                    />
                  </>
                )}

                <Input
                  label="Guardian Name"
                  value={formData.guardianName}
                  onChange={(e) => setFormData({ ...formData, guardianName: e.target.value })}
                />

                <Input
                  label="Guardian Phone"
                  type="tel"
                  value={formData.guardianPhone}
                  onChange={(e) => setFormData({ ...formData, guardianPhone: e.target.value })}
                />

                <Input
                  label="Address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </>
            )}
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isScopeModalOpen}
        onClose={() => setIsScopeModalOpen(false)}
        title={scopeUser ? `Scoped Roles — ${scopeUser.name}` : 'Scoped Role Assignment'}
        maxWidth="620px"
        footer={
          <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px', boxSizing: 'border-box' }}>
            <Button type="button" variant="secondary" size="md" onClick={() => setIsScopeModalOpen(false)}>
              Close
            </Button>
            <Button
              type="submit"
              form="scope-role-form"
              variant="primary"
              size="md"
              disabled={scopeSubmitting || !scopeForm.roleId}
            >
              {scopeSubmitting ? 'Assigning...' : 'Assign Role'}
            </Button>
          </div>
        }
      >
        {(() => {
          const selectedRole = roles.find((r) => r.id === scopeForm.roleId);
          const roleNameUpper = (selectedRole?.name || '').toUpperCase();
          const isDeanRole = roleNameUpper === 'DEAN';
          const isDeptScopedRole = [
            'HOD',
            'COORDINATOR',
            'PROGRAM_COORDINATOR',
            'FACULTY',
            'TEACHER',
            'TA_LAB_INSTRUCTOR',
            'STUDENT',
          ].includes(roleNameUpper);
          const isGlobalRole = Boolean(scopeForm.roleId) && !isDeanRole && !isDeptScopedRole;
          const filteredPrograms = scopeForm.departmentId
            ? programs.filter((p) => p.departmentId === scopeForm.departmentId)
            : programs;

          return (
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0, boxSizing: 'border-box' }}>
              <form
                id="scope-role-form"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!scopeUser || !scopeForm.roleId) return;
                  try {
                    setScopeSubmitting(true);
                    const res = await adminApi.assignUserRole({
                      userId: scopeUser.id,
                      roleId: scopeForm.roleId,
                      schoolId: isDeanRole ? (scopeForm.schoolId || undefined) : undefined,
                      departmentId: isDeptScopedRole ? (scopeForm.departmentId || undefined) : undefined,
                      programId: isDeptScopedRole ? (scopeForm.programId || undefined) : undefined,
                      batchId: isDeptScopedRole ? (scopeForm.batchId.trim() || undefined) : undefined,
                      academicYearId: isDeptScopedRole ? (scopeForm.academicYearId || undefined) : undefined,
                    });
                    if (res.data) {
                      setRecentAssignments((prev) => [res.data, ...prev]);
                    }
                    setToastMessage(`Assigned role to ${scopeUser.name}`);
                    setTimeout(() => setToastMessage(null), 3500);
                  } catch (err: any) {
                    await alertDialog({
                      title: 'Assignment Failed',
                      message: err?.message || 'Unable to assign scoped role.',
                      variant: 'danger',
                    });
                  } finally {
                    setScopeSubmitting(false);
                  }
                }}
                className="grid grid-cols-1 md:grid-cols-2"
                style={{ width: '100%', minWidth: 0, gap: '14px', boxSizing: 'border-box' }}
              >
                <Select
                  label="RBAC Role"
                  fullWidth
                  value={scopeForm.roleId}
                  onChange={(val) =>
                    setScopeForm({
                      roleId: val,
                      schoolId: '',
                      departmentId: '',
                      programId: '',
                      batchId: '',
                      academicYearId: '',
                    })
                  }
                  options={roles.map((r) => ({ value: r.id, label: r.name }))}
                  placeholder="Select role..."
                />

                {isGlobalRole && (
                  <div
                    className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 text-xs text-zinc-600 dark:text-zinc-400 md:col-span-2"
                    style={{ padding: '10px 12px', boxSizing: 'border-box' }}
                  >
                    Global role ({selectedRole?.name}) — applies institution-wide with no organizational scope filter required.
                  </div>
                )}

                {isDeanRole && (
                  <Select
                    label="Faculty / School Scope"
                    fullWidth
                    value={scopeForm.schoolId}
                    onChange={(val) => setScopeForm({ ...scopeForm, schoolId: val })}
                    options={[{ value: '', label: 'Select faculty / school...' }, ...schools.map((s) => ({ value: s.id, label: `${s.name} (${s.code})` }))]}
                  />
                )}

                {isDeptScopedRole && (
                  <>
                    <Select
                      label="Department Scope"
                      fullWidth
                      value={scopeForm.departmentId}
                      onChange={(val) => setScopeForm({ ...scopeForm, departmentId: val, programId: '' })}
                      options={[{ value: '', label: 'Select department...' }, ...departments.map((d) => ({ value: d.id, label: `${d.name} (${d.code})` }))]}
                    />
                    <Select
                      label="Program Scope (optional)"
                      fullWidth
                      value={scopeForm.programId}
                      onChange={(val) => setScopeForm({ ...scopeForm, programId: val })}
                      options={[{ value: '', label: 'All programs in department' }, ...filteredPrograms.map((p) => ({ value: p.id, label: `${p.name} (${p.code})` }))]}
                    />
                    <Select
                      label="Academic Year (optional)"
                      fullWidth
                      value={scopeForm.academicYearId}
                      onChange={(val) => setScopeForm({ ...scopeForm, academicYearId: val })}
                      options={[{ value: '', label: 'None' }, ...years.map((y) => ({ value: y.id, label: y.name }))]}
                    />
                    <Input
                      label="Batch ID (UUID, optional)"
                      placeholder="Optional batch UUID"
                      value={scopeForm.batchId}
                      onChange={(e) => setScopeForm({ ...scopeForm, batchId: e.target.value })}
                    />
                  </>
                )}
              </form>

          <div
            style={{
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              gap: '10px',
              paddingTop: '14px',
              borderTop: '1px solid var(--academic-border)',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            <span className="text-xs font-semibold text-zinc-900 dark:text-white">Revoke Role Assignment</span>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', flexWrap: 'wrap', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
              <div style={{ flex: 1, minWidth: '220px', boxSizing: 'border-box' }}>
                <Input
                  label="Assignment ID (UUID)"
                  placeholder="Enter user-role assignment UUID"
                  value={revokeAssignmentId}
                  onChange={(e) => setRevokeAssignmentId(e.target.value)}
                />
              </div>
              <Button
                type="button"
                variant="danger"
                size="md"
                disabled={!revokeAssignmentId.trim()}
                onClick={async () => {
                  const id = revokeAssignmentId.trim();
                  if (!id) return;
                  try {
                    await adminApi.revokeUserRole(id);
                    setRecentAssignments((prev) => prev.filter((a) => a.id !== id));
                    setRevokeAssignmentId('');
                    setToastMessage('Role assignment revoked.');
                    setTimeout(() => setToastMessage(null), 3500);
                  } catch (err: any) {
                    await alertDialog({
                      title: 'Revoke Failed',
                      message: err?.message || 'Unable to revoke role assignment.',
                      variant: 'danger',
                    });
                  }
                }}
              >
                Revoke
              </Button>
            </div>

            {recentAssignments.filter((a) => !scopeUser || a.userId === scopeUser.id).length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', width: '100%', minWidth: 0 }}>
                {recentAssignments
                  .filter((a) => !scopeUser || a.userId === scopeUser.id)
                  .map((a) => (
                    <div
                      key={a.id}
                      className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        padding: '8px 12px',
                        minWidth: 0,
                        boxSizing: 'border-box',
                      }}
                    >
                      <span className="font-mono text-[11px] text-zinc-700 dark:text-zinc-300 truncate">{a.id}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={async () => {
                          try {
                            await adminApi.revokeUserRole(a.id);
                            setRecentAssignments((prev) => prev.filter((item) => item.id !== a.id));
                          } catch (err: any) {
                            await alertDialog({
                              title: 'Revoke Failed',
                              message: err?.message || 'Unable to revoke role assignment.',
                              variant: 'danger',
                            });
                          }
                        }}
                      >
                        Revoke
                      </Button>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
          );
        })()}
      </Modal>
    </>
  );
}
