import { createContext, useContext } from 'react';

export const StaffAccess = createContext({
  admin: false,
  permissions: [] as string[],
  roles: [] as string[],
});

export function useStaffAccess() {
  const { admin, permissions, roles } = useContext(StaffAccess);
  const can = (permission: string) => admin || permissions.includes(permission);
  return { admin, roles, permissions, can, base: admin ? '/admin' : '/employee' };
}
