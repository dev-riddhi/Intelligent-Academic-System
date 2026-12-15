import { request, type ApiResponse } from '@/api/client';

export interface StudentPortalCalendarSlot {
  subject: string;
  subjectCode: string;
  teacherName: string;
  time: {
    start: string;
    end: string;
  };
}

export interface StudentUpcomingPayment {
  id: string;
  transactionId: string;
  semester: number;
  amount: number;
  lastDate: string;
  overdueDays: number;
  finePerDay: number;
  fine: number;
  totalPayable: number;
  status: string;
  remarks?: string | null;
}

export interface StudentPortalData {
  cumulativeGpa: number;
  lastSemesterSgpa: number;
  credit: number;
  upcomingSemesterPayment: StudentUpcomingPayment | null;
  weeklyCalendar: Record<string, StudentPortalCalendarSlot[]>;
}

export interface StudentScheduleSlot {
  time: string;
  course: string;
  instructor: string;
  room: string;
  type: string;
}

export interface StudentScheduleDay {
  day: string;
  slots: StudentScheduleSlot[];
}

export interface StudentScheduleData {
  term: string;
  weeklySchedule: StudentScheduleDay[];
}

export interface StudentAttendanceRecordItem {
  id: string;
  date: string;
  status: string;
  remarks?: string | null;
}

export interface StudentAttendanceOverview {
  totalClasses: number;
  attended: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  percentage: number;
}

export interface StudentAttendanceSemesterSummary {
  semester: number;
  isUpcoming: boolean;
  totalClasses: number | null;
  attended: number | null;
  present: number | null;
  absent: number | null;
  late: number | null;
  excused: number | null;
  percentage: number | null;
}

export interface StudentAttendanceData {
  currentSemester: number;
  overall: StudentAttendanceOverview;
  semesters: StudentAttendanceSemesterSummary[];
}

export interface StudentAttendanceSubjectBreakdown {
  subjectId: string;
  subjectCode: string;
  subjectName: string;
  subjectType: string;
  credits: number;
  totalCount: number;
  attended: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  percentage: number;
  records: StudentAttendanceRecordItem[];
}

export interface StudentAttendanceSemesterDetail extends StudentAttendanceSemesterSummary {
  subjects: StudentAttendanceSubjectBreakdown[];
}

export interface StudentTuitionData {
  programName: string;
  programCode: string;
  totalProgramAmount: number;
  totalPaidAmount: number;
  remainingProgramAmount: number;
  currentSemester: number;
  currentSemesterStatus: string;
  fineRatePerDay: number;
  totalFine: number;
  upcomingFees: StudentUpcomingPayment[];
}

export interface StudentTuitionHistoryItem {
  id: string;
  transactionId: string;
  semester: number | null;
  amount: number;
  paymentDate: string;
  dueDate?: string | null;
  paymentMethod: string;
  status: string;
  remarks?: string | null;
}

export interface StudentTuitionHistoryData {
  payments: StudentTuitionHistoryItem[];
}

export interface StudentDocumentItem {
  id: string;
  documentName: string;
  documentType: string;
  filePath: string;
  uploadedAt: string;
  verificationStatus: string;
}

export interface StudentRegistrationItem {
  id: string;
  enrollmentId: string;
  subjectId: string;
  status: string;
  remarks?: string | null;
  subject?: { id: string; code: string; name: string; credits?: number };
}

export interface StudentExamScheduleItem {
  id: string;
  examId: string;
  examDate: string;
  startTime: string;
  endTime: string;
  status?: string;
  exam?: { name?: string; examType?: string; subject?: { code?: string; name?: string } };
  room?: { building?: string; roomNumber?: string };
}

export interface StudentAdmitCardItem {
  id: string;
  cardNumber?: string;
  attendanceCleared: boolean;
  status?: string;
  issuedAt?: string;
  academicYear?: { name?: string };
  semester?: { name?: string; number?: number };
}

