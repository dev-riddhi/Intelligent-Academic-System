import { AddAdminPanel } from './AddAdminPanel';
import { ResetPasswordButton } from '../../components/ResetPasswordButton';
import { useStaffAccess } from '@/pages/employee/provider/StaffAccess';
import { useState, useEffect, useMemo } from 'react';
import { ShieldPlus, UserPlus, GraduationCap, Briefcase } from 'lucide-react';
import { Link } from 'react-router-dom';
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
  TableLoadingState,
  Modal,
  ModalFooter,
  PageHeader,
  ListToolbar,
  FormField,
  Checkbox,
  FormGrid,
  FormStack,
  Select,
  RowActions,
  Input,
  Pagination,
  Notice,
  Tabs,
  MultiSelect,
} from '@/components/common';
import {
  adminApi,
  type AdminDepartmentItem,
  type AdminRoleItem,
} from './api';
import { useDialog } from '@/provider/dialogContext';

interface FormattedUser {
  id: string;
  name: string;
  email: string;
  userType: string;
  subRole: string;
  department: string;
  code: string;
  status: 'Active' | 'Suspended';
  assignedRoles?: AdminRoleItem[];
}

const PAGE_SIZE = 10;

const ROLE_FILTER_OPTIONS = [
  { value: 'All', label: 'All Roles' },
  { value: 'student', label: 'Students' },
  { value: 'employee', label: 'Employees' },
  { value: 'admin', label: 'Administrators' },
];

const EMPLOYMENT_TYPE_OPTIONS = [
  { value: 'FULL_TIME', label: 'Full-Time' },
  { value: 'PART_TIME', label: 'Part-Time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'ADJUNCT', label: 'Adjunct' },
];

const GENDER_OPTIONS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
];

