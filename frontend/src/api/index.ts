// Shared HTTP Client & Base Contracts
export * from './client';

// Feature APIs re-exported
export * from '@/pages/auth/api';
export * from '@/pages/admin/api';
export * from '@/pages/employee/api';
export * from '@/pages/student/api';

import { authApi } from '@/pages/auth/api';
import { adminApi } from '@/pages/admin/api';
import { employeeApi } from '@/pages/employee/api';
import { studentApi } from '@/pages/student/api';

export const api = {
  auth: authApi,
  admin: adminApi,
  employee: employeeApi,
  student: studentApi,
};

export default api;
