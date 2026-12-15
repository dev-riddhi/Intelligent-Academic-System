import { apiUrl } from '@/const/env';

// ==========================================
// Base Response & Error Contracts
// ==========================================

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiErrorDetail {
  success: false;
  error: string;
  detail?: string;
  issues?: Array<{ path: string; message: string }>;
}

export class ApiError extends Error {
  status: number;
  detail?: string;
  issues?: Array<{ path: string; message: string }>;

  constructor(status: number, message: string, detail?: string, issues?: Array<{ path: string; message: string }>) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.detail = detail;
    this.issues = issues;
  }
}

// ==========================================
// Token Storage Helpers
// ==========================================

const ACCESS_TOKEN_KEY = 'academia_access_token';
const REFRESH_TOKEN_KEY = 'academia_refresh_token';

export const tokenStorage = {
  getAccessToken: (): string | null => localStorage.getItem(ACCESS_TOKEN_KEY),
  setAccessToken: (token: string): void => localStorage.setItem(ACCESS_TOKEN_KEY, token),
  getRefreshToken: (): string | null => localStorage.getItem(REFRESH_TOKEN_KEY),
  setRefreshToken: (token: string): void => localStorage.setItem(REFRESH_TOKEN_KEY, token),
  clearTokens: (): void => {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  },
};

// ==========================================
// Fetch Request Client & Token Refresh Queue
// ==========================================

let refreshPromise: Promise<string> | null = null;

function notifyAuthExpired() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event('academia:auth-expired'));
  }
}

async function refreshAccessToken(): Promise<string> {
  if (refreshPromise) {
    return refreshPromise;
  }

  const refreshToken = tokenStorage.getRefreshToken();
  if (!refreshToken) {
    tokenStorage.clearTokens();
    notifyAuthExpired();
    throw new ApiError(401, 'Session expired. Please log in again.');
  }

  refreshPromise = (async () => {
    try {
      const refreshRes = await fetch(`${apiUrl}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!refreshRes.ok) {
        tokenStorage.clearTokens();
        notifyAuthExpired();
        throw new ApiError(401, 'Session expired. Please log in again.');
      }

      const resData: ApiResponse<{ accessToken: string; refreshToken?: string }> = await refreshRes.json();
      const newAccessToken = resData?.data?.accessToken;
      if (!newAccessToken) {
        tokenStorage.clearTokens();
        notifyAuthExpired();
        throw new ApiError(401, 'Session expired. Please log in again.');
      }

      tokenStorage.setAccessToken(newAccessToken);
      if (resData.data.refreshToken) {
        tokenStorage.setRefreshToken(resData.data.refreshToken);
      }
      return newAccessToken;
    } catch (err) {
      tokenStorage.clearTokens();
      notifyAuthExpired();
      if (err instanceof ApiError) {
        throw err;
      }
      throw new ApiError(401, 'Session expired. Please log in again.');
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export interface RequestOptions extends RequestInit {
  skipAuth?: boolean;
  params?: Record<string, any>;
}

export async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { skipAuth = false, params, ...fetchOptions } = options;

  let fullUrl = `${apiUrl}${endpoint}`;
  if (params) {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, String(val));
      }
    });
    const queryString = query.toString();
    if (queryString) {
      fullUrl += (fullUrl.includes('?') ? '&' : '?') + queryString;
    }
  }

  const headers = new Headers(fetchOptions.headers || {});
  if (!headers.has('Content-Type') && !(fetchOptions.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const token = tokenStorage.getAccessToken();
  if (!skipAuth && token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(fullUrl, {
      ...fetchOptions,
      headers,
    });
  } catch (netErr: any) {
    throw new ApiError(502, 'Server unreachable (Bad Gateway). Ensure backend service is running.');
  }

  // Token refresh interceptor for 401 Unauthorized
  if (response.status === 401 && !skipAuth) {
    const retryToken = await refreshAccessToken();

    const retryHeaders = new Headers(headers);
    retryHeaders.set('Authorization', `Bearer ${retryToken}`);

    let retryRes: Response;
    try {
      retryRes = await fetch(fullUrl, {
        ...fetchOptions,
        headers: retryHeaders,
      });
    } catch {
      throw new ApiError(502, 'Server unreachable (Bad Gateway). Ensure backend service is running.');
    }

    if (retryRes.status === 401) {
      tokenStorage.clearTokens();
      notifyAuthExpired();
    }

    return handleResponse<T>(retryRes);
  }

  return handleResponse<T>(response);
}

function getStatusMeaning(status: number): string {
  switch (status) {
    case 502:
      return 'Server unreachable (Bad Gateway). Ensure backend service is running.';
    case 503:
      return 'Service temporarily unavailable. Try again shortly.';
    case 504:
      return 'Gateway timeout. Server took too long to respond.';
    case 500:
      return 'Internal server error.';
    case 401:
      return 'Invalid email or password.';
    case 403:
      return 'Access forbidden.';
    case 404:
      return 'Service endpoint not found.';
    default:
      return `Server error (${status}).`;
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  const contentType = response.headers.get('content-type');
  const isJson = contentType && contentType.includes('application/json');
  const payload = isJson ? await response.json() : await response.text();

  if (!response.ok) {
    const errorMsg =
      typeof payload === 'object' && payload !== null && 'error' in payload
        ? payload.error
        : getStatusMeaning(response.status);
    const detail = typeof payload === 'object' && payload !== null ? payload.detail : undefined;
    const issues = typeof payload === 'object' && payload !== null ? payload.issues : undefined;

    throw new ApiError(response.status, errorMsg, detail, issues);
  }

  return payload as T;
}
