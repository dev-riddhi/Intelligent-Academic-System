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
  classId?: string;
  subjectId?: string;
  assignmentRole?: string;
  subject?: {
    id?: string;
    name: string;
    code: string;
    credits: number;
  };
  class?: {
    id?: string;
    name: string;
    semester: number;
    section: string;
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
    name?: string;
    examType?: string;
    totalMarks?: number;
    date?: string;
  };
}

export interface QuestionPaperItem {
  id: string;
  examId: string;
  subjectId: string;
  filePath: string;
  contentHash?: string | null;
  version: number;
  status: string;
  moderationRemarks?: string | null;
  createdAt?: string;
  exam?: { id: string; name?: string; title?: string; examType?: string };
  subject?: { id: string; name: string; code: string };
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

export interface AccountsInvoiceItem {
  id: string;
  studentId: string;
  academicYearId: string;
  semesterId?: string | null;
  invoiceNumber: string;
  grossAmount: string | number;
  scholarshipWaiver: string | number;
  netAmount: string | number;
  dueDate: string;
  status: 'UNPAID' | 'PARTIALLY_PAID' | 'PAID' | 'WAIVED' | 'CANCELLED' | string;
  remarks?: string | null;
  student?: {
    id?: string;
    firstName?: string;
    lastName?: string;
    rollNumber?: string;
  };
}

export interface AccountsPayrollItem {
  payPeriod: string;
  disbursementDate: string;
  totalGrossDisbursed: string;
  beneficiariesCount: number;
  status: string;
}

export interface AccountsLedgerItem {
  code: string;
  name: string;
  balance: string;
  category: string;
}

export interface RoomItem {
  id: string;
  building: string;
  roomNumber: string;
  capacity: number;
  roomType: 'CLASSROOM' | 'LAB' | 'EXAM_HALL' | 'AUDITORIUM' | string;
  isAvailable: boolean;
}

export interface EnrollmentItem {
  id: string;
  studentId: string;
  programId: string;
  academicYearId: string;
  semesterId?: string | null;
  classId?: string | null;
  enrollmentDate: string;
  status?: string;
  student?: { firstName?: string; lastName?: string; rollNumber?: string };
  program?: { name?: string; code?: string };
}

export interface CourseRegistrationItem {
  id: string;
  enrollmentId?: string;
  studentId?: string;
  subjectId: string;
  status: string;
  remarks?: string | null;
  student?: { firstName?: string; lastName?: string; rollNumber?: string };
  subject?: { id?: string; name?: string; code?: string; credits?: number };
  enrollment?: {
    student?: { firstName?: string; lastName?: string; rollNumber?: string };
  };
}

export interface CoeExamItem {
  id: string;
  subjectId: string;
  academicYearId: string;
  name: string;
  examType: 'MIDTERM' | 'FINAL' | 'QUIZ' | 'ASSIGNMENT' | 'PRACTICAL' | string;
  date: string;
  totalMarks: number;
  passingMarks: number;
  status: string;
  subject?: { name: string; code: string };
}

export interface CoeScheduleItem {
  id: string;
  examId: string;
  classId?: string | null;
  roomId?: string | null;
  invigilatorId?: string | null;
  examDate: string;
  startTime: string;
  endTime: string;
  status?: string;
  exam?: { name?: string; examType?: string; subject?: { code?: string; name?: string } };
  room?: { building?: string; roomNumber?: string };
}

export interface CoeModerationMember {
  id: string;
  departmentId: string;
  academicYearId: string;
  examId?: string | null;
  employeeId?: string | null;
  externalName?: string | null;
  externalEmail?: string | null;
  externalInstitution?: string | null;
  role: 'INTERNAL_MODERATOR' | 'EXTERNAL_EXAMINER' | string;
}

export interface CoeAdmitCardItem {
  id: string;
  studentId: string;
  academicYearId: string;
  semesterId: string;
  cardNumber?: string;
  attendanceCleared: boolean;
  status?: string;
  issuedAt?: string;
  student?: { firstName?: string; lastName?: string; rollNumber?: string };
}

export interface DeanOverviewData {
  schools?: any[];
  departments?: any[];
  programs?: any[];
  facultyCount?: number;
  [key: string]: any;
}

export interface ClassRoutineItem {
  id: string;
  classId: string;
  subjectId: string;
  facultyId: string;
  academicYearId: string;
  roomId?: string | null;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  roomNumber?: string | null;
  status: string;
  subject?: { name?: string; code?: string };
  class?: { name?: string };
  room?: { building?: string; roomNumber?: string };
}

export interface LibraryBookItem {
  id: string;
  isbn: string;
  title: string;
  author: string;
  category?: string | null;
  totalCopies: number;
  availableCopies?: number;
}

export interface LibraryBorrowingItem {
  id: string;
  bookId: string;
  borrowerUserId: string;
  borrowedAt?: string;
  dueAt: string;
  returnedAt?: string | null;
  fineAmount?: number | string | null;
  status: string;
  book?: { title?: string; isbn?: string };
}

export const employeeApi = {
  getDashboard: (): Promise<ApiResponse<EmployeeOverviewData>> =>
    request<ApiResponse<EmployeeOverviewData>>('/employee/dashboard'),

  // Teacher & TA
  getTeacherSections: (): Promise<ApiResponse<TeacherSectionItem[]>> =>
    request<ApiResponse<TeacherSectionItem[]>>('/employee/teacher/sections'),

  getTeacherAttendance: (params?: { classId?: string; subjectId?: string; date?: string }): Promise<ApiResponse<TeacherAttendanceRecord[]>> =>
    request<ApiResponse<TeacherAttendanceRecord[]>>('/employee/teacher/attendance', { params }),

  recordTeacherAttendance: (data: { studentId: string; classId: string; subjectId: string; date: string; status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED'; remarks?: string }): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>('/employee/teacher/attendance', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getGradebook: (examId?: string): Promise<ApiResponse<TeacherGradebookItem[]>> =>
    request<ApiResponse<TeacherGradebookItem[]>>('/employee/teacher/gradebook', {
      params: examId ? { examId } : undefined,
    }),

  submitTeacherGrade: (data: { examId: string; studentId: string; marksObtained: number; grade?: string; remarks?: string; isAbsent?: boolean }): Promise<ApiResponse<TeacherGradebookItem>> =>
    request<ApiResponse<TeacherGradebookItem>>('/employee/teacher/gradebook', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getTeacherQuestionPapers: (): Promise<ApiResponse<QuestionPaperItem[]>> =>
    request<ApiResponse<QuestionPaperItem[]>>('/employee/teacher/question-papers'),

  createTeacherQuestionPaper: (data: { examId: string; subjectId: string; filePath: string; contentHash?: string; version?: number }): Promise<ApiResponse<QuestionPaperItem>> =>
    request<ApiResponse<QuestionPaperItem>>('/employee/teacher/question-papers', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateTeacherQuestionPaper: (id: string, data: { filePath?: string; contentHash?: string }): Promise<ApiResponse<QuestionPaperItem>> =>
    request<ApiResponse<QuestionPaperItem>>(`/employee/teacher/question-papers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  submitTeacherQuestionPaper: (id: string): Promise<ApiResponse<QuestionPaperItem>> =>
    request<ApiResponse<QuestionPaperItem>>(`/employee/teacher/question-papers/${id}/submit`, {
      method: 'POST',
    }),

  // IT
  getITInfrastructure: (): Promise<ApiResponse<ITInfrastructureData>> =>
    request<ApiResponse<ITInfrastructureData>>('/employee/it/infrastructure'),

  getITSecurity: (): Promise<ApiResponse<ITSecurityData>> =>
    request<ApiResponse<ITSecurityData>>('/employee/it/security'),

  getITTickets: (): Promise<ApiResponse<ITTicketItem[]>> =>
    request<ApiResponse<ITTicketItem[]>>('/employee/it/tickets'),

  createITTicket: (data: { title: string; priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'; category: string; reportedBy?: string }): Promise<ApiResponse<ITTicketItem>> =>
    request<ApiResponse<ITTicketItem>>('/employee/it/tickets', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateITTicket: (id: string, data: { status?: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED'; priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' }): Promise<ApiResponse<ITTicketItem>> =>
    request<ApiResponse<ITTicketItem>>(`/employee/it/tickets/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  // Accounts
  getAccountsFees: (): Promise<ApiResponse<AccountsFeeItem[]>> =>
    request<ApiResponse<AccountsFeeItem[]>>('/employee/accounts/fees'),

  recordAccountsFee: (data: { studentId: string; transactionId: string; amount: number; paymentMethod: string; remarks?: string }): Promise<ApiResponse<AccountsFeeItem>> =>
    request<ApiResponse<AccountsFeeItem>>('/employee/accounts/fees', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getAccountsPayroll: (): Promise<ApiResponse<AccountsPayrollItem[]>> =>
    request<ApiResponse<AccountsPayrollItem[]>>('/employee/accounts/payroll'),

  getAccountsLedgers: (): Promise<ApiResponse<AccountsLedgerItem[]>> =>
    request<ApiResponse<AccountsLedgerItem[]>>('/employee/accounts/ledgers'),

  getAccountsInvoices: (): Promise<ApiResponse<AccountsInvoiceItem[]>> =>
    request<ApiResponse<AccountsInvoiceItem[]>>('/employee/accounts/invoices'),

  createAccountsInvoice: (data: {
    studentId: string;
    academicYearId: string;
    semesterId?: string;
    invoiceNumber: string;
    grossAmount: number;
    scholarshipWaiver?: number;
    dueDate: string;
    remarks?: string;
  }): Promise<ApiResponse<AccountsInvoiceItem>> =>
    request<ApiResponse<AccountsInvoiceItem>>('/employee/accounts/invoices', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateAccountsInvoice: (
    id: string,
    data: {
      scholarshipWaiver?: number;
      status?: 'UNPAID' | 'PARTIALLY_PAID' | 'PAID' | 'WAIVED' | 'CANCELLED';
      remarks?: string;
    }
  ): Promise<ApiResponse<AccountsInvoiceItem>> =>
    request<ApiResponse<AccountsInvoiceItem>>(`/employee/accounts/invoices/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  // Registrar
  getRegistrarRooms: (): Promise<ApiResponse<RoomItem[]>> =>
    request<ApiResponse<RoomItem[]>>('/employee/registrar/rooms'),

  createRegistrarRoom: (data: {
    building: string;
    roomNumber: string;
    capacity: number;
    roomType: 'CLASSROOM' | 'LAB' | 'EXAM_HALL' | 'AUDITORIUM';
    isAvailable?: boolean;
  }): Promise<ApiResponse<RoomItem>> =>
    request<ApiResponse<RoomItem>>('/employee/registrar/rooms', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getRegistrarAcademicYears: (): Promise<ApiResponse<any[]>> =>
    request<ApiResponse<any[]>>('/employee/registrar/academic-years'),

  getRegistrarEnrollments: (): Promise<ApiResponse<EnrollmentItem[]>> =>
    request<ApiResponse<EnrollmentItem[]>>('/employee/registrar/enrollments'),

  createRegistrarEnrollment: (data: {
    studentId: string;
    programId: string;
    academicYearId: string;
    semesterId?: string;
    classId?: string;
    enrollmentDate: string;
  }): Promise<ApiResponse<EnrollmentItem>> =>
    request<ApiResponse<EnrollmentItem>>('/employee/registrar/enrollments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getRegistrarRegistrations: (): Promise<ApiResponse<CourseRegistrationItem[]>> =>
    request<ApiResponse<CourseRegistrationItem[]>>('/employee/registrar/registrations'),

  confirmRegistrarRegistration: (
    id: string,
    data: { status: 'REGISTERED' | 'CREDIT_TRANSFERRED'; remarks?: string }
  ): Promise<ApiResponse<CourseRegistrationItem>> =>
    request<ApiResponse<CourseRegistrationItem>>(`/employee/registrar/registrations/${id}/confirm`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // CoE
  getCoeExams: (): Promise<ApiResponse<CoeExamItem[]>> =>
    request<ApiResponse<CoeExamItem[]>>('/employee/coe/exams'),

  createCoeExam: (data: {
    subjectId: string;
    academicYearId: string;
    name: string;
    examType: 'MIDTERM' | 'FINAL' | 'QUIZ' | 'ASSIGNMENT' | 'PRACTICAL';
    date: string;
    totalMarks: number;
    passingMarks: number;
  }): Promise<ApiResponse<CoeExamItem>> =>
    request<ApiResponse<CoeExamItem>>('/employee/coe/exams', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  verifyCoeExam: (id: string): Promise<ApiResponse<CoeExamItem>> =>
    request<ApiResponse<CoeExamItem>>(`/employee/coe/exams/${id}/verify`, { method: 'POST' }),

  publishCoeExam: (id: string): Promise<ApiResponse<CoeExamItem>> =>
    request<ApiResponse<CoeExamItem>>(`/employee/coe/exams/${id}/publish`, { method: 'POST' }),

  getCoeSchedules: (): Promise<ApiResponse<CoeScheduleItem[]>> =>
    request<ApiResponse<CoeScheduleItem[]>>('/employee/coe/schedules'),

  createCoeSchedule: (data: {
    examId: string;
    classId?: string;
    roomId?: string;
    invigilatorId?: string;
    examDate: string;
    startTime: string;
    endTime: string;
  }): Promise<ApiResponse<CoeScheduleItem>> =>
    request<ApiResponse<CoeScheduleItem>>('/employee/coe/schedules', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  publishCoeSchedule: (id: string): Promise<ApiResponse<CoeScheduleItem>> =>
    request<ApiResponse<CoeScheduleItem>>(`/employee/coe/schedules/${id}/publish`, { method: 'POST' }),

  getCoeModerationCommittee: (): Promise<ApiResponse<CoeModerationMember[]>> =>
    request<ApiResponse<CoeModerationMember[]>>('/employee/coe/moderation-committee'),

  assignCoeModerationMember: (data: {
    departmentId: string;
    academicYearId: string;
    examId?: string;
    employeeId?: string;
    externalName?: string;
    externalEmail?: string;
    externalInstitution?: string;
    role: 'INTERNAL_MODERATOR' | 'EXTERNAL_EXAMINER';
  }): Promise<ApiResponse<CoeModerationMember>> =>
    request<ApiResponse<CoeModerationMember>>('/employee/coe/moderation-committee', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getCoeQuestionPapers: (): Promise<ApiResponse<QuestionPaperItem[]>> =>
    request<ApiResponse<QuestionPaperItem[]>>('/employee/coe/question-papers'),

  approveCoeQuestionPaper: (id: string): Promise<ApiResponse<QuestionPaperItem>> =>
    request<ApiResponse<QuestionPaperItem>>(`/employee/coe/question-papers/${id}/approve`, { method: 'POST' }),

  publishCoeQuestionPaper: (id: string): Promise<ApiResponse<QuestionPaperItem>> =>
    request<ApiResponse<QuestionPaperItem>>(`/employee/coe/question-papers/${id}/publish`, { method: 'POST' }),

  getCoeAdmitCards: (): Promise<ApiResponse<CoeAdmitCardItem[]>> =>
    request<ApiResponse<CoeAdmitCardItem[]>>('/employee/coe/admit-cards'),

  issueCoeAdmitCard: (data: {
    studentId: string;
    academicYearId: string;
    semesterId: string;
    attendanceCleared: boolean;
  }): Promise<ApiResponse<CoeAdmitCardItem>> =>
    request<ApiResponse<CoeAdmitCardItem>>('/employee/coe/admit-cards/issue', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Dean
  getDeanOverview: (): Promise<ApiResponse<DeanOverviewData>> =>
    request<ApiResponse<DeanOverviewData>>('/employee/dean/overview'),

  getDeanCurriculums: (): Promise<ApiResponse<any[]>> =>
    request<ApiResponse<any[]>>('/employee/dean/curriculums'),

  // HoD
  getHodAssignments: (): Promise<ApiResponse<TeacherSectionItem[]>> =>
    request<ApiResponse<TeacherSectionItem[]>>('/employee/hod/assignments'),

  createHodAssignment: (data: {
    employeeId: string;
    subjectId: string;
    classId: string;
    academicYearId: string;
    assignmentRole: 'PRIMARY_FACULTY' | 'CO_FACULTY' | 'TA' | 'LAB_INSTRUCTOR';
    isPrimary: boolean;
  }): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>('/employee/hod/assignments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getHodRoutines: (): Promise<ApiResponse<ClassRoutineItem[]>> =>
    request<ApiResponse<ClassRoutineItem[]>>('/employee/hod/routines'),

  approveHodRoutine: (id: string): Promise<ApiResponse<ClassRoutineItem>> =>
    request<ApiResponse<ClassRoutineItem>>(`/employee/hod/routines/${id}/approve`, { method: 'POST' }),

  rejectHodRoutine: (id: string): Promise<ApiResponse<ClassRoutineItem>> =>
    request<ApiResponse<ClassRoutineItem>>(`/employee/hod/routines/${id}/reject`, { method: 'POST' }),

  getHodCreditTransfers: (): Promise<ApiResponse<CourseRegistrationItem[]>> =>
    request<ApiResponse<CourseRegistrationItem[]>>('/employee/hod/credit-transfers'),

  // Program Coordinator
  getCoordinatorRoutines: (): Promise<ApiResponse<ClassRoutineItem[]>> =>
    request<ApiResponse<ClassRoutineItem[]>>('/employee/coordinator/routines'),

  createCoordinatorRoutine: (data: {
    classId: string;
    subjectId: string;
    facultyId: string;
    academicYearId: string;
    roomId?: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    roomNumber?: string;
  }): Promise<ApiResponse<ClassRoutineItem>> =>
    request<ApiResponse<ClassRoutineItem>>('/employee/coordinator/routines', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  submitCoordinatorRoutine: (id: string): Promise<ApiResponse<ClassRoutineItem>> =>
    request<ApiResponse<ClassRoutineItem>>(`/employee/coordinator/routines/${id}/submit`, { method: 'POST' }),

  getCoordinatorRegistrations: (): Promise<ApiResponse<CourseRegistrationItem[]>> =>
    request<ApiResponse<CourseRegistrationItem[]>>('/employee/coordinator/registrations'),

  approveCoordinatorRegistration: (id: string): Promise<ApiResponse<CourseRegistrationItem>> =>
    request<ApiResponse<CourseRegistrationItem>>(`/employee/coordinator/registrations/${id}/approve`, { method: 'POST' }),

  dropCoordinatorRegistration: (id: string): Promise<ApiResponse<CourseRegistrationItem>> =>
    request<ApiResponse<CourseRegistrationItem>>(`/employee/coordinator/registrations/${id}/drop`, { method: 'POST' }),

  // Moderation
  getModerationQuestionPapers: (): Promise<ApiResponse<QuestionPaperItem[]>> =>
    request<ApiResponse<QuestionPaperItem[]>>('/employee/moderation/question-papers'),

  reviewModerationQuestionPaper: (
    id: string,
    data: { decision: 'MODERATED' | 'REVISION_REQUESTED'; moderationRemarks?: string }
  ): Promise<ApiResponse<QuestionPaperItem>> =>
    request<ApiResponse<QuestionPaperItem>>(`/employee/moderation/question-papers/${id}/review`, {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Library
  getLibraryBooks: (): Promise<ApiResponse<LibraryBookItem[]>> =>
    request<ApiResponse<LibraryBookItem[]>>('/employee/library/books'),

  createLibraryBook: (data: {
    isbn: string;
    title: string;
    author: string;
    category?: string;
    totalCopies: number;
  }): Promise<ApiResponse<LibraryBookItem>> =>
    request<ApiResponse<LibraryBookItem>>('/employee/library/books', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getLibraryBorrowings: (): Promise<ApiResponse<LibraryBorrowingItem[]>> =>
    request<ApiResponse<LibraryBorrowingItem[]>>('/employee/library/borrowings'),

  borrowLibraryBook: (data: {
    bookId: string;
    borrowerUserId: string;
    dueAt: string;
  }): Promise<ApiResponse<LibraryBorrowingItem>> =>
    request<ApiResponse<LibraryBorrowingItem>>('/employee/library/borrow', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  returnLibraryBook: (id: string, data?: { fineAmount?: number }): Promise<ApiResponse<LibraryBorrowingItem>> =>
    request<ApiResponse<LibraryBorrowingItem>>(`/employee/library/return/${id}`, {
      method: 'POST',
      body: JSON.stringify(data || {}),
    }),

  getLibraryClearance: (userId: string): Promise<ApiResponse<{ cleared: boolean; overdueCount?: number; unpaidFines?: number }>> =>
    request<ApiResponse<{ cleared: boolean; overdueCount?: number; unpaidFines?: number }>>(`/employee/library/clearance/${userId}`),
};

export default employeeApi;
