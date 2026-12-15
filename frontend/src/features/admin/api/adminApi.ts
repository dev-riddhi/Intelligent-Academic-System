import { request, type ApiResponse } from '@/api/client';

export interface AdminStatsData {
  totalStudents: number;
  totalFaculty: number;
  totalCourses: number;
  totalDepartments: number;
  dailyAttendanceRate: string;
  systemHealth: string;
  activeTerm: string;
}

export interface AdminMetricsData {
  retentionRate: string;
  graduationRate4Yr: string;
  studentFacultyRatio: string;
  campusCapacity: string;
  researchFundingYTD: string;
}

export interface AdminUserItem {
  id: string;
  userId?: string;
  userName: string;
  email: string;
  role: string;
  roleType?: string;
  subRole?: string;
  firstName: string;
  lastName: string;
  name?: string;
  phoneNumber?: string;
  employeeCode?: string;
  studentCode?: string;
  rollNumber?: string;
  designation?: string;
  isActive: boolean;
  isVerified: boolean;
  department?: string;
}

export interface AdminSchoolItem {
  id: string;
  name: string;
  code: string;
  description?: string;
}

export interface AdminRoomItem {
  id: string;
  building: string;
  roomNumber: string;
  capacity: number;
  roomType: 'CLASSROOM' | 'LAB' | 'EXAM_HALL' | 'AUDITORIUM';
  isAvailable: boolean;
}

export interface AdminPermissionItem {
  id: string;
  key?: string;
  code?: string;
  module: string;
  description?: string;
}

export interface AdminRoleItem {
  id: string;
  name: string;
  description?: string;
  rolePermissions?: Array<{
    permission?: {
      id: string;
      key?: string;
      code?: string;
      module?: string;
      description?: string;
    };
  }>;
}

export interface AdminUserRoleAssignment {
  id: string;
  userId: string;
  roleId: string;
  schoolId?: string | null;
  departmentId?: string | null;
  programId?: string | null;
  batchId?: string | null;
  academicYearId?: string | null;
  isActive: boolean;
}

export interface AdminDepartmentItem {
  id: string;
  schoolId?: string | null;
  name: string;
  code: string;
  description?: string;
  headOfDepartmentId?: string;
  school?: {
    id: string;
    name: string;
    code: string;
  };
}

export interface AdminProgramItem {
  id: string;
  departmentId: string;
  name: string;
  code: string;
  durationYears: number;
  description?: string;
  totalFee?: number | string | null;
  semesterFee?: number | string | null;
  department?: {
    id: string;
    name: string;
    code: string;
  };
}

export interface AdminCourseItem {
  id: string;
  name: string;
  code: string;
  credits: number;
  departmentId?: string;
  programId?: string;
  department?: {
    name: string;
    code: string;
  };
  program?: {
    name: string;
    code: string;
  };
}

export interface AdminAcademicYearItem {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export interface AdminSettingsData {
  institutionName: string;
  institutionCode?: string;
  currentTerm: string;
  gradingScale: string;
  attendanceMandatePercent: number;
  ferpaStrictPolicy: boolean;
  allowSelfRegistration?: boolean;
}

export interface AdminBackupItem {
  id: string;
  timestamp?: string;
  type?: string;
  sizeMb?: number;
  fileName?: string;
  sizeBytes?: number;
  createdAt?: string;
  status: string;
  location?: string;
}

export const adminApi = {
  getStats: (): Promise<ApiResponse<AdminStatsData>> =>
    request<ApiResponse<AdminStatsData>>('/admin/dashboard/stats'),

  getMetrics: (): Promise<ApiResponse<AdminMetricsData>> =>
    request<ApiResponse<AdminMetricsData>>('/admin/dashboard/metrics'),

  getUsers: (params?: { role?: string; q?: string; page?: number; limit?: number }): Promise<ApiResponse<AdminUserItem[]>> => {
    const queryParams: Record<string, string | number> = {};
    if (params?.role) queryParams.role = params.role;
    if (params?.q) queryParams.q = params.q;
    if (params?.page) queryParams.page = params.page;
    if (params?.limit) queryParams.limit = params.limit;
    return request<ApiResponse<AdminUserItem[]>>('/admin/users', { params: queryParams });
  },

  getEmployeeById: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/users/employee/${id}`),

  createEmployee: (data: Record<string, any>): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>('/admin/users/employee', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateEmployee: (id: string, data: Record<string, any>): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/users/employee/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteEmployee: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/users/employee/${id}`, {
      method: 'DELETE',
    }),

