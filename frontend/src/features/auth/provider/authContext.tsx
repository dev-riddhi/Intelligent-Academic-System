import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import {
  authApi,
  EMPLOYEE_TYPES,
  type UserRole,
  type EmployeeType,
  type RoleScopeAssignment,
  type EmployeeUser,
} from '../api/authApi';
import { tokenStorage } from '@/api/client';

export type { UserRole, EmployeeType, RoleScopeAssignment };
export { EMPLOYEE_TYPES };

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  employeeType?: EmployeeType;
  department?: string;
  departmentId?: string;
  title?: string;
  avatarInitials?: string;
  permissions: string[];
  scopes: RoleScopeAssignment[];
}

export interface RoleScopeFilter {
  schoolId?: string;
  facultyId?: string;
  departmentId?: string;
  programId?: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, employeeTypeOverride?: EmployeeType) => Promise<{ success: boolean; redirectPath: string }>;
  logout: () => void;
  switchEmployeeType: (type: EmployeeType) => void;
  hasRole: (role: string | string[], scope?: RoleScopeFilter) => boolean;
  hasPermission: (permissionKey: string, departmentId?: string) => boolean;
  getScopedDepartmentIds: () => string[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'academia-auth-user';

const resolveEmployeeType = (type?: string | null, isFaculty?: boolean, email?: string): EmployeeType => {
  const normalized = type?.toLowerCase() as EmployeeType | undefined;
  if (normalized && (EMPLOYEE_TYPES as readonly string[]).includes(normalized)) {
    return normalized;
  }
  const emailLower = email?.toLowerCase();
  if (emailLower?.includes('account') || emailLower?.includes('bursar') || emailLower?.includes('finance')) return 'accounts';
  if (emailLower?.includes('registrar')) return 'registrar';
  if (emailLower?.includes('coe') || emailLower?.includes('exam')) return 'coe';
  if (emailLower?.includes('librarian') || emailLower?.includes('library')) return 'librarian';
  if (emailLower?.includes('dean')) return 'dean';
  if (emailLower?.includes('hod')) return 'hod';
  if (emailLower?.includes('it') || emailLower?.includes('tech')) return 'it';
  if (isFaculty) return 'teacher';
  return 'teacher';
};

export const getEmployeeHomePath = (employeeType?: EmployeeType): string => {
  switch (employeeType) {
    case 'it':
      return '/employee/infrastructure';
    case 'accounts':
      return '/employee/fees';
    case 'registrar':
      return '/employee/registrar';
    case 'coe':
      return '/employee/coe';
    case 'dean':
    case 'vc':
    case 'pro_vc':
      return '/employee/dean';
    case 'hod':
      return '/employee/hod';
    case 'program_coordinator':
      return '/employee/coordinator';
    case 'external_examiner':
      return '/employee/moderation';
    case 'librarian':
      return '/employee/library';
    case 'teacher':
    case 'ta_lab_instructor':
      return '/employee/sections';
    case 'staff':
    default:
      return '/employee/dashboard';
  }
};

function mapApiUser(apiUser: EmployeeUser, fallbackRole: UserRole = 'employee', employeeTypeOverride?: EmployeeType): User {
  const emailLower = apiUser.email.toLowerCase();
  const derivedRole: UserRole = apiUser.role
    ? (apiUser.role.toLowerCase() as UserRole)
    : emailLower.includes('admin')
      ? 'admin'
      : emailLower.includes('student')
        ? 'student'
        : fallbackRole;

  const employeeType =
    derivedRole === 'employee'
      ? resolveEmployeeType(apiUser.employeeType || apiUser.roleType || employeeTypeOverride, apiUser.isFaculty, apiUser.email)
      : undefined;

  return {
    id: apiUser.id,
    name:
      apiUser.name ||
      (apiUser.firstName && apiUser.lastName
        ? `${apiUser.firstName} ${apiUser.lastName}`.trim()
        : apiUser.email.split('@')[0]),
    email: apiUser.email,
    role: derivedRole,
    employeeType,
    department: apiUser.department || undefined,
    departmentId: apiUser.departmentId || undefined,
    title: apiUser.designation || undefined,
    avatarInitials:
      apiUser.firstName && apiUser.lastName
        ? `${apiUser.firstName[0]}${apiUser.lastName[0]}`.toUpperCase()
        : apiUser.email.slice(0, 2).toUpperCase(),
    permissions: Array.isArray(apiUser.permissions) ? apiUser.permissions : [],
    scopes: Array.isArray(apiUser.scopes)
      ? apiUser.scopes
      : Array.isArray(apiUser.role_assignments)
        ? apiUser.role_assignments
        : [],
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const token = tokenStorage.getAccessToken() || tokenStorage.getRefreshToken();
      if (!token) {
        return null;
      }
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          ...parsed,
          permissions: Array.isArray(parsed.permissions) ? parsed.permissions : [],
          scopes: Array.isArray(parsed.scopes) ? parsed.scopes : [],
        };
      }
    } catch {
      // ignore parsing error
    }
    return null;
  });

  const [isLoading, setIsLoading] = useState<boolean>(() => {
    return Boolean(tokenStorage.getAccessToken() || tokenStorage.getRefreshToken());
  });

  useEffect(() => {
    const handleAuthExpired = () => {
      setUser(null);
      setIsLoading(false);
      localStorage.removeItem(AUTH_STORAGE_KEY);
    };

    window.addEventListener('academia:auth-expired', handleAuthExpired);
    return () => {
      window.removeEventListener('academia:auth-expired', handleAuthExpired);
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const accessToken = tokenStorage.getAccessToken();
    const refreshToken = tokenStorage.getRefreshToken();

    if (!accessToken && !refreshToken) {
      setUser(null);
      setIsLoading(false);
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return;
    }

    const hydrateSession = async () => {
      try {
        if (!accessToken && refreshToken) {
          const refreshRes = await authApi.refresh(refreshToken);
          if (refreshRes.data?.accessToken) {
            tokenStorage.setAccessToken(refreshRes.data.accessToken);
            if (refreshRes.data.refreshToken) {
              tokenStorage.setRefreshToken(refreshRes.data.refreshToken);
            }
          } else {
            throw new Error('Refresh failed');
          }
        }

        const [res, permRes] = await Promise.all([
          authApi.me(),
          authApi.mePermissions().catch(() => null),
        ]);
        if (!isMounted) return;
        if (res.data) {
          const mappedUser = mapApiUser(res.data);
          if (permRes?.data) {
            if (Array.isArray(permRes.data.permissions)) {
              mappedUser.permissions = permRes.data.permissions;
            }
            const permScopes = permRes.data.scopes || permRes.data.role_assignments;
            if (Array.isArray(permScopes)) {
              mappedUser.scopes = permScopes;
            }
          }
          setUser(mappedUser);
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(mappedUser));
        } else {
          tokenStorage.clearTokens();
          setUser(null);
          localStorage.removeItem(AUTH_STORAGE_KEY);
        }
      } catch {
        if (!isMounted) return;
        tokenStorage.clearTokens();
        setUser(null);
        localStorage.removeItem(AUTH_STORAGE_KEY);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    hydrateSession();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = async (
    email: string,
    password: string,
    employeeTypeOverride?: EmployeeType
  ): Promise<{ success: boolean; redirectPath: string }> => {
    const emailLower = email.toLowerCase().trim();
    const inferredRole: UserRole = emailLower.includes('admin')
      ? 'admin'
      : emailLower.includes('student')
        ? 'student'
        : 'employee';

    const res = await authApi.login({
      email: emailLower,
      password,
      ...(employeeTypeOverride ? { employeeType: employeeTypeOverride } : {}),
    });

    if (!res.data || !res.data.user) {
      throw new Error(res.message || 'Authentication rejected by security provider');
    }

    const mappedUser = mapApiUser(res.data.user, inferredRole, employeeTypeOverride);
    setUser(mappedUser);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(mappedUser));

    let redirectPath = '/admin/dashboard';
    if (mappedUser.role === 'student') {
      redirectPath = '/student/portal';
    } else if (mappedUser.role === 'employee') {
      redirectPath = getEmployeeHomePath(mappedUser.employeeType);
    }

    return { success: true, redirectPath };
  };

  const logout = () => {
    authApi.logout().catch(() => {});
    setUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    tokenStorage.clearTokens();
  };

  const switchEmployeeType = (type: EmployeeType) => {
    if (user && (user.role === 'employee' || user.role === 'admin')) {
      const updated = { ...user, employeeType: type };
      setUser(updated);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
    }
  };

  const hasPermission = (permissionKey: string, departmentId?: string): boolean => {
    if (!user) return false;
    if (user.role === 'admin') return true;
    const hasKey =
      user.permissions.includes('*') || user.permissions.includes(permissionKey);
    if (!hasKey) return false;
    if (!departmentId) return true;
    const scopes = user.scopes || [];
    if (scopes.length === 0) {
      return !user.departmentId || user.departmentId === departmentId;
    }
    return scopes.some(
      (s) => !s.departmentId || s.departmentId === departmentId
    );
  };

  const hasRole = (role: string | string[], scope?: RoleScopeFilter): boolean => {
    if (!user) return false;
    const targets = (Array.isArray(role) ? role : [role]).map((r) => r.toUpperCase());
    if (user.role === 'admin' && targets.includes('ADMIN')) return true;

    const directMatches =
      targets.includes(user.role.toUpperCase()) ||
      (user.employeeType ? targets.includes(user.employeeType.toUpperCase()) : false);

    const scopedMatches = (user.scopes || []).filter((s) =>
      targets.includes(s.roleName.toUpperCase())
    );

    if (!scope) {
      return directMatches || scopedMatches.length > 0;
    }

    const schoolOrFacultyTarget = scope.schoolId || scope.facultyId;
    if (scopedMatches.length > 0) {
      return scopedMatches.some((s) => {
        const sSchool = s.schoolId || s.facultyId;
        if (schoolOrFacultyTarget && sSchool && sSchool !== schoolOrFacultyTarget) return false;
        if (scope.departmentId && s.departmentId && s.departmentId !== scope.departmentId) return false;
        if (scope.programId && s.programId && s.programId !== scope.programId) return false;
        return true;
      });
    }

    if (!directMatches) return false;
    if (scope.departmentId && user.departmentId && user.departmentId !== scope.departmentId) {
      return false;
    }
    return true;
  };

  const getScopedDepartmentIds = (): string[] => {
    if (!user) return [];
    const ids = new Set<string>();
    if (user.departmentId) ids.add(user.departmentId);
    for (const s of user.scopes || []) {
      if (s.departmentId) ids.add(s.departmentId);
    }
    return Array.from(ids);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user && tokenStorage.getAccessToken()),
        isLoading,
        login,
        logout,
        switchEmployeeType,
        hasRole,
        hasPermission,
        getScopedDepartmentIds,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