export interface StudentExamResultItem {
  id: string;
  marksObtained: number | string;
  grade?: string;
  isAbsent?: boolean;
  remarks?: string | null;
  exam?: { name?: string; examType?: string; totalMarks?: number; passingMarks?: number; subject?: { code?: string; name?: string } };
}

export interface StudentLibraryStatusData {
  cleared: boolean;
  borrowings: Array<{
    id: string;
    dueAt: string;
    returnedAt?: string | null;
    fineAmount?: number | string | null;
    status: string;
    book?: { title?: string; isbn?: string; author?: string };
  }>;
}

export const studentApi = {
  getPortal: (): Promise<ApiResponse<StudentPortalData>> =>
    request<ApiResponse<StudentPortalData>>('/student/portal'),

  getSchedule: (): Promise<ApiResponse<StudentScheduleData>> =>
    request<ApiResponse<StudentScheduleData>>('/student/schedule'),

  getAttendance: (): Promise<ApiResponse<StudentAttendanceData>> =>
    request<ApiResponse<StudentAttendanceData>>('/student/attendance'),

  getAttendanceSemesters: (): Promise<ApiResponse<StudentAttendanceSemesterDetail[]>> =>
    request<ApiResponse<StudentAttendanceSemesterDetail[]>>('/student/attendance/semesters'),

  getAttendanceBySemester: (semester: number): Promise<ApiResponse<StudentAttendanceSemesterDetail>> =>
    request<ApiResponse<StudentAttendanceSemesterDetail>>(`/student/attendance/semesters/${semester}`),

  getTuition: (): Promise<ApiResponse<StudentTuitionData>> =>
    request<ApiResponse<StudentTuitionData>>('/student/tuition'),

  getTuitionHistory: (): Promise<ApiResponse<StudentTuitionHistoryData>> =>
    request<ApiResponse<StudentTuitionHistoryData>>('/student/tuition/history'),

  payTuition: (data: {
    feeId?: string;
    amount: number;
    paymentMethod: string;
    semester?: number;
    remarks?: string;
  }): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>('/student/tuition/pay', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getDocuments: (): Promise<ApiResponse<StudentDocumentItem[]>> =>
    request<ApiResponse<StudentDocumentItem[]>>('/student/documents'),

  uploadDocument: (data: {
    documentName: string;
    documentType: string;
    filePath: string;
  }): Promise<ApiResponse<StudentDocumentItem>> =>
    request<ApiResponse<StudentDocumentItem>>('/student/documents', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  deleteDocument: (id: string): Promise<ApiResponse<{ message?: string }>> =>
    request<ApiResponse<{ message?: string }>>(`/student/documents/${id}`, {
      method: 'DELETE',
    }),

  getRegistrations: (): Promise<ApiResponse<StudentRegistrationItem[]>> =>
    request<ApiResponse<StudentRegistrationItem[]>>('/student/registrations'),

  createRegistration: (data: { enrollmentId: string; subjectId: string; remarks?: string }): Promise<ApiResponse<StudentRegistrationItem>> =>
    request<ApiResponse<StudentRegistrationItem>>('/student/registrations', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getExamSchedule: (): Promise<ApiResponse<StudentExamScheduleItem[]>> =>
    request<ApiResponse<StudentExamScheduleItem[]>>('/student/exams/schedule'),

  getExamAdmitCard: (): Promise<ApiResponse<StudentAdmitCardItem[]>> =>
    request<ApiResponse<StudentAdmitCardItem[]>>('/student/exams/admit-card'),

  getExamResults: (): Promise<ApiResponse<StudentExamResultItem[]>> =>
    request<ApiResponse<StudentExamResultItem[]>>('/student/exams/results'),

  getLibrary: (): Promise<ApiResponse<StudentLibraryStatusData>> =>
    request<ApiResponse<StudentLibraryStatusData>>('/student/library'),
};

export default studentApi;
