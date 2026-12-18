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
  userType: string;
  roleIds?: string[];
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
  department?: string | { name?: string };
  assignedRoles?: AdminRoleItem[];
}

export interface AdminPermissionItem {
  id: string;
  name: string;
  description?: string | null;
  module: string;
}

export interface AdminRoleItem {
  id: string;
  name: string;
  description?: string | null;
  isSystem: boolean;
  salary?: number;
  permissions?: AdminPermissionItem[];
}

export interface AdminDepartmentItem {
  id: string;
  name: string;
  code: string;
  description?: string;
  headOfDepartmentId?: string;
}

export interface AdminProgramItem {
  id: string;
  departmentId: string;
  name: string;
  code: string;
  durationYears: number;
  description?: string;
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
  batchId?: string | null;
  semesterId?: string | null;
  department?: {
    name: string;
    code: string;
  };
  batch?: {
    id: string;
    name: string;
  } | null;
  semester?: {
    id: string;
    name: string;
    number: number;
  } | null;
}

export interface AdminAcademicYearItem {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
}

export interface AdminBatchItem {
  id: string;
  name: string;
  programId: string;
  academicYearId: string;
  totalFee?: string | number;
  program?: {
    id: string;
    name: string;
    code: string;
  };
  academicYear?: {
    id: string;
    name: string;
  };
  semesters?: Array<{
    id: string;
    name: string;
    number: number;
  }>;
}

export interface AdminBuildingItem {
  id: string;
  name: string;
  code: string;
  address?: string | null;
  floors: number;
  description?: string | null;
  rooms?: AdminRoomItem[];
}

export interface AdminRoomItem {
  id: string;
  buildingId: string;
  name: string;
  roomNumber: string;
  floor: number;
  capacity: number;
  roomType: string;
  isActive: boolean;
  building?: {
    id: string;
    name: string;
    code: string;
  };
}

export interface AdminSemesterItem {
  id: string;
  batchId?: string | null;
  name: string;
  number: number;
  batch?: {
    id: string;
    name: string;
  } | null;
}

export interface AdminTimetableItem {
  id: string; classId: string; batchId?: string | null; semesterId?: string | null; subjectId: string; facultyId: string;
  dayOfWeek: string; startTime: string; endTime: string; roomId?: string | null; roomNumber?: string | null;
  class?: AdminClassItem;
  batch?: { id: string; name: string; programId?: string; academicYearId?: string };
  semester?: { id: string; name: string; semesterNumber?: number };
  subject?: { id: string; name: string; code: string; credits: number };
  faculty?: { id: string; designation: string; user?: { firstName: string; lastName: string } };
  room?: AdminRoomItem | null;
}

type TimetableSession = Omit<AdminTimetableItem, 'id' | 'class' | 'batch' | 'semester' | 'subject' | 'faculty' | 'room' | 'subjectId'> &
  ({ subjectId: string; courseId?: never } | { courseId: string; subjectId?: never });

export interface AdminAccreditationStandard {
  code: string;
  title: string;
  status: string;
}

export interface AdminAccreditationData {
  status: string;
  accreditationBody: string;
  lastAuditDate?: string;
  lastReviewDate?: string;
  nextEvaluationDate?: string;
  nextRenewalDate?: string;
  complianceScore?: string;
  standards?: AdminAccreditationStandard[];
}

