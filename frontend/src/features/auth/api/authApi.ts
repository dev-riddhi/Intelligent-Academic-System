import { request, tokenStorage, type ApiResponse } from '@/api/client';

export type UserRole = 'admin' | 'employee' | 'student';

export type EmployeeType =
  | 'vc'
  | 'pro_vc'
  | 'registrar'
  | 'coe'
  | 'dean'
  | 'hod'
  | 'program_coordinator'
  | 'teacher'
  | 'ta_lab_instructor'
  | 'external_examiner'
  | 'accounts'
  | 'it'
  | 'librarian'
  | 'staff';

export const EMPLOYEE_TYPES: readonly EmployeeType[] = [
  'vc',
  'pro_vc',
  'registrar',
  'coe',
  'dean',
  'hod',
  'program_coordinator',
  'teacher',
  'ta_lab_instructor',
  'external_examiner',
  'accounts',
  'it',
  'librarian',
  'staff',
] as const;

export interface RoleScopeAssignment {
  roleName: string;
  schoolId?: string | null;
  facultyId?: string | null;
  departmentId?: string | null;
  programId?: string | null;
  batchId?: string | null;
  academicYearId?: string | null;
}

export interface EmployeeUser {
  id: string;
  userName?: string;
  email: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  role?: UserRole;
  roleType?: string | null;
  employeeType?: EmployeeType;
  designation?: string | null;
  isFaculty?: boolean;
  department?: string | null;
  departmentId?: string | null;
  permissions?: string[];
  scopes?: RoleScopeAssignment[];
  role_assignments?: RoleScopeAssignment[];
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponseData {
  user: EmployeeUser;
  tokens: AuthTokens;
}

export interface LoginCredentials {
  email: string;
  password: string;
  role?: UserRole;
  employeeType?: EmployeeType;
}

export const authApi = {
  login: async (credentials: LoginCredentials): Promise<ApiResponse<LoginResponseData>> => {
    const res = await request<ApiResponse<LoginResponseData>>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
      skipAuth: true,
    });
    if (res.data?.tokens) {
      tokenStorage.setAccessToken(res.data.tokens.accessToken);
      tokenStorage.setRefreshToken(res.data.tokens.refreshToken);
    }
    return res;
  },

  refresh: (refreshToken: string): Promise<ApiResponse<AuthTokens>> =>
    request<ApiResponse<AuthTokens>>('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
      skipAuth: true,
    }),

  logout: async (): Promise<void> => {
    const refreshToken = tokenStorage.getRefreshToken();
    try {
      if (refreshToken) {
        await request<ApiResponse<{ message: string }>>('/auth/logout', {
          method: 'POST',
          body: JSON.stringify({ refreshToken }),
        });
      }
    } finally {
      tokenStorage.clearTokens();
    }
  },

  me: (): Promise<ApiResponse<EmployeeUser>> =>
    request<ApiResponse<EmployeeUser>>('/auth/me'),

  mePermissions: (): Promise<
    ApiResponse<{
      permissions?: string[];
      scopes?: RoleScopeAssignment[];
      role_assignments?: RoleScopeAssignment[];
    }>
  > => request('/me/permissions'),
};

export default authApi;
