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
    salary?: number;
    permissionIds: string[];
  }): Promise<ApiResponse<AdminRoleItem>> =>
    request<ApiResponse<AdminRoleItem>>('/admin/roles', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  updateRoleSalary: (id: string, salary: number): Promise<ApiResponse<AdminRoleItem>> =>
    request<ApiResponse<AdminRoleItem>>(`/admin/roles/${id}/salary`, {
      method: 'PATCH',
      body: JSON.stringify({ salary }),
    }),

  deleteRole: (id: string): Promise<ApiResponse<any>> =>
    request<ApiResponse<any>>(`/admin/roles/${id}`, {
      method: 'DELETE',
    }),
};
