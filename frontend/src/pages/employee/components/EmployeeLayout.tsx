import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { request, type ApiResponse } from '@/api/client';
import { Briefcase, LayoutDashboard, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/pages/auth';
import { Button, LoadingState, Notice, PortalShell } from '@/components/common';
import { StaffAccess } from '../provider/StaffAccess';
import { adminPages, staffPages } from '../features/staffPages';

type Access = { permissions: string[]; roles: string[] };

export function StaffLayout({ admin = false }: { admin?: boolean }) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [access, setAccess] = useState<Access | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (admin) return;
    let current = true;
    const load = async () => {
      try {
        const { data } = await request<ApiResponse<Access>>('/employee/dashboard/access');
        if (current) { setAccess(data); setFailed(false); }
      } catch {
        if (current) { setAccess(null); setFailed(true); }
      }
    };
    void load();
    window.addEventListener('focus', load);
    return () => { current = false; window.removeEventListener('focus', load); };
  }, [admin, user?.id]);

  const signOut = () => { logout(); navigate('/login', { replace: true }); };
  if (!admin && !access) {
    return failed ? <Notice variant="error">Could not load permissions.
      <Button onClick={() => window.location.reload()}>Retry</Button>
      <Button onClick={signOut}>Sign out</Button>
    </Notice> : <LoadingState fullPage message="Loading permissions..." />;
  }

  const roles = access?.roles ?? [];
  const permissions = access?.permissions ?? [];
  const title = admin ? 'Administration' : roles.join(', ') || 'Employee';
  const pages = admin ? adminPages : staffPages.filter(page => permissions.includes(page.permission));
  const navItems = pages.map(({ path, name, icon }) => ({
      name: !admin && path === 'dashboard' ? 'Institution overview' : name,
      url: admin ? '/admin/' + path : '/employee/' + (path === 'dashboard' ? 'overview' : path),
      icon,
    }));
  if (!admin) navItems.unshift({ name: 'Dashboard', url: '/employee/dashboard', icon: LayoutDashboard });

  return (
    <StaffAccess.Provider value={{ admin, permissions, roles }}>
      <PortalShell
        brandTitle={admin ? 'Admin' : 'Staff'}
        brandSubtitle={admin ? 'Control Panel' : title}
        brandIcon={admin ? <ShieldAlert size={16} /> : <Briefcase size={16} />}
        navItems={navItems}
        userName={user?.name || title}
        userSubtitle={user?.title || user?.email || title}
        userInitials={user?.avatarInitials || (admin ? 'AD' : 'EM')}
        accountEmail={user?.email}
        accountRoles={admin ? ['Administrator'] : roles}
        headerTitle={title}
        onLogout={signOut}
      />
    </StaffAccess.Provider>
  );
}

export default function EmployeeLayout() {
  return <StaffLayout />;
}
