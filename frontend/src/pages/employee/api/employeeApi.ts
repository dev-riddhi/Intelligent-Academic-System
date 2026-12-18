import { forStaffPortals } from './staffPortals';
import { request, type ApiResponse } from '@/api/client';

export interface EmployeeOverviewData {
  profile: any;
  announcements: Array<{
    id: string;
    title: string;
    message: string;
    date: string;
    priority: string;
  }>;
  quickStats: {
    activeTasks: number;
    upcomingSessions: number;
    pendingApprovals: number;
  };
}

export interface TeacherSectionItem {
  id: string;
  batchId?: string;
  semesterId?: string;
  batch?: { id?: string; name: string };
  semester?: { id?: string; name: string; number: number };
  subjectId?: string;
  subject?: {
    id?: string;
    name: string;
    code: string;
    credits: number;
  };
  academicYear?: {
    name: string;
    isCurrent: boolean;
  };
  isPrimary?: boolean;
}

export interface TeacherAttendanceRecord {
  id: string;
  date: string;
  status: string;
  remarks?: string;
  student?: {
    id?: string;
    firstName: string;
    lastName: string;
    rollNumber: string;
  };
  subject?: {
    id?: string;
    name: string;
    code: string;
  };
}

export interface TeacherGradebookItem {
  id: string;
  examId: string;
  studentId: string;
  marksObtained: string | number;
  grade?: string;
  remarks?: string;
  isAbsent?: boolean;
  student?: {
    id?: string;
    firstName: string;
    lastName: string;
    rollNumber: string;
  };
  exam?: {
    id?: string;
    title?: string;
    examType?: string;
    totalMarks?: number;
    date?: string;
  };
}

export interface ITInfrastructureData {
  uptimeSeconds: number;
  nodeVersion: string;
  platform: string;
  memory: {
    rssMb: string;
    heapUsedMb: string;
    heapTotalMb: string;
  };
  database: {
    status: string;
    poolActive: number;
    poolIdle: number;
    maxConnections: number;
    averageQueryLatencyMs: number;
  };
  services: Array<{
    name: string;
    status: string;
    latencyMs: number;
  }>;
}

export interface ITSecurityLog {
  timestamp: string;
  event: string;
  user: string;
  ip: string;
  status: string;
}

export interface ITSecurityData {
  firewallStatus: string;
  mfaComplianceRate: string;
  activeSessionsCount?: number;
  failedAuthAttempts24h: number;
  tlsVersion?: string;
  ferpaComplianceAudit?: string;
  securityLogs: ITSecurityLog[];
}

export interface ITTicketItem {
  id: string;
  title: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | string;
  status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED' | string;
  category: string;
  reportedBy?: string;
  createdAt: string;
}

export interface AccountsFeeItem {
  id: string;
  transactionId: string;
  amount: string;
  paymentMethod: string;
  status: string;
  paymentDate: string;
  remarks?: string;
  student?: {
    firstName: string;
    lastName: string;
    rollNumber: string;
  };
}

export interface AccountsPayrollItem {
  payPeriod: string;
  disbursementDate: string;
  totalGrossDisbursed: string;
  beneficiariesCount: number;
  status: string;
}

export interface EmployeeSalaryItem {
  id: string;
  employeeCode: string;
  designation: string;
  employmentType: string;
  roles: Array<{ id: string; name: string; salary: number }>;
  roleSalary: number;
  extraSalary: number;
  totalSalary: number;
  baseSalary: number;
  department: string;
  name: string;
  email: string;
}

export interface AccountsLedgerItem {
  code: string;
  name: string;
  balance: string;
  category: string;
}

