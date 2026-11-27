import { request, type ApiResponse } from '@/api/client';

export interface StudentPortalData {
  id: string;
  userId?: string;
  name: string;
  email: string;
  rollNumber?: string;
  studentCode?: string;
  status?: string;
  degreeTrack?: string;
  academicYear?: string;
  cumulativeGpa?: number;
  totalCreditsCompleted?: number;
  academicAdvisor?: string;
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

export interface StudentTranscriptCourse {
  code: string;
  name: string;
  credits: number;
  grade: string;
  points: number;
}

export interface StudentTranscriptSemester {
  term: string;
  termGpa: number;
  creditsCompleted: number;
  courses: StudentTranscriptCourse[];
}

export interface StudentTranscriptData {
  cumulativeGpa: number;
  totalCreditsEarned: number;
  academicStanding: string;
  semesters: StudentTranscriptSemester[];
}

export interface StudentAttendanceRecordItem {
  id: string;
  date: string;
  status: string;
  remarks?: string;
  subject?: {
    name: string;
    code: string;
  };
}

export interface StudentAttendanceData {
  summary: {
    totalSessions: number;
    presentSessions: number;
    attendanceRate: string;
    status: string;
  };
  records: StudentAttendanceRecordItem[];
}

export interface StudentTuitionHistoryItem {
  id: string;
  transactionId: string;
  amount: string;
  paymentMethod: string;
  status: string;
  paymentDate: string;
  remarks?: string;
}

export interface StudentTuitionData {
  accountSummary: {
    totalTuitionPerTerm: string;
    scholarshipGrant: string;
    netDueThisTerm: string;
    amountPaid: string;
    outstandingBalance: string;
    paymentStatus: string;
    nextBillingCycle: string;
  };
  paymentHistory: StudentTuitionHistoryItem[];
}

export interface StudentDocumentItem {
  id: string;
  documentName: string;
  documentType: string;
  filePath: string;
  uploadedAt: string;
  verificationStatus: string;
}

export const studentApi = {
  getPortal: (): Promise<ApiResponse<StudentPortalData>> =>
    request<ApiResponse<StudentPortalData>>('/student/portal'),

  getSchedule: (): Promise<ApiResponse<StudentScheduleData>> =>
    request<ApiResponse<StudentScheduleData>>('/student/schedule'),

  getTranscript: (): Promise<ApiResponse<StudentTranscriptData>> =>
    request<ApiResponse<StudentTranscriptData>>('/student/transcript'),

  getAttendance: (): Promise<ApiResponse<StudentAttendanceData>> =>
    request<ApiResponse<StudentAttendanceData>>('/student/attendance'),

  getTuition: (): Promise<ApiResponse<StudentTuitionData>> =>
    request<ApiResponse<StudentTuitionData>>('/student/tuition'),

  payTuition: (data: { amount: number; paymentMethod: string; remarks?: string }): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>('/student/tuition/pay', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getDocuments: (): Promise<ApiResponse<StudentDocumentItem[]>> =>
    request<ApiResponse<StudentDocumentItem[]>>('/student/documents'),

  uploadDocument: (data: { documentName: string; documentType: string; filePath: string }): Promise<ApiResponse<StudentDocumentItem>> =>
    request<ApiResponse<StudentDocumentItem>>('/student/documents', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  deleteDocument: (id: string): Promise<ApiResponse<{ message?: string }>> =>
    request<ApiResponse<{ message?: string }>>(`/student/documents/${id}`, {
      method: 'DELETE',
    }),
};

export default studentApi;
