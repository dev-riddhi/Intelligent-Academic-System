import { request, type ApiResponse } from '@/api/client';
import type { AdminRoleItem, AdminPermissionItem } from '@/pages/admin/api/adminApi';

export const rolesApi = {
  getRoles: (): Promise<ApiResponse<AdminRoleItem[]>> =>
    request<ApiResponse<AdminRoleItem[]>>('/admin/roles'),

  getPermissions: (): Promise<ApiResponse<AdminPermissionItem[]>> =>
    request<ApiResponse<AdminPermissionItem[]>>('/admin/roles/permissions'),

  createRole: (data: {
    name: string;
    description?: string;
    permissionIds: string[];
  }): Promise<ApiResponse<AdminRoleItem>> =>
    request<ApiResponse<AdminRoleItem>>('/admin/roles', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  deleteRole: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/roles/${id}`, {
      method: 'DELETE',
    }),
};
