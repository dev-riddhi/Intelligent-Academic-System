import { useState, useEffect, useMemo } from 'react';
import {
  UserPlus,
  Trash2,
  Pencil,
  Loader2,
  GraduationCap,
  Briefcase,
  Search,
  CheckCircle2,
  Shield,
} from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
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
  Input,
} from '@/components/common';
import {
  adminApi,
  type AdminUserItem,
  type AdminDepartmentItem,
  type AdminRoleItem,
  type AdminPermissionItem,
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
  assignedRoles?: AdminRoleItem[];
}

const PAGE_SIZE = 10;

export default function AdminUsers() {
  const { confirm: confirmDialog, alert: alertDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<FormattedUser[]>([]);
  const [departments, setDepartments] = useState<AdminDepartmentItem[]>([]);
  const [roles, setRoles] = useState<AdminRoleItem[]>([]);
  const [permissions, setPermissions] = useState<AdminPermissionItem[]>([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [isRolesModalOpen, setIsRolesModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [newRolePermIds, setNewRolePermIds] = useState<string[]>([]);
  const [isSavingRole, setIsSavingRole] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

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
      const [usersRes, deptsRes, rolesRes, permsRes] = await Promise.allSettled([
        adminApi.getUsers({
          role: roleFilter === 'All' ? undefined : roleFilter.toLowerCase(),
          q: search.trim() || undefined,
        }),
        adminApi.getDepartments(),
        adminApi.getRoles(),
        adminApi.getPermissions(),
      ]);

      if (deptsRes.status === 'fulfilled' && deptsRes.value.data) {
        setDepartments(deptsRes.value.data);
      }
      if (rolesRes.status === 'fulfilled' && rolesRes.value.data) {
        setRoles(rolesRes.value.data);
      }
      if (permsRes.status === 'fulfilled' && permsRes.value.data) {
        setPermissions(permsRes.value.data);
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
            assignedRoles: u.assignedRoles || [],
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
            roleIds: selectedRoleIds,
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
          roleIds: selectedRoleIds,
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

  const startIndex = users.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endIndex = Math.min(currentPage * PAGE_SIZE, users.length);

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
          Users
        </h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <Button
            variant="secondary"
            size="md"
            leftIcon={<Shield style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            onClick={() => setIsRolesModalOpen(true)}
          >
            Manage Roles
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={<UserPlus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
            onClick={() => {
              setSelectedRoleIds([]);
              openCreateModal();
            }}
          >
            Add User
          </Button>
        </div>
      </section>

      <section style={{ width: '100%', minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', boxSizing: 'border-box' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', flex: 1, minWidth: 0, boxSizing: 'border-box' }}>
          <div
            className="rounded border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 focus-within:border-black dark:focus-within:border-white transition-colors"
            style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', maxWidth: '320px', minWidth: 0, height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
          >
            <Search className="text-zinc-400 pointer-events-none" style={{ width: '14px', height: '14px', flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Search name, email, code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="text-xs text-zinc-900 dark:text-white placeholder-zinc-400 bg-transparent outline-none"
              style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded outline-none cursor-pointer"
            style={{ height: '36px', padding: '6px 12px', minWidth: '140px', boxSizing: 'border-box' }}
          >
            <option value="All">All Roles</option>
            <option value="student">Students</option>
            <option value="employee">Employees</option>
            <option value="admin">Administrators</option>
          </select>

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
                  <TableHead align="right" style={{ width: '110px', padding: '12px 16px' }}>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px 0', gap: '8px', boxSizing: 'border-box' }} className="text-zinc-500 text-xs">
                        <Loader2 style={{ width: '16px', height: '16px', flexShrink: 0 }} className="animate-spin text-zinc-400" />
                        <span>Loading users...</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : paginatedUsers.length === 0 ? (
                  <TableEmptyState title="No users found" colSpan={5} />
                ) : (
                  paginatedUsers.map((u) => (
                    <TableRow key={u.id}>
                      <TableCell style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, width: '100%' }}>
                          <Avatar style={{ width: '32px', height: '32px', flexShrink: 0 }}>
                            <AvatarFallback className="bg-zinc-100 dark:bg-white/10 text-zinc-900 dark:text-white text-xs font-bold">
                              {u.name.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0, flex: 1 }}>
                            <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate">
                              {u.name}
                            </span>
                            <span className="text-[11px] font-mono text-zinc-500 truncate">
                              {u.email}
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell style={{ padding: '12px 12px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start', minWidth: 0 }}>
                          <Badge variant={u.role === 'admin' ? 'neutral' : u.role === 'student' ? 'scholar' : 'success'} size="sm">
                            {u.role.toUpperCase()}
                          </Badge>
                          <span className="text-[10px] text-zinc-500 truncate" style={{ maxWidth: '130px' }}>
                            {u.subRole}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="text-xs font-mono text-zinc-700 dark:text-zinc-300 truncate block">
                          {u.code}
                        </span>
                      </TableCell>

                      <TableCell style={{ padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-800 dark:text-zinc-200 truncate block">
                          {u.department}
                        </span>
                      </TableCell>

                      <TableCell align="right" style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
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

      <section style={{ width: '100%', minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px', boxSizing: 'border-box' }}>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          Showing {startIndex}–{endIndex} of {users.length}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', boxSizing: 'border-box' }}>
          <Button variant="secondary" size="sm" disabled={currentPage <= 1} onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}>
            Previous
          </Button>
          <span className="text-xs font-mono text-zinc-600 dark:text-zinc-400" style={{ padding: '0 8px' }}>
            {currentPage} / {totalPages}
          </span>
          <Button variant="secondary" size="sm" disabled={currentPage >= totalPages} onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}>
            Next
          </Button>
        </div>
      </section>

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
            <div
              className="rounded-lg bg-zinc-100 dark:bg-white/5 border border-zinc-200 dark:border-white/10"
              style={{ width: '100%', maxWidth: '320px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', padding: '8px', boxSizing: 'border-box' }}
            >
              <button
                type="button"
                onClick={() => setNewUserType('employee')}
                className={`text-xs font-semibold rounded-md transition-all cursor-pointer ${newUserType === 'employee' ? 'bg-white dark:bg-zinc-800 text-black dark:text-white shadow-xs' : 'text-zinc-500 hover:text-black dark:hover:text-white'}`}
                style={{ height: '32px', padding: '6px 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxSizing: 'border-box' }}
              >
                <Briefcase style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                <span>Staff</span>
              </button>
              <button
                type="button"
                onClick={() => setNewUserType('student')}
                className={`text-xs font-semibold rounded-md transition-all cursor-pointer ${newUserType === 'student' ? 'bg-white dark:bg-zinc-800 text-black dark:text-white shadow-xs' : 'text-zinc-500 hover:text-black dark:hover:text-white'}`}
                style={{ height: '32px', padding: '6px 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', boxSizing: 'border-box' }}
              >
                <GraduationCap style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                <span>Student</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2" style={{ width: '100%', minWidth: 0, gap: '16px', boxSizing: 'border-box' }}>
            {!editingUser && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                <label className="text-xs font-semibold text-zinc-900 dark:text-white">Username</label>
                <input
                  type="text"
                  required
                  value={formData.userName}
                  onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                  className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none transition-colors"
                  style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                />
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Email Address</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none transition-colors"
                style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
              />
            </div>

            {!editingUser && (
              <div style={{ minWidth: 0, boxSizing: 'border-box' }}>
                <Input
                  label="Password"
                  type="password"
                  required
                  minLength={6}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  style={{ height: '36px' }}
                />
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Phone Number</label>
              <input
                type="tel"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none transition-colors"
                style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">First Name</label>
              <input
                type="text"
                required
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none transition-colors"
                style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
              <label className="text-xs font-semibold text-zinc-900 dark:text-white">Last Name</label>
              <input
                type="text"
                required
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none transition-colors"
                style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
              />
            </div>

            {newUserType === 'employee' ? (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                  <label className="text-xs font-semibold text-zinc-900 dark:text-white">Department</label>
                  <select
                    value={formData.departmentId}
                    onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                    className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md outline-none cursor-pointer"
                    style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name} ({d.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                  <label className="text-xs font-semibold text-zinc-900 dark:text-white">Role Specialization</label>
                  <select
                    value={formData.roleType}
                    onChange={(e) => setFormData({ ...formData, roleType: e.target.value })}
                    className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md outline-none cursor-pointer"
                    style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                  >
                    <option value="TEACHER">Teacher</option>
                    <option value="IT">IT Systems</option>
                    <option value="ACCOUNTS">Accounts / Finance</option>
                    <option value="STAFF">General Staff</option>
                  </select>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                  <label className="text-xs font-semibold text-zinc-900 dark:text-white">
                    Assigned Roles (Multiple allowed)
                  </label>
                  <div
                    className="bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md"
                    style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', padding: '10px 12px', minWidth: 0, boxSizing: 'border-box' }}
                  >
                    {roles.length === 0 ? (
                      <span className="text-xs text-zinc-400">No custom roles created yet. Use "Manage Roles" to create one.</span>
                    ) : (
                      roles.map((r) => {
                        const checked = selectedRoleIds.includes(r.id);
                        return (
                          <label
                            key={r.id}
                            className="text-xs text-zinc-800 dark:text-zinc-200 cursor-pointer select-none"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 8px', borderRadius: '4px', border: '1px solid rgba(161,161,170,0.25)' }}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setSelectedRoleIds((prev) => [...prev, r.id]);
                                } else {
                                  setSelectedRoleIds((prev) => prev.filter((id) => id !== r.id));
                                }
                              }}
                            />
                            <span>{r.name}</span>
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                  <label className="text-xs font-semibold text-zinc-900 dark:text-white">Designation</label>
                  <input
                    type="text"
                    required
                    value={formData.designation}
                    onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none transition-colors"
                    style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                  />
                </div>

                {!editingUser && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                    <label className="text-xs font-semibold text-zinc-900 dark:text-white">Employee Code</label>
                    <input
                      type="text"
                      required
                      value={formData.employeeCode}
                      onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })}
                      className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none transition-colors"
                      style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                    />
                  </div>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                  <label className="text-xs font-semibold text-zinc-900 dark:text-white">Employment Type</label>
                  <select
                    value={formData.employmentType}
                    onChange={(e) => setFormData({ ...formData, employmentType: e.target.value })}
                    className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md outline-none cursor-pointer"
                    style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                  >
                    <option value="FULL_TIME">Full-Time</option>
                    <option value="PART_TIME">Part-Time</option>
                    <option value="CONTRACT">Contract</option>
                    <option value="ADJUNCT">Adjunct</option>
                  </select>
                </div>
              </>
            ) : (
              <>
                {!editingUser && (
                  <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                      <label className="text-xs font-semibold text-zinc-900 dark:text-white">Student Code</label>
                      <input
                        type="text"
                        required
                        value={formData.studentCode}
                        onChange={(e) => setFormData({ ...formData, studentCode: e.target.value })}
                        className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none"
                        style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                      <label className="text-xs font-semibold text-zinc-900 dark:text-white">Roll Number</label>
                      <input
                        type="text"
                        required
                        value={formData.rollNumber}
                        onChange={(e) => setFormData({ ...formData, rollNumber: e.target.value })}
                        className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none"
                        style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                      <label className="text-xs font-semibold text-zinc-900 dark:text-white">Date of Birth</label>
                      <input
                        type="date"
                        required
                        value={formData.dateOfBirth}
                        onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                        className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none"
                        style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                      <label className="text-xs font-semibold text-zinc-900 dark:text-white">Gender</label>
                      <select
                        value={formData.gender}
                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                        className="text-xs bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white rounded-md outline-none cursor-pointer"
                        style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                      >
                        <option value="MALE">Male</option>
                        <option value="FEMALE">Female</option>
                        <option value="OTHER">Other</option>
                      </select>
                    </div>
                  </>
                )}

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                  <label className="text-xs font-semibold text-zinc-900 dark:text-white">Guardian Name</label>
                  <input
                    type="text"
                    value={formData.guardianName}
                    onChange={(e) => setFormData({ ...formData, guardianName: e.target.value })}
                    className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none"
                    style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                  <label className="text-xs font-semibold text-zinc-900 dark:text-white">Guardian Phone</label>
                  <input
                    type="tel"
                    value={formData.guardianPhone}
                    onChange={(e) => setFormData({ ...formData, guardianPhone: e.target.value })}
                    className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none"
                    style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: 0, boxSizing: 'border-box' }}>
                  <label className="text-xs font-semibold text-zinc-900 dark:text-white">Address</label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="text-xs text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md focus:border-black dark:focus:border-white outline-none"
                    style={{ width: '100%', height: '36px', padding: '8px 14px', boxSizing: 'border-box' }}
                  />
                </div>
              </>
            )}
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={isRolesModalOpen}
        onClose={() => setIsRolesModalOpen(false)}
        title="Roles & Permissions"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newRoleName.trim()) return;
              try {
                setIsSavingRole(true);
                await adminApi.createRole({
                  name: newRoleName.trim(),
                  description: newRoleDesc.trim() || undefined,
                  permissionIds: newRolePermIds,
                });
                setNewRoleName('');
                setNewRoleDesc('');
                setNewRolePermIds([]);
                await fetchUsers();
              } catch (err: any) {
                await alertDialog({
                  title: 'Role Creation Failed',
                  message: err.message || 'Could not create role.',
                  variant: 'danger',
                });
              } finally {
                setIsSavingRole(false);
              }
            }}
            className="border border-zinc-200 dark:border-zinc-800 rounded-md bg-zinc-50/50 dark:bg-zinc-900/50"
            style={{ display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', boxSizing: 'border-box' }}
          >
            <div className="text-xs font-semibold text-zinc-900 dark:text-white">Create New Role</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px' }}>
              <input
                type="text"
                required
                placeholder="Role name (e.g. Exam Coordinator)"
                value={newRoleName}
                onChange={(e) => setNewRoleName(e.target.value)}
                className="text-xs text-zinc-900 dark:text-white bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              />
              <input
                type="text"
                placeholder="Description (optional)"
                value={newRoleDesc}
                onChange={(e) => setNewRoleDesc(e.target.value)}
                className="text-xs text-zinc-900 dark:text-white bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-md outline-none"
                style={{ height: '36px', padding: '8px 12px', boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <span className="text-[11px] font-medium text-zinc-500">Permissions</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', maxHeight: '140px', overflowY: 'auto' }}>
                {permissions.map((p) => {
                  const checked = newRolePermIds.includes(p.id);
                  return (
                    <label
                      key={p.id}
                      className="text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer select-none"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '4px 8px', borderRadius: '4px', border: '1px solid rgba(161,161,170,0.25)' }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setNewRolePermIds((prev) => [...prev, p.id]);
                          } else {
                            setNewRolePermIds((prev) => prev.filter((id) => id !== p.id));
                          }
                        }}
                      />
                      <span>{p.name}</span>
                    </label>
                  );
                })}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" variant="primary" size="sm" disabled={isSavingRole}>
                {isSavingRole ? 'Creating...' : 'Create Role'}
              </Button>
            </div>
          </form>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div className="text-xs font-semibold text-zinc-900 dark:text-white">Existing Roles ({roles.length})</div>
            {roles.length === 0 ? (
              <div className="text-xs text-zinc-500">No roles defined yet.</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '220px', overflowY: 'auto' }}>
                {roles.map((r) => (
                  <div
                    key={r.id}
                    className="border border-zinc-200 dark:border-zinc-800 rounded-md"
                    style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '10px 12px', boxSizing: 'border-box' }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', minWidth: 0 }}>
                      <div className="text-xs font-semibold text-zinc-900 dark:text-white truncate">{r.name}</div>
                      <div className="text-[11px] text-zinc-500 truncate">
                        {r.permissions && r.permissions.length > 0
                          ? r.permissions.map((p) => p.name).join(', ')
                          : 'No permissions'}
                      </div>
                    </div>
                    {!r.isSystem && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={async () => {
                          await adminApi.deleteRole(r.id);
                          await fetchUsers();
                        }}
                      >
                        <Trash2 style={{ width: '14px', height: '14px' }} />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Modal>
    </>
  );
}
