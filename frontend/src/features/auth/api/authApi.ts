import { request, tokenStorage, type ApiResponse } from '@/api/client';

export interface EmployeeUser {
  id: string;
  userName?: string;
  email: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  role?: 'admin' | 'employee' | 'student';
  employeeType?: 'teacher' | 'it' | 'accounts' | 'staff';
  designation?: string | null;
  isFaculty?: boolean;
  department?: string | null;
  departmentId?: string | null;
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
  role?: 'admin' | 'employee' | 'student';
  employeeType?: 'teacher' | 'it' | 'accounts' | 'staff';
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
};

export default authApi;
