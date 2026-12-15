import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  GraduationCap,
  LayoutDashboard,
  Calendar,
  CheckCircle2,
  FileText,
  CreditCard,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  Award,
  BookMarked,
  Library,
} from 'lucide-react';
import { useAuth } from '@/features/auth';
import { useTheme } from '@/provider/themeProvider';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button, Badge } from '@/components/common';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { StudentProvider, useStudent } from '../provider';

interface StudentNavItem {
  name: string;
  url: string;
  icon: React.ComponentType<{ style?: React.CSSProperties; className?: string }>;
}

const studentNavItems: StudentNavItem[] = [
  { name: 'Portal', url: '/student/portal', icon: LayoutDashboard },
  { name: 'Schedule', url: '/student/schedule', icon: Calendar },
  { name: 'Registrations', url: '/student/registrations', icon: BookMarked },
  { name: 'Exams', url: '/student/exams', icon: Award },
  { name: 'Attendance', url: '/student/attendance', icon: CheckCircle2 },
  { name: 'Tuition', url: '/student/tuition', icon: CreditCard },
  { name: 'Library', url: '/student/library', icon: Library },
  { name: 'Documents', url: '/student/documents', icon: FileText },
];

export function StudentLayoutContent() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const { portalData } = useStudent();
  const { theme, setTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const isCurrentRoute = (url: string) => location.pathname === url;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const renderNavTiles = () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        width: '100%',
        minWidth: 0,
        boxSizing: 'border-box',
      }}
    >
      {studentNavItems.map((item) => {
        const active = isCurrentRoute(item.url);
        const Icon = item.icon;
        return (
          <button
            key={item.url}
            type="button"
            onClick={() => {
              navigate(item.url);
              setIsMobileMenuOpen(false);
            }}
            className={`rounded text-left transition-colors cursor-pointer text-xs font-medium ${
              active
                ? 'bg-zinc-100 dark:bg-white/10 text-black dark:text-white font-semibold border-l-2 border-l-black dark:border-l-white'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/5 border-l-2 border-l-transparent'
            }`}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              width: '100%',
              height: '38px',
              padding: '0 12px',
              minWidth: 0,
              boxSizing: 'border-box',
              lineHeight: 1,
            }}
          >
            <Icon style={{ width: '16px', height: '16px', flexShrink: 0 }} />
            <span className="truncate" style={{ minWidth: 0 }}>
              {item.name}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div
      className="grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)]"
      style={{
        width: '100%',
        height: '100vh',
        gridTemplateRows: '56px minmax(0, 1fr)',
        overflow: 'hidden',
        backgroundColor: 'var(--academic-canvas)',
        boxSizing: 'border-box',
      }}
    >
      <aside
        className="hidden md:block md:col-start-1 md:row-start-1 md:row-span-2 border-r border-zinc-200 dark:border-white/10 bg-white dark:bg-[#050505]"
        style={{
          width: '240px',
          height: '100%',
          boxSizing: 'border-box',
          overflowY: 'auto',
        }}
      >
        <div
          style={{
            width: '100%',
            minHeight: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '20px',
            padding: '20px 14px',
            minWidth: 0,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                width: '100%',
                minWidth: 0,
                padding: '0 6px 14px 6px',
                borderBottom: '1px solid var(--academic-border)',
                boxSizing: 'border-box',
              }}
            >
              <div
                className="rounded bg-black text-white dark:bg-white dark:text-black font-mono font-bold text-xs"
                style={{
                  width: '30px',
                  height: '30px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxSizing: 'border-box',
                }}
              >
                <GraduationCap style={{ width: '16px', height: '16px', flexShrink: 0 }} />
              </div>
              <div style={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
                <span className="font-bold text-xs text-zinc-900 dark:text-white block tracking-tight truncate">
                  Scholar
                </span>
                <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 block truncate">
                  Student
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
              width: '100%',
              minWidth: 0,
              paddingTop: '14px',
              borderTop: '1px solid var(--academic-border)',
              boxSizing: 'border-box',
            }}
          >
            <div
              className="rounded border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                width: '100%',
                minWidth: 0,
                padding: '10px',
                boxSizing: 'border-box',
              }}
            >
              <Avatar style={{ width: '28px', height: '28px', flexShrink: 0 }} className="border border-zinc-300 dark:border-white/20">
                <AvatarFallback className="bg-black text-white dark:bg-white dark:text-black text-[10px] font-bold">
                  {user?.avatarInitials || 'ST'}
                </AvatarFallback>
              </Avatar>
              <div style={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
                <span className="text-xs font-semibold text-zinc-900 dark:text-white block truncate">
                  {user?.name || 'Student'}
                </span>
                <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 block truncate">
                  {user?.email || '—'}
                </span>
              </div>
            </div>

            <Button
              variant="secondary"
              size="sm"
              fullWidth
              leftIcon={<LogOut style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
              onClick={handleLogout}
            >
              Sign Out
            </Button>
          </div>
        </div>
      </aside>

      <header
        className="md:col-start-2 md:row-start-1 border-b border-zinc-200 dark:border-white/10 bg-white dark:bg-[#050505]"
        style={{
          width: '100%',
          height: '56px',
          minWidth: 0,
          padding: '0 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            minWidth: 0,
            flex: 1,
            overflow: 'hidden',
          }}
        >
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="md:hidden rounded border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-white/10 cursor-pointer transition-colors"
            style={{
              width: '32px',
              height: '32px',
              padding: 0,
              flexShrink: 0,
              boxSizing: 'border-box',
            }}
          >
            <span
              style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Menu style={{ width: '16px', height: '16px', flexShrink: 0 }} />
            </span>
          </button>
          <span className="font-semibold text-xs text-zinc-900 dark:text-white truncate">
            Student Portal
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
          {portalData?.cumulativeGpa !== undefined && (
            <Badge variant="success" size="md" icon={<Award style={{ width: '13px', height: '13px', flexShrink: 0 }} />}>
              CGPA {portalData.cumulativeGpa.toFixed(2)}
            </Badge>
          )}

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

          <DropdownMenu>
            <DropdownMenuTrigger
              className="rounded border border-zinc-200 dark:border-white/10 bg-zinc-50 hover:bg-zinc-100 dark:bg-white/5 dark:hover:bg-white/10 cursor-pointer outline-none"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                height: '32px',
                padding: '0 8px',
                minWidth: 0,
                maxWidth: '200px',
                boxSizing: 'border-box',
              }}
            >
              <Avatar style={{ width: '22px', height: '22px', flexShrink: 0 }}>
                <AvatarFallback className="bg-black text-white dark:bg-white dark:text-black text-[9px] font-bold">
                  {user?.avatarInitials || 'ST'}
                </AvatarFallback>
              </Avatar>
              <span className="text-xs font-semibold text-zinc-900 dark:text-white hidden sm:inline truncate" style={{ minWidth: 0 }}>
                {user?.name || 'Student'}
              </span>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="bg-white dark:bg-[#121212] border-zinc-200 dark:border-white/15 text-zinc-900 dark:text-zinc-100 shadow-xl"
              style={{ width: '220px', boxSizing: 'border-box' }}
            >
              <DropdownMenuLabel className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Scholar Identity
              </DropdownMenuLabel>
              <div style={{ padding: '4px 8px 8px 8px', minWidth: 0, overflow: 'hidden', boxSizing: 'border-box' }}>
                <span className="text-xs font-semibold text-zinc-900 dark:text-white block truncate">
                  {user?.name || 'Student'}
                </span>
                <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block font-mono truncate">
                  {user?.email || '—'}
                </span>
              </div>
              <DropdownMenuSeparator className="bg-zinc-200 dark:border-white/10" />
              <DropdownMenuItem
                onClick={() => navigate('/student/schedule')}
                className="text-xs cursor-pointer hover:bg-zinc-100 dark:hover:bg-white/10"
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <Calendar style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                <span>Schedule</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => navigate('/student/documents')}
                className="text-xs cursor-pointer hover:bg-zinc-100 dark:hover:bg-white/10"
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <FileText style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                <span>Documents</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator className="bg-zinc-200 dark:border-white/10" />
              <DropdownMenuItem
                onClick={handleLogout}
                className="text-xs cursor-pointer text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20"
                style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
              >
                <LogOut style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                <span>Sign Out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {isMobileMenuOpen && (
        <div
          className="md:hidden bg-black/70"
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 50,
            boxSizing: 'border-box',
          }}
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <div
            className="bg-white dark:bg-[#050505] border-r border-zinc-200 dark:border-white/10"
            style={{
              width: '280px',
              height: '100%',
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '16px',
              boxSizing: 'border-box',
              overflowY: 'auto',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                <span className="font-bold text-xs text-zinc-900 dark:text-white truncate">Navigation</span>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white cursor-pointer"
                  style={{
                    padding: '4px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxSizing: 'border-box',
                  }}
                >
                  <X style={{ width: '16px', height: '16px', flexShrink: 0 }} />
                </button>
              </div>
              {renderNavTiles()}
            </div>

            <Button
              variant="secondary"
              size="sm"
              fullWidth
              leftIcon={<LogOut style={{ width: '14px', height: '14px', flexShrink: 0 }} />}
              onClick={handleLogout}
            >
              Sign Out
            </Button>
          </div>
        </div>
      )}

      <main
        className="md:col-start-2 md:row-start-2"
        style={{
          width: '100%',
          height: '100%',
          minWidth: 0,
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: '24px',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '1600px',
            margin: '0 auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            minWidth: 0,
            boxSizing: 'border-box',
          }}
        >
          <Outlet />
        </div>
      </main>
    </div>
  );
}

export default function StudentLayout() {
  return (
    <StudentProvider>
      <StudentLayoutContent />
    </StudentProvider>
  );
}
