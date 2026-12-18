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

let pendingRefresh: { token: string; promise: Promise<string> } | undefined;

function refreshAccessToken(refreshToken: string): Promise<string> {
  if (pendingRefresh?.token === refreshToken) return pendingRefresh.promise;

  const promise = request<ApiResponse<{ accessToken: string; refreshToken: string }>>('/auth/refresh', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify({ refreshToken }),
  }).then(({ data }) => {
    if (tokenStorage.getRefreshToken() !== refreshToken) {
      throw new ApiError(401, 'Session changed. Please sign in again.');
    }
    tokenStorage.setAccessToken(data.accessToken);
    tokenStorage.setRefreshToken(data.refreshToken);
    return data.accessToken;
  }).catch((err: unknown) => {
    if (err instanceof ApiError && err.status === 401 && tokenStorage.getRefreshToken() === refreshToken) {
      tokenStorage.clearTokens();
      throw new ApiError(401, 'Session expired. Please sign in again.');
    }
    throw err;
  }).finally(() => {
    if (pendingRefresh?.token === refreshToken) pendingRefresh = undefined;
  });
  pendingRefresh = { token: refreshToken, promise };
  return promise;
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
  const refreshToken = skipAuth ? null : tokenStorage.getRefreshToken();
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
  if (response.status === 401 && refreshToken && tokenStorage.getRefreshToken() === refreshToken) {
    const currentToken = tokenStorage.getAccessToken();
    const retryToken = currentToken && currentToken !== token
      ? currentToken
      : await refreshAccessToken(refreshToken);

    const retryHeaders = new Headers(headers);
    retryHeaders.set('Authorization', `Bearer ${retryToken}`);
    const retryRes = await fetch(fullUrl, {
      ...fetchOptions,
      headers: retryHeaders,
    });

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
  if (response.ok && response.headers.get('Content-Disposition')?.startsWith('attachment')) {
    return await response.blob() as T;
  }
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
