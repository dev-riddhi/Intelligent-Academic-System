import { request, type ApiResponse } from '@/api/client';

export interface StaffExamItem {
  id: string;
  subjectId: string;
  academicYearId: string;
  name: string;
  examType: string;
  date: string;
  totalMarks: string | number;
  passingMarks: string | number;
  subject?: { id: string; name: string; code: string };
  academicYear?: { id: string; name: string };
}

export interface StaffMarkItem {
  id: string;
  examId: string;
  studentId: string;
  marksObtained: string | number;
  grade?: string | null;
  remarks?: string | null;
  isAbsent: boolean;
  updatedAt?: string;
  exam?: StaffExamItem;
  student?: {
    id: string;
    studentCode: string;
    rollNumber: string;
    user?: { firstName: string; lastName: string };
  };
}

export interface StaffMarkOptions {
  exams: StaffExamItem[];
  years: Array<{ id: string; name: string }>;
  subjects: Array<{ id: string; name: string; code: string }>;
  students: Array<{ id: string; studentCode: string; firstName: string; lastName: string }>;
}

export const staffMarksApi = {
  list: (examId?: string): Promise<ApiResponse<StaffMarkItem[]>> =>
    request('/employee/marks', { params: examId ? { examId } : undefined }),

  options: (): Promise<ApiResponse<StaffMarkOptions>> =>
    request('/employee/marks/options'),

  createExam: (data: {
    subjectId: string;
    academicYearId: string;
    name: string;
    examType: string;
    date: string;
    totalMarks: number;
    passingMarks: number;
  }): Promise<ApiResponse<StaffExamItem>> =>
    request('/employee/marks/exams', { method: 'POST', body: JSON.stringify(data) }),

  saveMark: (data: {
    examId: string;
    studentId: string;
    marksObtained: number;
    grade?: string;
    remarks?: string;
    isAbsent: boolean;
  }): Promise<ApiResponse<any>> =>
    request('/employee/marks', { method: 'POST', body: JSON.stringify(data) }),

  remove: (id: string): Promise<ApiResponse<{ id: string }>> =>
    request(`/employee/marks/${id}`, { method: 'DELETE' }),
};
