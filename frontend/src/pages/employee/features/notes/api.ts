import { forStaffPortals } from '../../api/staffPortals';
import { request, type ApiResponse } from '@/api/client';

export interface StaffNoteClass {
  id: string;
  name: string;
  section: string;
  batch: string;
  batchId: string;
}

export interface StaffNoteItem {
  id: string;
  title: string;
  body: string;
  classId: string;
  courseName?: string | null;
  semesterName?: string | null;
  fileName?: string | null;
  updatedAt: string;
}

export interface NoteOptions {
  semesters: { id: string; batchId: string; name: string }[];
  courses: { id: string; batchId: string | null; semesterId: string | null; name: string; code: string }[];
}

export const staffNotesApiByPortal = forStaffPortals(base => ({
  options: (): Promise<ApiResponse<NoteOptions>> => request(`${base}/notes/options`),
  upload: (data: FormData): Promise<ApiResponse<StaffNoteItem>> =>
    request(`${base}/notes/upload`, { method: 'POST', body: data }),
  list: (): Promise<ApiResponse<StaffNoteItem[]>> => request(`${base}/notes`),
  classes: (): Promise<ApiResponse<StaffNoteClass[]>> => request(`${base}/notes/classes`),
  create: (data: { classId: string; title: string; body: string }): Promise<ApiResponse<StaffNoteItem>> =>
    request(`${base}/notes`, { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: { classId: string; title: string; body: string }): Promise<ApiResponse<StaffNoteItem>> =>
    request(`${base}/notes/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  remove: (id: string): Promise<ApiResponse<{ id: string }>> =>
    request(`${base}/notes/${id}`, { method: 'DELETE' }),
}));