export default function AdminUsers() {
  const { admin, can, base } = useStaffAccess();
  const [addingAdmin, setAddingAdmin] = useState(false);
  const canWrite = can('users:write');
  const { confirm: confirmDialog, alert: alertDialog } = useDialog();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<FormattedUser[]>([]);
  const [departments, setDepartments] = useState<AdminDepartmentItem[]>([]);
  const [roles, setRoles] = useState<AdminRoleItem[]>([]);
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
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

  const fetchUsers = async (query = search) => {
    try {
      setLoading(true);
      const [usersRes, deptsRes, rolesRes] = await Promise.allSettled([
        adminApi.getUsers({
          userType: roleFilter === 'All' ? undefined : roleFilter.toLowerCase(),
          q: query.trim() || undefined,
        }),
        adminApi.getUserDepartments(),
        can('roles:write') ? adminApi.getRoles() : { data: [] },
      ]);

      if (deptsRes.status === 'fulfilled' && deptsRes.value.data) {
        setDepartments(deptsRes.value.data);
      }
      if (rolesRes.status === 'fulfilled' && rolesRes.value.data) {
        setRoles(rolesRes.value.data);
      }

      if (usersRes.status === 'fulfilled' && usersRes.value.data) {
        const raw = usersRes.value.data;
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

          const userType = (u.userType || 'user').toLowerCase();
          const subRoleStr =
            u.subRole ||
            u.assignedRoles?.map((role) => role.name).join(', ') ||
            u.designation ||
            '—';

          return {
            id: u.id,
            name,
            email: u.email || '—',
            userType,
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
    setSelectedRoleIds([]);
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
    const isStudent = u.userType === 'student';
    setNewUserType(isStudent ? 'student' : 'employee');
    try {
      const res = isStudent
        ? await adminApi.getStudentById(u.id)
        : await adminApi.getEmployeeById(u.id);
      const detail = res.data || {};
      setSelectedRoleIds(detail.roleIds || []);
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
      if (u.userType === 'student') {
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
            isFaculty: formData.isFaculty,
            roleIds: can('roles:write') ? selectedRoleIds : undefined,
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
          isFaculty: formData.isFaculty,
          roleIds: can('roles:write') ? selectedRoleIds : undefined,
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

  return (
    <>
      {toastMessage && <Notice variant="success">{toastMessage}</Notice>}

      <PageHeader
        title="Users"
        actions={
          <div className="flex flex-wrap gap-2">
            {admin && (
              <Button variant="secondary" leftIcon={<ShieldPlus size={14} />} onClick={() => setAddingAdmin(true)}>
                Add Admin
              </Button>
            )}
            <Button
              variant="primary"
              size="md"
              leftIcon={<UserPlus style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
              disabled={!canWrite} onClick={() => {
                setSelectedRoleIds([]);
                openCreateModal();
              }}
            >
              Add User
            </Button>
          </div>
        }
      />

      {admin && addingAdmin && (
        <AddAdminPanel
          onClose={() => setAddingAdmin(false)}
          onCreated={email => {
            setAddingAdmin(false);
            setSearch('');
            setRoleFilter('admin');
            if (roleFilter === 'admin') void fetchUsers('');
            setToastMessage('Administrator created for ' + email);
            setTimeout(() => setToastMessage(null), 3500);
          }}
        />
      )}

      <form
        onSubmit={handleSearchSubmit}
        style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}
      >
        <ListToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search name, email, code..."
          filters={[
            {
              value: roleFilter,
              onChange: setRoleFilter,
              ariaLabel: 'Filter by role',
              minWidth: '140px',
              options: ROLE_FILTER_OPTIONS,
            },
          ]}
        >
          <Button type="submit" variant="secondary" size="md">
            Filter
          </Button>
        </ListToolbar>
      </form>

      <Card>
        <CardContent noPadding>
          <TableContainer>
            <Table minWidth="680px">
              <TableHeader>
                <TableRow isHeader>
                  <TableHead style={{ width: '210px', padding: '12px 16px' }}>Member</TableHead>
                  <TableHead style={{ width: '120px', padding: '12px 12px' }}>Role</TableHead>
                  <TableHead style={{ width: '110px', padding: '12px 12px' }}>ID / Code</TableHead>
                  <TableHead style={{ width: '140px', padding: '12px 12px' }}>Department</TableHead>
                  <TableHead align="right" style={{ width: '100px', padding: '12px 16px' }}>
                    Actions
                  </TableHead>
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
                      <TableCell style={{ width: '210px', padding: '12px 16px' }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            minWidth: 0,
                            width: '100%',
                          }}
                        >
                          <Avatar style={{ width: '32px', height: '32px', flexShrink: 0 }}>
                            <AvatarFallback className="bg-zinc-100 dark:bg-white/10 text-zinc-900 dark:text-white text-xs font-bold">
                              {u.name.slice(0, 2).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '2px',
                              minWidth: 0,
                              flex: 1,
                            }}
                          >
                            <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate">
                              {u.name}
                            </span>
                            <span className="text-[11px] font-mono text-zinc-500 truncate">
                              {u.email}
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell style={{ width: '120px', padding: '12px 12px' }}>
                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '4px',
                            alignItems: 'flex-start',
                            minWidth: 0,
                          }}
                        >
                          <Badge
                            variant={
                              u.userType === 'admin'
                                ? 'neutral'
                                : u.userType === 'student'
                                  ? 'scholar'
                                  : 'success'
                            }
                            size="sm"
                          >
                            {u.userType.toUpperCase()}
                          </Badge>
                          <span
                            className="text-[10px] text-zinc-500 truncate"
                            style={{ maxWidth: '130px' }}
                          >
                            {u.subRole}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell style={{ width: '110px', padding: '12px 12px' }}>
                        <span className="text-xs font-mono text-zinc-700 dark:text-zinc-300 truncate block">
                          {u.code}
                        </span>
                      </TableCell>

                      <TableCell style={{ width: '140px', padding: '12px 12px' }}>
                        <span className="text-xs text-zinc-800 dark:text-zinc-200 truncate block">
                          {u.department}
                        </span>
                      </TableCell>

                      <TableCell align="right" style={{ width: '100px', padding: '12px 16px' }}>
                        <RowActions
                          extra={<ResetPasswordButton userId={u.id} name={u.name} email={u.email} userType={u.userType} />}
                          editTitle="Edit User"
                          deleteTitle="Revoke User Access"
                          onEdit={canWrite && u.userType !== 'admin' ? () => openEditModal(u) : undefined}
                          onDelete={can('users:delete') && u.userType !== 'admin' ? () => handleDeleteUser(u) : undefined}
                        />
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
        page={currentPage}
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
          <ModalFooter
            formId="add-member-form"
            onCancel={() => setIsModalOpen(false)}
            submitLabel="Save User"
            isSubmitting={isSubmitting}
            submitDisabled={!formData.email}
          />
        }
      >
        <form id="add-member-form" onSubmit={handleSaveUser}>
          <FormStack>
            {!editingUser && (
              <Tabs
                activeTab={newUserType}
                onChange={(id) => setNewUserType(id === 'student' ? 'student' : 'employee')}
                tabs={[
                  { id: 'employee', label: 'Staff', icon: <Briefcase size={14} /> },
                  { id: 'student', label: 'Student', icon: <GraduationCap size={14} /> },
                ]}
                style={{ alignSelf: 'flex-start' }}
              />
            )}

            <FormGrid>
              {!editingUser && (
                <FormField label="Username" required>
                  <Input
                    required
                    value={formData.userName}
                    onChange={(e) => setFormData({ ...formData, userName: e.target.value })}
                  />
                </FormField>
              )}

              <FormField label="Email Address" required>
                <Input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </FormField>

              {!editingUser && (
                <FormField label="Password" required helperText="Minimum 6 characters.">
                  <Input
                    type="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </FormField>
              )}

              <FormField label="Phone Number">
                <Input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                />
              </FormField>

              <FormField label="First Name" required>
                <Input
                  required
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                />
              </FormField>

              <FormField label="Last Name" required>
                <Input
                  required
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                />
              </FormField>

              {newUserType === 'employee' ? (
                <>
                  <FormField label="Department">
                    <Select
                      value={formData.departmentId}
                      onChange={(e) => setFormData({ ...formData, departmentId: e.target.value })}
                      options={departments.map((d) => ({
                        value: d.id,
                        label: `${d.name} (${d.code})`,
                      }))}
                    />
                  </FormField>

                  {can('roles:write') && <FormField label="Assigned Roles (Multiple allowed)">
                    {roles.length === 0 ? (
                      <div className="text-xs text-zinc-500 dark:text-zinc-400">
                        No custom roles created yet.{' '}
                        <Link to={base + '/roles'} className="font-semibold text-zinc-900 dark:text-white underline">
                          Create a role
                        </Link>
                      </div>
                    ) : (
                      <MultiSelect
                        options={roles.map((role) => ({ value: role.id, label: role.name }))}
                        selectedValues={selectedRoleIds}
                        onChange={setSelectedRoleIds}
                      />
                    )}
                  </FormField>}

                  <FormField label="Designation" required>
                    <Input
                      required
                      value={formData.designation}
                      onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                    />
                  </FormField>

                  {!editingUser && (
                    <FormField label="Employee Code" required>
                      <Input
                        required
                        value={formData.employeeCode}
                        onChange={(e) =>
                          setFormData({ ...formData, employeeCode: e.target.value })
                        }
                      />
                    </FormField>
                  )}

                  <FormField label="Teaching">
                    <Checkbox
                      label="Faculty member (available for timetables)"
                      checked={formData.isFaculty}
                      onChange={(e) => setFormData({ ...formData, isFaculty: e.target.checked })}
                    />
                  </FormField>

                  <FormField label="Employment Type">
                    <Select
                      value={formData.employmentType}
                      onChange={(e) =>
                        setFormData({ ...formData, employmentType: e.target.value })
                      }
                      options={EMPLOYMENT_TYPE_OPTIONS}
                    />
                  </FormField>
                </>
              ) : (
                <>
                  {!editingUser && (
                    <>
                      <FormField label="Student Code" required>
                        <Input
                          required
                          value={formData.studentCode}
                          onChange={(e) =>
                            setFormData({ ...formData, studentCode: e.target.value })
                          }
                        />
                      </FormField>

                      <FormField label="Roll Number" required>
                        <Input
                          required
                          value={formData.rollNumber}
                          onChange={(e) =>
                            setFormData({ ...formData, rollNumber: e.target.value })
                          }
                        />
                      </FormField>

                      <FormField label="Date of Birth" required>
                        <Input
                          type="date"
                          required
                          value={formData.dateOfBirth}
                          onChange={(e) =>
                            setFormData({ ...formData, dateOfBirth: e.target.value })
                          }
                        />
                      </FormField>

                      <FormField label="Gender">
                        <Select
                          value={formData.gender}
                          onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                          options={GENDER_OPTIONS}
                        />
                      </FormField>
                    </>
                  )}

                  <FormField label="Guardian Name">
                    <Input
                      value={formData.guardianName}
                      onChange={(e) => setFormData({ ...formData, guardianName: e.target.value })}
                    />
                  </FormField>

                  <FormField label="Guardian Phone">
                    <Input
                      type="tel"
                      value={formData.guardianPhone}
                      onChange={(e) => setFormData({ ...formData, guardianPhone: e.target.value })}
                    />
                  </FormField>

                  <FormField label="Address">
                    <Input
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                  </FormField>
                </>
              )}
            </FormGrid>
          </FormStack>
        </form>
      </Modal>
    </>
  );
}
