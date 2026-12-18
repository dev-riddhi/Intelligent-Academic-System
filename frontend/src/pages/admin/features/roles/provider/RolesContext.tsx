import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';
import type { AdminRoleItem, AdminPermissionItem } from '@/pages/admin/api/adminApi';
import { rolesApi } from '../api';

interface RolesContextValue {
  roles: AdminRoleItem[];
  permissions: AdminPermissionItem[];
  loading: boolean;
  refresh: () => Promise<void>;
  createRole: (data: { name: string; description?: string; salary?: number; permissionIds: string[] }) => Promise<void>;
  deleteRole: (id: string) => Promise<void>;
}

const RolesContext = createContext<RolesContextValue | null>(null);

export function RolesProvider({ children }: { children: ReactNode }) {
  const [roles, setRoles] = useState<AdminRoleItem[]>([]);
  const [permissions, setPermissions] = useState<AdminPermissionItem[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = async () => {
    try {
      setLoading(true);
      const [rolesRes, permsRes] = await Promise.allSettled([
        rolesApi.getRoles(),
        rolesApi.getPermissions(),
      ]);
      if (rolesRes.status === 'fulfilled' && rolesRes.value.data) {
        setRoles(rolesRes.value.data);
      }
      if (permsRes.status === 'fulfilled' && permsRes.value.data) {
        setPermissions(permsRes.value.data);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const createRole = async (data: { name: string; description?: string; salary?: number; permissionIds: string[] }) => {
    await rolesApi.createRole(data);
    await refresh();
  };

  const deleteRole = async (id: string) => {
    await rolesApi.deleteRole(id);
    await refresh();
  };

  return (
    <RolesContext.Provider value={{ roles, permissions, loading, refresh, createRole, deleteRole }}>
      {children}
    </RolesContext.Provider>
  );
}

export function useRolesContext() {
  const ctx = useContext(RolesContext);
  if (!ctx) throw new Error('useRolesContext must be used inside RolesProvider');
  return ctx;
}