export interface AdminSettingsData {
  institutionName: string;
  institutionCode?: string;
  currentTerm: string;
  gradingScale: string;
  attendanceMandatePercent: number;
  ferpaStrictPolicy: boolean;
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
  createAdmin: (data: {
    firstName: string; lastName: string; userName: string; email: string; password: string;
  }): Promise<ApiResponse<{ id: string; userName: string; email: string; userType: 'ADMIN' }>> =>
    request('/admin/users/admin', { method: 'POST', body: JSON.stringify(data) }),
  resetPassword: (userId: string): Promise<{ success: boolean; message: string }> =>
    request(`/admin/users/${userId}/reset-password`, { method: 'POST' }),
  getUserDepartments: (): Promise<ApiResponse<AdminDepartmentItem[]>> => request('/admin/users/options'),
  getEnrollmentOptions: (): Promise<ApiResponse<{
    programs: AdminProgramItem[]; years: AdminAcademicYearItem[]; batches: AdminBatchItem[]; classes: AdminClassItem[];
  }>> => request('/admin/students/options'),
  getAttendanceOptions: (): Promise<ApiResponse<{
    batches: AdminBatchItem[]; semesters: AdminSemesterItem[]; subjects: Array<{ id: string; name: string; code: string }>;
  }>> => request('/admin/attendance/options'),
  getStats: (): Promise<ApiResponse<AdminStatsData>> =>
    request<ApiResponse<AdminStatsData>>('/admin/dashboard/stats'),

  getMetrics: (): Promise<ApiResponse<AdminMetricsData>> =>
    request<ApiResponse<AdminMetricsData>>('/admin/dashboard/metrics'),

  getUsers: (params?: { userType?: string; q?: string; page?: number; limit?: number }): Promise<ApiResponse<AdminUserItem[]>> => {
    const queryParams: Record<string, string | number> = {};
    if (params?.userType) queryParams.userType = params.userType;
    if (params?.q) queryParams.q = params.q;
    if (params?.page) queryParams.page = params.page;
    if (params?.limit) queryParams.limit = params.limit;
    return request<ApiResponse<AdminUserItem[]>>('/admin/users', { params: queryParams });
  },

