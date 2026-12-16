import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { request, type ApiResponse } from '@/api/client';
import {
  Briefcase,
  LayoutDashboard,
  BookOpen,
  CalendarCheck,
  Clock,
  Award,
  Server,
  ShieldAlert,
  Headphones,
  Receipt,
  Banknote,
  FileSpreadsheet,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '@/pages/auth';
import { useTheme } from '@/provider/themeProvider';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dropdown, type DropdownItem } from '@/components/common';

interface EmployeeNavItem {
  name: string;
  url: string;
  icon: React.ComponentType<{ style?: React.CSSProperties; className?: string }>;
  permissions: string[];
}

const employeeNavItems: EmployeeNavItem[] = [
  { name: 'Dashboard', url: '/employee/dashboard', icon: LayoutDashboard, permissions: [] },
  { name: 'Sections', url: '/employee/sections', icon: BookOpen, permissions: ['academics:read'] },
  { name: 'Timetable', url: '/employee/timetable', icon: Clock, permissions: ['academics:read'] },
  { name: 'Attendance', url: '/employee/attendance', icon: CalendarCheck, permissions: ['attendance:read'] },
  { name: 'Gradebook', url: '/employee/gradebook', icon: Award, permissions: ['grades:read'] },
  { name: 'Infrastructure', url: '/employee/infrastructure', icon: Server, permissions: ['it:read'] },
  { name: 'Security', url: '/employee/security', icon: ShieldAlert, permissions: ['it:read'] },
  { name: 'Tickets', url: '/employee/tickets', icon: Headphones, permissions: ['it:read'] },
  { name: 'Tuition & Fees', url: '/employee/fees', icon: Receipt, permissions: ['finance:read'] },
  { name: 'Payroll', url: '/employee/payroll', icon: Banknote, permissions: ['finance:read'] },
  { name: 'General Ledger', url: '/employee/ledgers', icon: FileSpreadsheet, permissions: ['finance:read'] },
];

