import { request, type ApiResponse } from '@/api/client';

export interface StudentMarkItem {
  id: string;
  examId: string;
  marksObtained: string | number;
  grade?: string | null;
  remarks?: string | null;
  isAbsent: boolean;
  updatedAt?: string;
  exam?: {
    id: string;
    name: string;
    examType: string;
    date: string;
    totalMarks: string | number;
    passingMarks: string | number;
    subject?: { name: string; code: string };
    academicYear?: { name: string };
  };
}

export const studentMarksApi = {
  list: (): Promise<ApiResponse<StudentMarkItem[]>> => request('/student/marks'),
};
