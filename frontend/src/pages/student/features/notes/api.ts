import { request, type ApiResponse } from '@/api/client';

export interface StudentNoteItem {
  id: string;
  title: string;
  body: string;
  classId?: string | null;
  courseName?: string | null;
  semesterName?: string | null;
  fileName?: string | null;
  updatedAt: string;
}

export const studentNotesApi = {
  list: (): Promise<ApiResponse<StudentNoteItem[]>> => request('/student/notes'),
  create: (data: { title: string; body: string }): Promise<ApiResponse<StudentNoteItem>> =>
    request('/student/notes', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: { title: string; body: string }): Promise<ApiResponse<StudentNoteItem>> =>
    request(`/student/notes/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (id: string): Promise<ApiResponse<{ id: string }>> =>
    request(`/student/notes/${id}`, { method: 'DELETE' }),
};