export default function EmployeeLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [backendPermissions, setBackendPermissions] = useState<string[] | null>(null);
  const [accessibleFeatures, setAccessibleFeatures] = useState<string[] | null>(null);

  useEffect(() => {
    let mounted = true;
    request<ApiResponse<{ permissions: string[]; accessibleFeatures: string[] }>>('/employee/dashboard/access')
      .then((res) => {
        if (mounted && res.data) {
          setBackendPermissions(res.data.permissions || []);
          setAccessibleFeatures(res.data.accessibleFeatures || []);
        }
      })
      .catch(() => {
        // Fallback to auth context permissions if request fails
      });
    return () => {
      mounted = false;
    };
  }, []);

  const userPermissions = backendPermissions ?? user?.permissions ?? [];
  const roleLabel = user?.roles.join(', ') || 'Employee';
  const navItems = employeeNavItems.filter((item) => {
    if (item.permissions.length === 0) return true;
    const hasPerm = item.permissions.some((p) => userPermissions.includes(p));
    if (hasPerm) return true;
    if (accessibleFeatures) {
      if (['/employee/sections', '/employee/timetable', '/employee/attendance', '/employee/gradebook'].includes(item.url)) {
        return accessibleFeatures.includes('teacher');
      }
      if (['/employee/infrastructure', '/employee/security', '/employee/tickets'].includes(item.url)) {
        return accessibleFeatures.includes('it');
      }
      if (['/employee/fees', '/employee/payroll', '/employee/ledgers'].includes(item.url)) {
        return accessibleFeatures.includes('accounts');
      }
    }
    return false;
  });

  const isCurrentRoute = (url: string) => location.pathname === url;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const profileMenuItems: DropdownItem[] = [
    { type: 'label', label: 'Employee Identity' },
    {
      type: 'custom',
      content: (
        <div style={{ padding: '2px 8px', minWidth: 0, boxSizing: 'border-box' }}>
          <span className="text-xs font-semibold text-zinc-900 dark:text-white block truncate">
            {user?.name || 'Staff Member'}
          </span>
          <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block font-mono truncate">
            {user?.email}
          </span>
        </div>
      ),
    },
    ...(user?.roles.length
      ? [
          { type: 'separator' as const },
          { type: 'label' as const, label: 'Assigned Roles' },
          {
            type: 'custom' as const,
            content: (
              <div style={{ padding: '2px 8px', minWidth: 0, boxSizing: 'border-box' }}>
                <span className="text-xs text-zinc-600 dark:text-zinc-300 block truncate">
                  {user.roles.join(', ')}
                </span>
              </div>
            ),
          },
        ]
      : []),
    { type: 'separator' },
    {
      label: 'Sign Out',
      variant: 'danger',
      icon: <LogOut style={{ width: '14px', height: '14px', flexShrink: 0 }} />,
      onClick: handleLogout,
    },
  ];

  const renderNavTiles = () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      {navItems.map((item) => {
        const active = isCurrentRoute(item.url);
        const Icon = item.icon;
        return (
          <button
            key={item.url}
            onClick={() => {
              navigate(item.url);
              setIsMobileMenuOpen(false);
            }}
            className={`w-full rounded text-left transition-colors cursor-pointer text-xs font-medium flex items-center ${
              active
                ? 'bg-zinc-100 dark:bg-white/10 text-black dark:text-white font-semibold border-l-2 border-l-black dark:border-l-white'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/5 border-l-2 border-l-transparent'
            }`}
            style={{
              height: '38px',
              padding: '0 12px',
              boxSizing: 'border-box',
              lineHeight: 1,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              <Icon style={{ width: '16px', height: '16px', flexShrink: 0 }} />
              <span className="truncate">{item.name}</span>
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100vh',
        overflow: 'hidden',
        backgroundColor: 'var(--academic-canvas)',
        boxSizing: 'border-box',
      }}
    >
      <aside
        className="hidden md:flex flex-col justify-between shrink-0 border-r border-zinc-200 dark:border-white/10 bg-white dark:bg-[#050505]"
        style={{
          width: '260px',
          height: '100%',
          padding: '20px 14px',
          boxSizing: 'border-box',
          overflowY: 'auto',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '0 6px 14px 6px',
              borderBottom: '1px solid var(--academic-border)',
              boxSizing: 'border-box',
            }}
          >
            <div
              className="rounded bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-mono font-bold text-xs shrink-0"
              style={{ width: '30px', height: '30px' }}
            >
              <Briefcase style={{ width: '16px', height: '16px' }} />
            </div>
            <div style={{ minWidth: 0 }}>
              <span className="font-bold text-xs text-zinc-900 dark:text-white block tracking-tight truncate">
                Staff
              </span>
              <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 block truncate uppercase">
                {roleLabel}
              </span>
            </div>
          </div>

          {renderNavTiles()}
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            paddingTop: '14px',
            borderTop: '1px solid var(--academic-border)',
            boxSizing: 'border-box',
          }}
        >
          <Dropdown
            align="left"
            width="218px"
            ariaLabel="Account menu"
            triggerClassName="border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 hover:bg-zinc-100 dark:hover:bg-white/10"
            triggerStyle={{ width: '100%', padding: '10px 12px', boxSizing: 'border-box' }}
            trigger={
              <>
                <Avatar
                  style={{ width: '28px', height: '28px', flexShrink: 0 }}
                  className="border border-zinc-300 dark:border-white/20"
                >
                  <AvatarFallback className="bg-black text-white dark:bg-white dark:text-black text-[10px] font-bold">
                    {user?.avatarInitials || 'EM'}
                  </AvatarFallback>
                </Avatar>
                <div style={{ minWidth: 0, flex: 1, overflow: 'hidden', textAlign: 'left' }}>
                  <span className="text-xs font-semibold text-zinc-900 dark:text-white block truncate">
                    {user?.name || 'Staff Member'}
                  </span>
                  <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 block truncate">
                    {user?.title || user?.email || 'Staff'}
                  </span>
                </div>
                <ChevronDown
                  className="text-zinc-400"
                  style={{ width: '13px', height: '13px', flexShrink: 0 }}
                />
              </>
            }
            items={profileMenuItems}
          />
        </div>
      </aside>

      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          minWidth: 0,
          boxSizing: 'border-box',
        }}
      >
        <header
          className="border-b border-zinc-200 dark:border-white/10 bg-white dark:bg-[#050505] shrink-0"
          style={{
            height: '56px',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden rounded p-1 text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white cursor-pointer"
            >
              <Menu style={{ width: '18px', height: '18px' }} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                className="font-semibold text-xs text-zinc-900 dark:text-white capitalize truncate"
                style={{ minWidth: 0, maxWidth: '220px' }}
              >
                {roleLabel}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Dropdown
              align="right"
              width="150px"
              ariaLabel="Theme"
              triggerClassName="justify-center border border-zinc-200 dark:border-white/15 bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/15"
              triggerStyle={{ width: '34px', height: '34px', padding: 0 }}
              trigger={
                theme === 'dark' ? (
                  <Sun style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                ) : (
                  <Moon style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                )
              }
              items={[
                { label: 'Light', checked: theme === 'light', onClick: () => setTheme('light') },
                { label: 'Dark', checked: theme === 'dark', onClick: () => setTheme('dark') },
                { label: 'System', checked: theme === 'system', onClick: () => setTheme('system') },
              ]}
            />
          </div>
        </header>

        {isMobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-50 bg-black/70 flex" onClick={() => setIsMobileMenuOpen(false)}>
            <div
              className="bg-white dark:bg-[#050505] border-r border-zinc-200 dark:border-white/10 p-4 flex flex-col justify-between"
              style={{ width: '280px', height: '100%', boxSizing: 'border-box' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span
                    className="font-bold text-xs text-zinc-900 dark:text-white capitalize truncate"
                    style={{ minWidth: 0, maxWidth: '220px' }}
                  >
                    {roleLabel} View
                  </span>
                  <button onClick={() => setIsMobileMenuOpen(false)} className="p-1 text-zinc-500">
                    <X style={{ width: '16px', height: '16px' }} />
                  </button>
                </div>
                {renderNavTiles()}
              </div>

              <button
                onClick={handleLogout}
                className="w-full rounded border border-zinc-200 dark:border-white/10 bg-zinc-100 hover:bg-zinc-200 text-zinc-800 text-xs font-medium py-2 flex items-center justify-center gap-2"
              >
                <LogOut style={{ width: '14px', height: '14px' }} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        )}

        <main style={{ flex: 1, overflowY: 'auto', padding: '24px', boxSizing: 'border-box' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
