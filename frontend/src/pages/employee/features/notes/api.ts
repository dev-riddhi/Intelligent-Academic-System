import { request, type ApiResponse } from '@/api/client';

export interface StaffNoteClass {
  id: string;
  name: string;
  section: string;
  batch: string;
}

export interface StaffNoteItem {
  id: string;
  title: string;
  body: string;
  classId: string;
  updatedAt: string;
}

export const staffNotesApi = {
  list: (): Promise<ApiResponse<StaffNoteItem[]>> => request('/employee/notes'),
  classes: (): Promise<ApiResponse<StaffNoteClass[]>> => request('/employee/notes/classes'),
  create: (data: { classId: string; title: string; body: string }): Promise<ApiResponse<StaffNoteItem>> =>
    request('/employee/notes', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: { classId: string; title: string; body: string }): Promise<ApiResponse<StaffNoteItem>> =>
    request(`/employee/notes/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (id: string): Promise<ApiResponse<{ id: string }>> =>
    request(`/employee/notes/${id}`, { method: 'DELETE' }),
};
