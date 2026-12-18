import { request, tokenStorage, type ApiResponse } from '@/api/client';

export interface EmployeeUser {
  id: string;
  userName?: string;
  email: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  role?: 'admin' | 'employee' | 'student';
  roles?: string[];
  permissions?: string[];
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

  changePassword: (payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<ApiResponse<{ message: string }>> =>
    request<ApiResponse<{ message: string }>>('/auth/change-password', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
};

export default authApi;
