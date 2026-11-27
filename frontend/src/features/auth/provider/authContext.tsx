import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { authApi } from '../api/authApi';
import { tokenStorage } from '@/api/client';

export type UserRole = 'student' | 'employee' | 'admin';
export type EmployeeType = 'teacher' | 'it' | 'accounts';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  employeeType?: EmployeeType;
  department?: string;
  title?: string;
  avatarInitials?: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string, employeeTypeOverride?: EmployeeType) => Promise<{ success: boolean; redirectPath: string }>;
  logout: () => void;
  switchEmployeeType: (type: EmployeeType) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'academia-auth-user';

const resolveEmployeeType = (type?: string, isFaculty?: boolean, email?: string): EmployeeType => {
  if (type === 'teacher' || type === 'it' || type === 'accounts') {
    return type;
  }
  if (isFaculty) return 'teacher';
  if (email?.includes('it') || email?.includes('tech')) return 'it';
  if (email?.includes('account') || email?.includes('bursar') || email?.includes('finance')) return 'accounts';
  return 'teacher';
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const token = tokenStorage.getAccessToken();
      if (!token) {
        return null;
      }
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {
      // ignore parsing error
    }
    return null;
  });

  const [isLoading, setIsLoading] = useState<boolean>(() => {
    return Boolean(tokenStorage.getAccessToken());
  });

  useEffect(() => {
    let isMounted = true;
    const token = tokenStorage.getAccessToken();

    if (!token) {
      setUser(null);
      setIsLoading(false);
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return;
    }

    authApi
      .me()
      .then((res) => {
        if (!isMounted) return;
        if (res.data) {
          const apiUser = res.data;
          const emailLower = apiUser.email.toLowerCase();
          const derivedRole: UserRole = apiUser.role
            ? apiUser.role
            : emailLower.includes('admin')
            ? 'admin'
            : emailLower.includes('student')
            ? 'student'
            : 'employee';

          const mappedUser: User = {
            id: apiUser.id,
            name: apiUser.name || (apiUser.firstName && apiUser.lastName ? `${apiUser.firstName} ${apiUser.lastName}` : apiUser.email.split('@')[0]),
            email: apiUser.email,
            role: derivedRole,
            employeeType: derivedRole === 'employee' ? resolveEmployeeType(apiUser.employeeType, apiUser.isFaculty, apiUser.email) : undefined,
            department: apiUser.department || undefined,
            title: apiUser.designation || undefined,
            avatarInitials: (apiUser.firstName && apiUser.lastName)
              ? `${apiUser.firstName[0]}${apiUser.lastName[0]}`.toUpperCase()
              : apiUser.email.slice(0, 2).toUpperCase(),
          };

          setUser(mappedUser);
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(mappedUser));
        } else {
          tokenStorage.clearTokens();
          setUser(null);
          localStorage.removeItem(AUTH_STORAGE_KEY);
        }
      })
      .catch(() => {
        if (!isMounted) return;
        tokenStorage.clearTokens();
        setUser(null);
        localStorage.removeItem(AUTH_STORAGE_KEY);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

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
      role: inferredRole,
      employeeType: inferredRole === 'employee' ? (employeeTypeOverride || 'teacher') : undefined,
    });

    if (!res.data || !res.data.user) {
      throw new Error(res.message || 'Authentication rejected by security provider');
    }

    const apiUser = res.data.user;
    const resolvedRole: UserRole = apiUser.role || inferredRole;
    const finalEmployeeType = resolvedRole === 'employee'
      ? resolveEmployeeType(employeeTypeOverride || apiUser.employeeType, apiUser.isFaculty, apiUser.email)
      : undefined;

    const mappedUser: User = {
      id: apiUser.id,
      name: apiUser.name || (apiUser.firstName && apiUser.lastName ? `${apiUser.firstName} ${apiUser.lastName}` : apiUser.email.split('@')[0]),
      email: apiUser.email,
      role: resolvedRole,
      employeeType: finalEmployeeType,
      department: apiUser.department || undefined,
      title: apiUser.designation || undefined,
      avatarInitials: (apiUser.firstName && apiUser.lastName)
        ? `${apiUser.firstName[0]}${apiUser.lastName[0]}`.toUpperCase()
        : apiUser.email.slice(0, 2).toUpperCase(),
    };

    setUser(mappedUser);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(mappedUser));

    let redirectPath = '/admin/dashboard';
    if (mappedUser.role === 'student') {
      redirectPath = '/student/portal';
    } else if (mappedUser.role === 'employee') {
      if (mappedUser.employeeType === 'it') {
        redirectPath = '/employee/infrastructure';
      } else if (mappedUser.employeeType === 'accounts') {
        redirectPath = '/employee/fees';
      } else {
        redirectPath = '/employee/sections';
      }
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
    if (user && user.role === 'employee') {
      const updated = { ...user, employeeType: type };
      setUser(updated);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
    }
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