  getEmployeeById: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/employees/${id}`),

  createEmployee: (data: Record<string, any>): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>('/admin/employees', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateEmployee: (id: string, data: Record<string, any>): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/employees/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteEmployee: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/employees/${id}`, {
      method: 'DELETE',
    }),

  getStudents: (params?: { q?: string; page?: number; limit?: number }): Promise<ApiResponse<AdminStudentItem[]>> =>
    request('/admin/students', { params }),

  getStudentById: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/students/${id}`),

  createStudent: (data: Record<string, any>): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>('/admin/students', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateStudent: (id: string, data: Record<string, any>): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/students/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteStudent: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/students/${id}`, {
      method: 'DELETE',
    }),

  getEnrollments: (params?: Partial<Omit<EnrollmentInput, 'enrollmentDate'>> & { limit?: number; offset?: number }): Promise<ApiResponse<AdminEnrollment[]>> =>
    request('/admin/enrollments', { params }),

  createEnrollment: (data: EnrollmentInput): Promise<ApiResponse<AdminEnrollment>> =>
    request('/admin/enrollments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateEnrollment: (id: string, data: Pick<EnrollmentInput, 'batchId' | 'classId' | 'status' | 'enrollmentDate'>): Promise<ApiResponse<AdminEnrollment>> =>
    request(`/admin/enrollments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  getDepartments: (): Promise<ApiResponse<AdminDepartmentItem[]>> =>
    request<ApiResponse<AdminDepartmentItem[]>>('/admin/departments'),

  createDepartment: (data: { name: string; code: string; description?: string }): Promise<ApiResponse<AdminDepartmentItem>> =>
    request<ApiResponse<AdminDepartmentItem>>('/admin/departments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateDepartment: (id: string, data: Partial<{ name: string; code: string; description?: string }>): Promise<ApiResponse<AdminDepartmentItem>> =>
    request<ApiResponse<AdminDepartmentItem>>(`/admin/departments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteDepartment: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/departments/${id}`, {
      method: 'DELETE',
    }),

  getPrograms: (): Promise<ApiResponse<AdminProgramItem[]>> =>
    request<ApiResponse<AdminProgramItem[]>>('/admin/programs'),

  createProgram: (data: { departmentId: string; name: string; code: string; durationYears: number; description?: string }): Promise<ApiResponse<AdminProgramItem>> =>
    request<ApiResponse<AdminProgramItem>>('/admin/programs', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateProgram: (id: string, data: Partial<{ departmentId: string; name: string; code: string; durationYears: number; description?: string }>): Promise<ApiResponse<AdminProgramItem>> =>
    request<ApiResponse<AdminProgramItem>>(`/admin/programs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteProgram: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/programs/${id}`, {
      method: 'DELETE',
    }),

  getCourses: (): Promise<ApiResponse<AdminCourseItem[]>> =>
    request<ApiResponse<AdminCourseItem[]>>('/admin/courses'),

  getCourseOptions: (): Promise<ApiResponse<{
    departments: AdminDepartmentItem[];
    batches: AdminBatchItem[];
    semesters: AdminSemesterItem[];
  }>> => request('/admin/courses/options'),

  createCourse: (data: { departmentId: string; batchId?: string | null; semesterId?: string | null; name: string; code: string; credits: number }): Promise<ApiResponse<AdminCourseItem>> =>
    request<ApiResponse<AdminCourseItem>>('/admin/courses', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateCourse: (id: string, data: Partial<{ departmentId: string; batchId?: string | null; semesterId?: string | null; name: string; code: string; credits: number }>): Promise<ApiResponse<AdminCourseItem>> =>
    request<ApiResponse<AdminCourseItem>>(`/admin/courses/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteCourse: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/courses/${id}`, {
      method: 'DELETE',
    }),

  getYears: (): Promise<ApiResponse<AdminAcademicYearItem[]>> =>
    request<ApiResponse<AdminAcademicYearItem[]>>('/admin/academic-years'),

  createYear: (data: { name: string; startDate: string; endDate: string; isCurrent?: boolean }): Promise<ApiResponse<AdminAcademicYearItem>> =>
    request<ApiResponse<AdminAcademicYearItem>>('/admin/academic-years', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateYear: (id: string, data: Partial<{ name: string; startDate: string; endDate: string; isCurrent?: boolean }>): Promise<ApiResponse<AdminAcademicYearItem>> =>
    request<ApiResponse<AdminAcademicYearItem>>(`/admin/academic-years/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteYear: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/academic-years/${id}`, {
      method: 'DELETE',
    }),

  getBatches: (programId?: string): Promise<ApiResponse<AdminBatchItem[]>> =>
    request<ApiResponse<AdminBatchItem[]>>('/admin/batches', {
      params: programId ? { programId } : undefined,
    }),

  createBatch: (data: { name: string; programId: string; academicYearId: string; totalFee?: number }): Promise<ApiResponse<AdminBatchItem>> =>
    request<ApiResponse<AdminBatchItem>>('/admin/batches', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateBatch: (id: string, data: Partial<{ name: string; programId: string; academicYearId: string; totalFee?: number }>): Promise<ApiResponse<AdminBatchItem>> =>
    request<ApiResponse<AdminBatchItem>>(`/admin/batches/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteBatch: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/batches/${id}`, {
      method: 'DELETE',
    }),

  getAccreditation: (): Promise<ApiResponse<AdminAccreditationData>> =>
    request<ApiResponse<AdminAccreditationData>>('/admin/accreditation'),

  getSettings: (): Promise<ApiResponse<AdminSettingsData>> =>
    request<ApiResponse<AdminSettingsData>>('/admin/settings'),

  updateSettings: (data: Partial<AdminSettingsData>): Promise<ApiResponse<AdminSettingsData>> =>
    request<ApiResponse<AdminSettingsData>>('/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  getBackups: (): Promise<ApiResponse<AdminBackupItem[]>> =>
    request<ApiResponse<AdminBackupItem[]>>('/admin/backups'),

  createBackup: (): Promise<ApiResponse<AdminBackupItem>> =>
    request<ApiResponse<AdminBackupItem>>('/admin/backups', {
      method: 'POST',
    }),

  getRoles: (): Promise<ApiResponse<AdminRoleItem[]>> =>
    request<ApiResponse<AdminRoleItem[]>>('/admin/roles'),

  getPermissions: (): Promise<ApiResponse<AdminPermissionItem[]>> =>
    request<ApiResponse<AdminPermissionItem[]>>('/admin/roles/permissions'),

  createRole: (data: { name: string; description?: string; salary?: number; permissionIds: string[] }): Promise<ApiResponse<AdminRoleItem>> =>
    request<ApiResponse<AdminRoleItem>>('/admin/roles', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateRole: (id: string, data: Partial<{ name: string; description: string; salary: number; permissionIds: string[] }>): Promise<ApiResponse<AdminRoleItem>> =>
    request<ApiResponse<AdminRoleItem>>(`/admin/roles/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  updateRoleSalary: (id: string, salary: number): Promise<ApiResponse<AdminRoleItem>> =>
    request<ApiResponse<AdminRoleItem>>(`/admin/roles/${id}/salary`, {
      method: 'PATCH',
      body: JSON.stringify({ salary }),
    }),

  deleteRole: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/roles/${id}`, {
      method: 'DELETE',
    }),

  assignUserRoles: (userId: string, roleIds: string[]): Promise<ApiResponse<AdminRoleItem[]>> =>
    request<ApiResponse<AdminRoleItem[]>>(`/admin/roles/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify({ roleIds }),
    }),

  getBuildings: (): Promise<ApiResponse<AdminBuildingItem[]>> =>
    request<ApiResponse<AdminBuildingItem[]>>('/admin/buildings'),

  createBuilding: (data: { name: string; code: string; address?: string; floors?: number; description?: string }): Promise<ApiResponse<AdminBuildingItem>> =>
    request<ApiResponse<AdminBuildingItem>>('/admin/buildings', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateBuilding: (id: string, data: Partial<{ name: string; code: string; address: string; floors: number; description: string }>): Promise<ApiResponse<AdminBuildingItem>> =>
    request<ApiResponse<AdminBuildingItem>>(`/admin/buildings/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteBuilding: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/buildings/${id}`, {
      method: 'DELETE',
    }),

  getRooms: (buildingId?: string): Promise<ApiResponse<AdminRoomItem[]>> =>
    request<ApiResponse<AdminRoomItem[]>>('/admin/rooms', {
      params: buildingId ? { buildingId } : undefined,
    }),

  createRoom: (data: { buildingId: string; name: string; roomNumber: string; floor?: number; capacity?: number; roomType?: string; isActive?: boolean }): Promise<ApiResponse<AdminRoomItem>> =>
    request<ApiResponse<AdminRoomItem>>('/admin/rooms', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateRoom: (id: string, data: Partial<{ buildingId: string; name: string; roomNumber: string; floor: number; capacity: number; roomType: string; isActive: boolean }>): Promise<ApiResponse<AdminRoomItem>> =>
    request<ApiResponse<AdminRoomItem>>(`/admin/rooms/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  deleteRoom: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/rooms/${id}`, {
      method: 'DELETE',
    }),

  getSemesters: (batchId?: string): Promise<ApiResponse<AdminSemesterItem[]>> =>
    request<ApiResponse<AdminSemesterItem[]>>('/admin/semesters', {
      params: batchId ? { batchId } : undefined,
    }),

  getTimetables: (filters?: string | { classId?: string; batchId?: string; semesterId?: string }): Promise<ApiResponse<AdminTimetableItem[]>> => {
    const params = typeof filters === 'string' ? { classId: filters } : filters;
    return request('/admin/timetable', { params: params && Object.keys(params).length > 0 ? params : undefined });
  },
  getTimetableTeachers: (): Promise<ApiResponse<Array<{ id: string; departmentId?: string; designation: string; department?: { id: string; name: string; code: string } | null; user?: { firstName: string; lastName: string } }>>> => request('/admin/timetable/teachers'),
  getTimetableSubjects: (): Promise<ApiResponse<Array<{ id: string; departmentId?: string; name: string; code: string; credits: number }>>> => request('/admin/timetable/subjects'),
  createTimetable: (data: TimetableSession): Promise<ApiResponse<AdminTimetableItem>> =>
    request('/admin/timetable', { method: 'POST', body: JSON.stringify(data) }),
  updateTimetable: (id: string, data: Partial<TimetableSession>): Promise<ApiResponse<AdminTimetableItem>> =>
    request(`/admin/timetable/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteTimetable: (id: string): Promise<ApiResponse<{ id: string }>> => request(`/admin/timetable/${id}`, { method: 'DELETE' }),

  // Classes
  getClasses: (batchId?: string): Promise<ApiResponse<AdminClassItem[]>> =>
    request('/admin/classes', { params: batchId ? { batchId } : undefined }),
  createClass: (data: { batchId: string; name: string; section?: string; capacity?: number }): Promise<ApiResponse<AdminClassItem>> =>
    request('/admin/classes', { method: 'POST', body: JSON.stringify(data) }),
  updateClass: (id: string, data: Partial<{ batchId: string; name: string; section?: string; capacity?: number }>): Promise<ApiResponse<AdminClassItem>> =>
    request(`/admin/classes/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteClass: (id: string): Promise<ApiResponse<any>> =>
    request(`/admin/classes/${id}`, { method: 'DELETE' }),

  // Attendance (Students & Employees)
  getAttendanceStudentsDirectory: (): Promise<ApiResponse<any[]>> =>
    request('/admin/attendance/students/directory'),
  getStudentAttendance: (params?: { batchId?: string; semesterId?: string; subjectId?: string; date?: string }): Promise<ApiResponse<any[]>> =>
    request('/admin/attendance/students', { params }),
  markStudentAttendance: (data: { batchId: string; semesterId: string; subjectId: string; date: string; records: Array<{ studentId: string; status: string; remarks?: string }> }): Promise<ApiResponse<any[]>> =>
    request('/admin/attendance/students', { method: 'POST', body: JSON.stringify(data) }),
  getAttendanceEmployeesDirectory: (): Promise<ApiResponse<any[]>> =>
    request('/admin/attendance/employees/directory'),
  getEmployeeAttendance: (date?: string): Promise<ApiResponse<any[]>> =>
    request('/admin/attendance/employees', { params: date ? { date } : undefined }),
  markEmployeeAttendance: (data: { date: string; records: Array<{ employeeId: string; status: string; remarks?: string }> }): Promise<ApiResponse<any[]>> =>
    request('/admin/attendance/employees', { method: 'POST', body: JSON.stringify(data) }),

};

export type EnrollmentStatus = 'ACTIVE' | 'COMPLETED' | 'SUSPENDED' | 'DROPPED';

export interface EnrollmentInput {
  studentId: string;
  programId: string;
  academicYearId: string;
  batchId?: string | null;
  classId?: string | null;
  status?: EnrollmentStatus;
  enrollmentDate?: string;
}

export interface AdminEnrollment extends Required<EnrollmentInput> {
  id: string;
  program?: AdminProgramItem;
  academicYear?: AdminAcademicYearItem;
  batch?: AdminBatchItem | null;
  class?: AdminClassItem | null;
}

export interface AdminStudentItem {
  id: string;
  userId: string;
  userName: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string | null;
  studentCode: string;
  rollNumber: string;
  dateOfBirth: string;
  gender: string;
  guardianName?: string | null;
  guardianPhone?: string | null;
  address?: string | null;
  enrollments: AdminEnrollment[];
}

export interface AdminClassItem {
  id: string;
  batchId: string;
  name: string;
  section: string;
  capacity: number;
  batch?: { id: string; name: string; program?: { id: string; name: string; code: string }; academicYear?: { id: string; name: string } };
}

export default adminApi;
