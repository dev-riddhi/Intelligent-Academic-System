import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  ShieldAlert,
  LayoutDashboard,
  Users,
  Building,
  Layers,
  BookOpen,
  Calendar,
  Settings,
  Database,
  Shield,
  CalendarCheck,
  Landmark,
  DoorOpen,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/features/auth';
import { useTheme } from '@/provider/themeProvider';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/common';

interface AdminNavItem {
  name: string;
  url: string;
  icon: React.ComponentType<{ style?: React.CSSProperties; className?: string }>;
}

const ADMIN_NAV_ITEMS: AdminNavItem[] = [
  { name: 'Dashboard', url: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Users', url: '/admin/users', icon: Users },
  { name: 'Roles & Permissions', url: '/admin/roles', icon: Shield },
  { name: 'Staff Attendance', url: '/admin/employee-attendance', icon: CalendarCheck },
  { name: 'Institutes', url: '/admin/institutes', icon: Landmark },
  { name: 'Departments', url: '/admin/departments', icon: Building },
  { name: 'Buildings & Rooms', url: '/admin/rooms', icon: DoorOpen },
  { name: 'Programs', url: '/admin/programs', icon: Layers },
  { name: 'Courses', url: '/admin/courses', icon: BookOpen },
  { name: 'Academic Years', url: '/admin/years', icon: Calendar },
  { name: 'Settings', url: '/admin/settings', icon: Settings },
  { name: 'Backups', url: '/admin/backups', icon: Database },
];

export default function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleNavigate = (url: string) => {
    navigate(url);
    setIsMobileMenuOpen(false);
  };

  return (
    <div
      className="grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)]"
      style={{
        width: '100%',
        height: '100vh',
        gridTemplateRows: '64px minmax(0, 1fr)',
        overflow: 'hidden',
        backgroundColor: 'var(--academic-canvas)',
        boxSizing: 'border-box',
      }}
    >
      <header
        className="md:col-start-2 md:row-start-1 border-b border-zinc-200 dark:border-white/10 bg-white dark:bg-[#050505]"
        style={{
          width: '100%',
          height: '64px',
          minWidth: 0,
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', minWidth: 0, boxSizing: 'border-box' }}>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="md:hidden rounded border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer transition-colors"
            style={{
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              boxSizing: 'border-box',
            }}
          >
            {isMobileMenuOpen ? (
              <X style={{ width: '16px', height: '16px', flexShrink: 0 }} />
            ) : (
              <Menu style={{ width: '16px', height: '16px', flexShrink: 0 }} />
            )}
          </button>

          <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate">
            Admin Console
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0, boxSizing: 'border-box' }}>
          <Button
            variant="secondary"
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            title="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun style={{ width: '14px', height: '14px', flexShrink: 0 }} />
            ) : (
              <Moon style={{ width: '14px', height: '14px', flexShrink: 0 }} />
            )}
          </Button>
        </div>
      </header>

      <aside
        className={`${
          isMobileMenuOpen ? 'flex' : 'hidden'
        } md:flex md:col-start-1 md:row-span-2 md:row-start-1 md:w-[240px] border-b md:border-b-0 md:border-r border-zinc-200 dark:border-white/10 bg-white dark:bg-[#050505]`}
        style={{
          width: '100%',
          height: '100%',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '16px',
          overflowY: 'auto',
          minWidth: 0,
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            width: '100%',
            minWidth: 0,
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              paddingBottom: '16px',
              borderBottom: '1px solid var(--academic-border)',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            <div
              className="rounded bg-black text-white dark:bg-white dark:text-black font-mono font-bold text-xs"
              style={{
                width: '32px',
                height: '32px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxSizing: 'border-box',
              }}
            >
              <ShieldAlert style={{ width: '16px', height: '16px', flexShrink: 0 }} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
              <span className="font-bold text-xs text-zinc-900 dark:text-white tracking-tight truncate">
                Admin Console
              </span>
              <span className="text-[10px] font-mono uppercase text-zinc-500 dark:text-zinc-400 truncate">
                {user?.role || 'admin'}
              </span>
            </div>
          </div>

          <nav
            aria-label="Admin navigation"
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              width: '100%',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            {ADMIN_NAV_ITEMS.map((item) => {
              const active = location.pathname === item.url;
              const Icon = item.icon;
              return (
                <button
                  key={item.url}
                  type="button"
                  onClick={() => handleNavigate(item.url)}
                  className={`rounded text-left transition-colors cursor-pointer text-xs font-medium border-l-2 ${
                    active
                      ? 'bg-zinc-100 dark:bg-white/10 text-black dark:text-white font-semibold border-l-black dark:border-l-white'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/5 border-l-transparent'
                  }`}
                  style={{
                    width: '100%',
                    height: '36px',
                    padding: '6px 12px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    minWidth: 0,
                    boxSizing: 'border-box',
                    lineHeight: 1,
                  }}
                >
                  <Icon style={{ width: '16px', height: '16px', flexShrink: 0 }} />
                  <span className="truncate">{item.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            paddingTop: '16px',
            borderTop: '1px solid var(--academic-border)',
            width: '100%',
            minWidth: 0,
            boxSizing: 'border-box',
          }}
        >
          <div
            className="rounded border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5"
            style={{
              padding: '8px',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              width: '100%',
              minWidth: 0,
              boxSizing: 'border-box',
            }}
          >
            <Avatar style={{ width: '28px', height: '28px', flexShrink: 0 }}>
              <AvatarFallback className="bg-black text-white dark:bg-white dark:text-black text-[10px] font-bold">
                {user?.avatarInitials || 'AD'}
              </AvatarFallback>
            </Avatar>
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
              <span className="font-bold text-xs text-zinc-900 dark:text-white truncate">
                {user?.name || 'Administrator'}
              </span>
              <span className="text-[10px] font-mono text-zinc-600 dark:text-zinc-300 truncate">
                {user?.email || '—'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded border border-zinc-200 dark:border-white/10 bg-zinc-50 hover:bg-zinc-100 dark:bg-white/5 dark:hover:bg-white/10 text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer text-xs font-medium"
            style={{
              width: '100%',
              height: '36px',
              padding: '6px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              boxSizing: 'border-box',
            }}
          >
            <LogOut style={{ width: '14px', height: '14px', flexShrink: 0 }} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      <main
        className={`${
          isMobileMenuOpen ? 'hidden md:block' : 'block'
        } md:col-start-2 md:row-start-2`}
        style={{
          width: '100%',
          height: '100%',
          minWidth: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '24px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '1200px',
            margin: '0 auto',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
            boxSizing: 'border-box',
          }}
        >
          <Outlet />
        </div>
      </main>
    </div>
  );
}
