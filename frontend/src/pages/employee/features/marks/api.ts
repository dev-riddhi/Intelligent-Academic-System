import { forStaffPortals } from '../../api/staffPortals';
import { request, type ApiResponse } from '@/api/client';

import type { StaffExamItem } from '../exams/api';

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
  placements: Array<{ studentId: string; classId: string | null; batchId: string | null }>;
  students: Array<{ id: string; studentCode: string; firstName: string; lastName: string }>;
}

export const staffMarksApiByPortal = forStaffPortals(base => ({
  list: (examId?: string): Promise<ApiResponse<StaffMarkItem[]>> =>
    request(`${base}/marks`, { params: examId ? { examId } : undefined }),

  options: (): Promise<ApiResponse<StaffMarkOptions>> =>
    request(`${base}/marks/options`),

  saveMark: (data: {
    examId: string;
    studentId: string;
    marksObtained: number;
    grade?: string;
    remarks?: string;
    isAbsent: boolean;
  }): Promise<ApiResponse<any>> =>
    request(`${base}/marks`, { method: 'POST', body: JSON.stringify(data) }),

  remove: (id: string): Promise<ApiResponse<{ id: string }>> =>
    request(`${base}/marks/${id}`, { method: 'DELETE' }),
}));