export const operationsApiByPortal = forStaffPortals(base => ({
  getITInfrastructure: (): Promise<ApiResponse<ITInfrastructureData>> =>
    request<ApiResponse<ITInfrastructureData>>(`${base}/infrastructure`),

  getITSecurity: (): Promise<ApiResponse<ITSecurityData>> =>
    request<ApiResponse<ITSecurityData>>(`${base}/security`),

  getITTickets: (): Promise<ApiResponse<ITTicketItem[]>> =>
    request<ApiResponse<ITTicketItem[]>>(`${base}/tickets`),

  createITTicket: (data: { title: string; priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'; category: string; reportedBy?: string }): Promise<ApiResponse<ITTicketItem>> =>
    request<ApiResponse<ITTicketItem>>(`${base}/tickets`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateITTicket: (id: string, data: { status?: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'; priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' }): Promise<ApiResponse<ITTicketItem>> =>
    request<ApiResponse<ITTicketItem>>(`${base}/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  getAccountsFees: (): Promise<ApiResponse<AccountsFeeItem[]>> =>
    request<ApiResponse<AccountsFeeItem[]>>(`${base}/fees`),

  recordAccountsFee: (data: { studentId: string; transactionId: string; amount: number; paymentMethod: string; remarks?: string }): Promise<ApiResponse<AccountsFeeItem>> =>
    request<ApiResponse<AccountsFeeItem>>(`${base}/fees`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getAccountsPayroll: (): Promise<ApiResponse<AccountsPayrollItem[]>> =>
    request<ApiResponse<AccountsPayrollItem[]>>('/employee/payroll'),

  getPayrollSalaries: (): Promise<ApiResponse<EmployeeSalaryItem[]>> =>
    request<ApiResponse<EmployeeSalaryItem[]>>('/employee/payroll/salaries'),

  updateEmployeeSalary: (employeeId: string, extraSalary: number): Promise<ApiResponse<{ id: string; employeeCode: string; extraSalary: number }>> =>
    request<ApiResponse<{ id: string; employeeCode: string; extraSalary: number }>>(`/employee/payroll/salaries/${employeeId}`, {
      method: 'PATCH',
      body: JSON.stringify({ extraSalary }),
    }),
}));

export const employeeApi = {
  ...operationsApiByPortal['/employee'],
  getDashboard: (): Promise<ApiResponse<EmployeeOverviewData>> =>
    request<ApiResponse<EmployeeOverviewData>>('/employee/dashboard'),

  getTeacherSections: (): Promise<ApiResponse<TeacherSectionItem[]>> =>
    request<ApiResponse<TeacherSectionItem[]>>('/employee/sections'),

  getTeacherTimetable: (): Promise<ApiResponse<Array<{ id: string; dayOfWeek: string; startTime: string; endTime: string; roomNumber?: string | null; batch?: { id: string; name: string } | null; semester?: { id: string; name: string } | null; class?: { name: string; section: string; batch?: { name: string } }; subject?: { name: string; code: string }; faculty?: { user?: { firstName: string; lastName: string } } }>>> => request('/employee/timetable'),

  getTeacherAttendance: (params?: { batchId?: string; semesterId?: string; subjectId?: string; date?: string }): Promise<ApiResponse<TeacherAttendanceRecord[]>> =>
    request<ApiResponse<TeacherAttendanceRecord[]>>('/employee/attendance', { params }),

  recordTeacherAttendance: (data: { studentId: string; batchId: string; semesterId: string; subjectId: string; date: string; status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'; remarks?: string }): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>('/employee/attendance', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getGradebook: (examId?: string): Promise<ApiResponse<TeacherGradebookItem[]>> =>
    request<ApiResponse<TeacherGradebookItem[]>>('/employee/marks', {
      params: examId ? { examId } : undefined,
    }),

  submitTeacherGrade: (data: { examId: string; studentId: string; marksObtained: number; grade?: string; remarks?: string; isAbsent?: boolean }): Promise<ApiResponse<TeacherGradebookItem>> =>
    request<ApiResponse<TeacherGradebookItem>>('/employee/marks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getAccountsLedgers: (): Promise<ApiResponse<AccountsLedgerItem[]>> =>
    request<ApiResponse<AccountsLedgerItem[]>>('/employee/ledgers'),
};

export default employeeApi;
