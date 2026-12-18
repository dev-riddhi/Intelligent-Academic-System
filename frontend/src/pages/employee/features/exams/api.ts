import { forStaffPortals } from '../../api/staffPortals';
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
  batchId?: string | null;
  classId?: string | null;
  batch?: { name: string } | null;
  class?: { name: string; section: string } | null;
  semester?: { name: string } | null;
  subject?: { id: string; name: string; code: string };
  academicYear?: { id: string; name: string };
}

export interface ExamOptions {
  batches: Array<{ id: string; name: string; academicYearId: string }>;
  classes: Array<{ id: string; name: string; section: string; batchId: string }>;
  semesters: Array<{ id: string; name: string; batchId: string }>;
  years: Array<{ id: string; name: string }>;
  subjects: Array<{ id: string; name: string; code: string }>;
}

export const examsApiByPortal = forStaffPortals(base => ({
  list: (): Promise<ApiResponse<StaffExamItem[]>> => request(`${base}/exams`),
  options: (): Promise<ApiResponse<ExamOptions>> => request(`${base}/exams/options`),
  createExam: (data: {
    batchId: string;
    classId: string;
    semesterId: string;
    subjectId: string;
    academicYearId: string;
    name: string;
    examType: string;
    date: string;
    totalMarks: number;
    passingMarks: number;
  }): Promise<ApiResponse<StaffExamItem>> =>
    request(`${base}/exams`, { method: 'POST', body: JSON.stringify(data) }),
}));
