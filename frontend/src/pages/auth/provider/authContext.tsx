import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import { authApi } from '../api/authApi';
import { tokenStorage } from '@/api/client';

export type UserRole = 'student' | 'employee' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roles: string[];
  permissions: string[];
  department?: string;
  title?: string;
  avatarInitials?: string;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; redirectPath: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'academia-auth-user';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const token = tokenStorage.getAccessToken();
      if (!token) {
        return null;
      }
      const stored = localStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as User;
        return {
          ...parsed,
          roles: parsed.roles || [],
          permissions: parsed.permissions || [],
        };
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
          const mappedUser: User = {
            id: apiUser.id,
            name: apiUser.name || (apiUser.firstName && apiUser.lastName ? `${apiUser.firstName} ${apiUser.lastName}` : apiUser.email.split('@')[0]),
            email: apiUser.email,
            role: apiUser.role || 'employee',
            roles: apiUser.roles || [],
            permissions: apiUser.permissions || [],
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
    password: string
  ): Promise<{ success: boolean; redirectPath: string }> => {
    const res = await authApi.login({
      email: email.toLowerCase().trim(),
      password,
    });

    if (!res.data || !res.data.user) {
      throw new Error(res.message || 'Authentication rejected by security provider');
    }

    const apiUser = res.data.user;
    const resolvedRole: UserRole = apiUser.role || 'employee';

    const mappedUser: User = {
      id: apiUser.id,
      name: apiUser.name || (apiUser.firstName && apiUser.lastName ? `${apiUser.firstName} ${apiUser.lastName}` : apiUser.email.split('@')[0]),
      email: apiUser.email,
      role: resolvedRole,
      roles: apiUser.roles || [],
      permissions: apiUser.permissions || [],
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
      redirectPath = '/employee/dashboard';
    }

    return { success: true, redirectPath };
  };

  const logout = () => {
    authApi.logout().catch(() => {});
    setUser(null);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    tokenStorage.clearTokens();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user && tokenStorage.getAccessToken()),
        isLoading,
        login,
        logout,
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