  getStudentById: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/users/student/${id}`),

  createStudent: (data: Record<string, any>): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>('/admin/users/student', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateStudent: (id: string, data: Record<string, any>): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/users/student/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteStudent: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/users/student/${id}`, {
      method: 'DELETE',
    }),

  getRoles: (): Promise<ApiResponse<AdminRoleItem[]>> =>
    request<ApiResponse<AdminRoleItem[]>>('/admin/users/roles'),

  getPermissions: (): Promise<ApiResponse<AdminPermissionItem[]>> =>
    request<ApiResponse<AdminPermissionItem[]>>('/admin/users/permissions'),

  createRole: (data: {
    name: string;
    description?: string;
    permissionIds: string[];
  }): Promise<ApiResponse<AdminRoleItem>> =>
    request<ApiResponse<AdminRoleItem>>('/admin/users/roles', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateRole: (
    id: string,
    data: { name?: string; description?: string; permissionIds?: string[] }
  ): Promise<ApiResponse<AdminRoleItem>> =>
    request<ApiResponse<AdminRoleItem>>(`/admin/users/roles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteRole: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/users/roles/${id}`, {
      method: 'DELETE',
    }),

  assignUserRole: (data: {
    userId: string;
    roleId: string;
    schoolId?: string;
    departmentId?: string;
    programId?: string;
    batchId?: string;
    academicYearId?: string;
  }): Promise<ApiResponse<AdminUserRoleAssignment>> =>
    request<ApiResponse<AdminUserRoleAssignment>>('/admin/users/user-roles', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  revokeUserRole: (id: string): Promise<ApiResponse<AdminUserRoleAssignment>> =>
    request<ApiResponse<AdminUserRoleAssignment>>(`/admin/users/user-roles/${id}`, {
      method: 'DELETE',
    }),

  getSchools: (): Promise<ApiResponse<AdminSchoolItem[]>> =>
    request<ApiResponse<AdminSchoolItem[]>>('/admin/departments/schools'),

  createSchool: (data: { name: string; code: string; description?: string }): Promise<ApiResponse<AdminSchoolItem>> =>
    request<ApiResponse<AdminSchoolItem>>('/admin/departments/schools', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateSchool: (id: string, data: Partial<{ name: string; code: string; description?: string }>): Promise<ApiResponse<AdminSchoolItem>> =>
    request<ApiResponse<AdminSchoolItem>>(`/admin/departments/schools/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteSchool: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/departments/schools/${id}`, {
      method: 'DELETE',
    }),

  getRooms: (): Promise<ApiResponse<AdminRoomItem[]>> =>
    request<ApiResponse<AdminRoomItem[]>>('/admin/departments/rooms'),

  createRoom: (data: {
    building: string;
    roomNumber: string;
    capacity: number;
    roomType: 'CLASSROOM' | 'LAB' | 'EXAM_HALL' | 'AUDITORIUM';
    isAvailable?: boolean;
  }): Promise<ApiResponse<AdminRoomItem>> =>
    request<ApiResponse<AdminRoomItem>>('/admin/departments/rooms', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateRoom: (
    id: string,
    data: Partial<{
      building: string;
      roomNumber: string;
      capacity: number;
      roomType: 'CLASSROOM' | 'LAB' | 'EXAM_HALL' | 'AUDITORIUM';
      isAvailable: boolean;
    }>
  ): Promise<ApiResponse<AdminRoomItem>> =>
    request<ApiResponse<AdminRoomItem>>(`/admin/departments/rooms/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteRoom: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/departments/rooms/${id}`, {
      method: 'DELETE',
    }),

  getDepartments: (): Promise<ApiResponse<AdminDepartmentItem[]>> =>
    request<ApiResponse<AdminDepartmentItem[]>>('/admin/departments'),

  createDepartment: (data: { schoolId?: string; name: string; code: string; description?: string }): Promise<ApiResponse<AdminDepartmentItem>> =>
    request<ApiResponse<AdminDepartmentItem>>('/admin/departments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateDepartment: (id: string, data: Partial<{ schoolId?: string; name: string; code: string; description?: string }>): Promise<ApiResponse<AdminDepartmentItem>> =>
    request<ApiResponse<AdminDepartmentItem>>(`/admin/departments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteDepartment: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/departments/${id}`, {
      method: 'DELETE',
    }),

  getPrograms: (): Promise<ApiResponse<AdminProgramItem[]>> =>
    request<ApiResponse<AdminProgramItem[]>>('/admin/departments/programs'),

  createProgram: (data: {
    departmentId: string;
    name: string;
    code: string;
    durationYears: number;
    description?: string;
    totalFee?: number;
    semesterFee?: number;
  }): Promise<ApiResponse<AdminProgramItem>> =>
    request<ApiResponse<AdminProgramItem>>('/admin/departments/programs', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateProgram: (
    id: string,
    data: Partial<{
      departmentId: string;
      name: string;
      code: string;
      durationYears: number;
      description?: string;
      totalFee?: number;
      semesterFee?: number;
    }>
  ): Promise<ApiResponse<AdminProgramItem>> =>
    request<ApiResponse<AdminProgramItem>>(`/admin/departments/programs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteProgram: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/departments/programs/${id}`, {
      method: 'DELETE',
    }),

  getCourses: (): Promise<ApiResponse<AdminCourseItem[]>> =>
    request<ApiResponse<AdminCourseItem[]>>('/admin/departments/courses'),

  createCourse: (data: { departmentId: string; programId: string; name: string; code: string; credits: number }): Promise<ApiResponse<AdminCourseItem>> =>
    request<ApiResponse<AdminCourseItem>>('/admin/departments/courses', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateCourse: (id: string, data: Partial<{ departmentId: string; programId: string; name: string; code: string; credits: number }>): Promise<ApiResponse<AdminCourseItem>> =>
    request<ApiResponse<AdminCourseItem>>(`/admin/departments/courses/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteCourse: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/departments/courses/${id}`, {
      method: 'DELETE',
    }),

  getYears: (): Promise<ApiResponse<AdminAcademicYearItem[]>> =>
    request<ApiResponse<AdminAcademicYearItem[]>>('/admin/departments/years'),

  createYear: (data: { name: string; startDate: string; endDate: string; isCurrent?: boolean }): Promise<ApiResponse<AdminAcademicYearItem>> =>
    request<ApiResponse<AdminAcademicYearItem>>('/admin/departments/years', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateYear: (id: string, data: Partial<{ name: string; startDate: string; endDate: string; isCurrent?: boolean }>): Promise<ApiResponse<AdminAcademicYearItem>> =>
    request<ApiResponse<AdminAcademicYearItem>>(`/admin/departments/years/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteYear: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/departments/years/${id}`, {
      method: 'DELETE',
    }),

  getSettings: (): Promise<ApiResponse<AdminSettingsData>> =>
    request<ApiResponse<AdminSettingsData>>('/admin/system/settings'),

  updateSettings: (data: Partial<AdminSettingsData>): Promise<ApiResponse<AdminSettingsData>> =>
    request<ApiResponse<AdminSettingsData>>('/admin/system/settings', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  getBackups: (): Promise<ApiResponse<AdminBackupItem[]>> =>
    request<ApiResponse<AdminBackupItem[]>>('/admin/system/backups'),

  createBackup: (): Promise<ApiResponse<AdminBackupItem>> =>
    request<ApiResponse<AdminBackupItem>>('/admin/system/backups', {
      method: 'POST',
    }),
};

export default adminApi;
