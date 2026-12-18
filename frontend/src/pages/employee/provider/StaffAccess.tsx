import { createContext, useContext } from 'react';

export const StaffAccess = createContext({
  admin: false,
  permissions: [] as string[],
  roles: [] as string[],
});

export function useStaffAccess() {
  const { admin, permissions, roles } = useContext(StaffAccess);
  const can = (permission: string) => admin || permissions.includes(permission);
  const canAny = (...required: string[]) => admin || required.some((p) => permissions.includes(p));
  const base = admin ? '/admin' : '/employee';
  return { admin, roles, permissions, can, canAny, base } as const;
}
