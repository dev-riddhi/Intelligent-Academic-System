import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Briefcase,
  LayoutDashboard,
  BookOpen,
  CalendarCheck,
  Clock,
  Award,
  Terminal,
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
import { useAuth, type EmployeeType } from '@/features/auth';
import { useTheme } from '@/provider/themeProvider';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/common';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface EmployeeNavItem {
  name: string;
  url: string;
  icon: React.ComponentType<{ style?: React.CSSProperties; className?: string }>;
}

const teacherNavItems: EmployeeNavItem[] = [
  { name: 'Dashboard', url: '/employee/dashboard', icon: LayoutDashboard },
  { name: 'Sections', url: '/employee/sections', icon: BookOpen },
  { name: 'Timetable', url: '/employee/timetable', icon: Clock },
  { name: 'Attendance', url: '/employee/attendance', icon: CalendarCheck },
  { name: 'Gradebook', url: '/employee/gradebook', icon: Award },
];

const itNavItems: EmployeeNavItem[] = [
  { name: 'Dashboard', url: '/employee/dashboard', icon: LayoutDashboard },
  { name: 'Infrastructure', url: '/employee/infrastructure', icon: Server },
  { name: 'Security', url: '/employee/security', icon: ShieldAlert },
  { name: 'Tickets', url: '/employee/tickets', icon: Headphones },
];

const accountsNavItems: EmployeeNavItem[] = [
  { name: 'Dashboard', url: '/employee/dashboard', icon: LayoutDashboard },
  { name: 'Tuition & Fees', url: '/employee/fees', icon: Receipt },
  { name: 'Payroll', url: '/employee/payroll', icon: Banknote },
  { name: 'General Ledger', url: '/employee/ledgers', icon: FileSpreadsheet },
];

export default function EmployeeLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, switchEmployeeType } = useAuth();
  const { theme, setTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const currentType: EmployeeType = user?.employeeType || 'teacher';
  const canSwitchSpecialization = user?.role === 'admin';

  const getNavItems = (): EmployeeNavItem[] => {
    switch (currentType) {
      case 'it':
        return itNavItems;
      case 'accounts':
        return accountsNavItems;
      case 'teacher':
      default:
        return teacherNavItems;
    }
  };

  const navItems = getNavItems();

  const isCurrentRoute = (url: string) => location.pathname === url;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const handleSwitchType = (newType: EmployeeType) => {
    switchEmployeeType(newType);
    navigate('/employee/dashboard');
  };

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
                {currentType}
              </span>
            </div>
          </div>

          {canSwitchSpecialization && (
            <div
              className="rounded border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-zinc-900 p-0.5"
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '2px',
                boxSizing: 'border-box',
              }}
            >
              <button
                onClick={() => handleSwitchType('teacher')}
                className={`rounded text-[11px] font-semibold py-1 transition-colors cursor-pointer text-center ${
                  currentType === 'teacher'
                    ? 'bg-black text-white dark:bg-white dark:text-black shadow-xs'
                    : 'text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                Teacher
              </button>
              <button
                onClick={() => handleSwitchType('it')}
                className={`rounded text-[11px] font-semibold py-1 transition-colors cursor-pointer text-center ${
                  currentType === 'it'
                    ? 'bg-black text-white dark:bg-white dark:text-black shadow-xs'
                    : 'text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                IT
              </button>
              <button
                onClick={() => handleSwitchType('accounts')}
                className={`rounded text-[11px] font-semibold py-1 transition-colors cursor-pointer text-center ${
                  currentType === 'accounts'
                    ? 'bg-black text-white dark:bg-white dark:text-black shadow-xs'
                    : 'text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                Accounts
              </button>
            </div>
          )}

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
          <div
            className="rounded border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-white/5 p-2.5"
            style={{ display: 'flex', alignItems: 'center', gap: '10px', boxSizing: 'border-box' }}
          >
            <Avatar style={{ width: '28px', height: '28px', flexShrink: 0 }} className="border border-zinc-300 dark:border-white/20">
              <AvatarFallback className="bg-black text-white dark:bg-white dark:text-black text-[10px] font-bold">
                {user?.avatarInitials || 'EM'}
              </AvatarFallback>
            </Avatar>
            <div style={{ minWidth: 0, flex: 1 }}>
              <span className="text-xs font-semibold text-zinc-900 dark:text-white block truncate">
                {user?.name || 'Staff Member'}
              </span>
              <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400 block truncate">
                {user?.title || user?.email || 'Staff'}
              </span>
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            fullWidth
            leftIcon={<LogOut style={{ width: '13px', height: '13px' }} />}
            onClick={handleLogout}
          >
            Sign Out
          </Button>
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden rounded p-1 text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white cursor-pointer"
            >
              <Menu style={{ width: '18px', height: '18px' }} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className="font-semibold text-xs text-zinc-900 dark:text-white capitalize">
                {currentType}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Button
              variant="secondary"
              size="icon"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              title="Toggle Theme"
            >
              {theme === 'dark' ? <Sun style={{ width: '14px', height: '14px' }} /> : <Moon style={{ width: '14px', height: '14px' }} />}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger
                className="rounded border border-zinc-200 dark:border-white/10 bg-zinc-50 hover:bg-zinc-100 dark:bg-white/5 dark:hover:bg-white/10 p-1 flex items-center gap-2 cursor-pointer outline-none"
                style={{ height: '32px', padding: '0 8px', boxSizing: 'border-box' }}
              >
                <Avatar style={{ width: '22px', height: '22px' }}>
                  <AvatarFallback className="bg-black text-white dark:bg-white dark:text-black text-[9px] font-bold">
                    {user?.avatarInitials || 'EM'}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs font-semibold text-zinc-900 dark:text-white hidden sm:inline">
                  {user?.name || 'Staff Member'}
                </span>
                <ChevronDown style={{ width: '12px', height: '12px' }} className="text-zinc-400" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-white dark:bg-[#121212] border-zinc-200 dark:border-white/15 text-zinc-900 dark:text-zinc-100 shadow-xl">
                <DropdownMenuLabel className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Employee Identity
                </DropdownMenuLabel>
                <div style={{ padding: '4px 8px 8px 8px' }}>
                  <span className="text-xs font-semibold text-zinc-900 dark:text-white block">{user?.name}</span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block font-mono">{user?.email}</span>
                </div>
                {canSwitchSpecialization && (
                  <>
                    <DropdownMenuSeparator className="bg-zinc-200 dark:border-white/10" />
                    <DropdownMenuLabel className="text-[10px] text-zinc-400 uppercase font-mono">
                      Switch Role View
                    </DropdownMenuLabel>
                    <DropdownMenuItem onClick={() => handleSwitchType('teacher')} className="text-xs cursor-pointer hover:bg-zinc-100 dark:hover:bg-white/10">
                      <BookOpen className="mr-2 h-3.5 w-3.5" /> Teacher View
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleSwitchType('it')} className="text-xs cursor-pointer hover:bg-zinc-100 dark:hover:bg-white/10">
                      <Terminal className="mr-2 h-3.5 w-3.5" /> IT Systems View
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleSwitchType('accounts')} className="text-xs cursor-pointer hover:bg-zinc-100 dark:hover:bg-white/10">
                      <Receipt className="mr-2 h-3.5 w-3.5" /> Accounts View
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator className="bg-zinc-200 dark:border-white/10" />
                <DropdownMenuItem onClick={handleLogout} className="text-xs cursor-pointer text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20">
                  <LogOut className="mr-2 h-3.5 w-3.5" /> Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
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
                  <span className="font-bold text-xs text-zinc-900 dark:text-white capitalize">
                    {currentType} View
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
