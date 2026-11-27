// Shared HTTP Client & Base Contracts
export * from './client';

// Feature APIs re-exported
export * from '@/features/auth/api';
export * from '@/features/admin/api';
export * from '@/features/employee/api';
export * from '@/features/student/api';

import { authApi } from '@/features/auth/api';
import { adminApi } from '@/features/admin/api';
import { employeeApi } from '@/features/employee/api';
import { studentApi } from '@/features/student/api';

export const api = {
  auth: authApi,
  admin: adminApi,
  employee: employeeApi,
  student: studentApi,
};

export default api;
