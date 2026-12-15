import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Briefcase,
  LayoutDashboard,
  BookOpen,
  CalendarCheck,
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
  FileText,
  Landmark,
  DoorOpen,
  ClipboardCheck,
  FileCheck2,
  Library,
  Layers,
} from 'lucide-react';
import { useAuth, getEmployeeHomePath, type EmployeeType } from '@/features/auth';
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
  { name: 'Attendance', url: '/employee/attendance', icon: CalendarCheck },
  { name: 'Gradebook', url: '/employee/gradebook', icon: Award },
  { name: 'Question Papers', url: '/employee/question-papers', icon: FileText },
  { name: 'Moderation', url: '/employee/moderation', icon: FileCheck2 },
];

const taNavItems: EmployeeNavItem[] = [
  { name: 'Dashboard', url: '/employee/dashboard', icon: LayoutDashboard },
  { name: 'Sections', url: '/employee/sections', icon: BookOpen },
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
  { name: 'Fee Invoices', url: '/employee/invoices', icon: FileText },
  { name: 'Payroll', url: '/employee/payroll', icon: Banknote },
  { name: 'General Ledger', url: '/employee/ledgers', icon: FileSpreadsheet },
];

const registrarNavItems: EmployeeNavItem[] = [
  { name: 'Dashboard', url: '/employee/dashboard', icon: LayoutDashboard },
  { name: 'Registrar Office', url: '/employee/registrar', icon: DoorOpen },
];

const coeNavItems: EmployeeNavItem[] = [
  { name: 'Dashboard', url: '/employee/dashboard', icon: LayoutDashboard },
  { name: 'Controller of Exams', url: '/employee/coe', icon: Award },
];

const deanNavItems: EmployeeNavItem[] = [
  { name: 'Dashboard', url: '/employee/dashboard', icon: LayoutDashboard },
  { name: "Dean's Office", url: '/employee/dean', icon: Landmark },
  { name: 'Department HoD', url: '/employee/hod', icon: Layers },
];

const executiveNavItems: EmployeeNavItem[] = [
  { name: 'Dashboard', url: '/employee/dashboard', icon: LayoutDashboard },
  { name: "Dean's Office", url: '/employee/dean', icon: Landmark },
  { name: 'Department HoD', url: '/employee/hod', icon: Layers },
  { name: 'Registrar Office', url: '/employee/registrar', icon: DoorOpen },
];

const hodNavItems: EmployeeNavItem[] = [
  { name: 'Dashboard', url: '/employee/dashboard', icon: LayoutDashboard },
  { name: 'Department HoD', url: '/employee/hod', icon: Layers },
  { name: 'Coordinator', url: '/employee/coordinator', icon: ClipboardCheck },
  { name: 'Question Papers', url: '/employee/question-papers', icon: FileText },
  { name: 'Moderation', url: '/employee/moderation', icon: FileCheck2 },
];

const coordinatorNavItems: EmployeeNavItem[] = [
  { name: 'Dashboard', url: '/employee/dashboard', icon: LayoutDashboard },
  { name: 'Program Coordinator', url: '/employee/coordinator', icon: ClipboardCheck },
];

const moderationNavItems: EmployeeNavItem[] = [
  { name: 'Dashboard', url: '/employee/dashboard', icon: LayoutDashboard },
  { name: 'Question Moderation', url: '/employee/moderation', icon: FileCheck2 },
];

const libraryNavItems: EmployeeNavItem[] = [
  { name: 'Dashboard', url: '/employee/dashboard', icon: LayoutDashboard },
  { name: 'Library', url: '/employee/library', icon: Library },
];

const staffNavItems: EmployeeNavItem[] = [
  { name: 'Dashboard', url: '/employee/dashboard', icon: LayoutDashboard },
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
      case 'registrar':
        return registrarNavItems;
      case 'coe':
        return coeNavItems;
      case 'dean':
        return deanNavItems;
      case 'vc':
      case 'pro_vc':
        return executiveNavItems;
      case 'hod':
        return hodNavItems;
      case 'program_coordinator':
        return coordinatorNavItems;
      case 'external_examiner':
        return moderationNavItems;
      case 'librarian':
        return libraryNavItems;
      case 'ta_lab_instructor':
        return taNavItems;
      case 'staff':
        return staffNavItems;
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
    navigate(getEmployeeHomePath(newType));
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
      {navItems.map((item) => {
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
              width: '100%',
              height: '38px',
              padding: '0 12px',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              minWidth: 0,
              boxSizing: 'border-box',
              lineHeight: 1,
            }}
          >
            <Icon style={{ width: '16px', height: '16px', flexShrink: 0 }} />
            <span className="truncate" style={{ minWidth: 0, flex: 1 }}>
              {item.name}
            </span>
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
        className="hidden md:flex border-r border-zinc-200 dark:border-white/10 bg-white dark:bg-[#050505]"
        style={{
          width: '260px',
          height: '100%',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flexShrink: 0,
          padding: '20px 14px',
          boxSizing: 'border-box',
          overflowY: 'auto',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '18px',
            width: '100%',
            minWidth: 0,
            boxSizing: 'border-box',
          }}
        >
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
              <Briefcase style={{ width: '16px', height: '16px', flexShrink: 0 }} />
            </div>
            <div style={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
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
              className="rounded border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-zinc-900"
              style={{
                width: '100%',
                minWidth: 0,
                display: 'grid',
                gridTemplateColumns: '1fr 1fr 1fr',
                gap: '2px',
                padding: '2px',
                boxSizing: 'border-box',
              }}
            >
              <button
                type="button"
                onClick={() => handleSwitchType('teacher')}
                className={`rounded text-[11px] font-semibold transition-colors cursor-pointer text-center truncate ${
                  currentType === 'teacher'
                    ? 'bg-black text-white dark:bg-white dark:text-black shadow-xs'
                    : 'text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white'
                }`}
                style={{ padding: '4px 6px', minWidth: 0, boxSizing: 'border-box' }}
              >
                Teacher
              </button>
              <button
                type="button"
                onClick={() => handleSwitchType('it')}
                className={`rounded text-[11px] font-semibold transition-colors cursor-pointer text-center truncate ${
                  currentType === 'it'
                    ? 'bg-black text-white dark:bg-white dark:text-black shadow-xs'
                    : 'text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white'
                }`}
                style={{ padding: '4px 6px', minWidth: 0, boxSizing: 'border-box' }}
              >
                IT
              </button>
              <button
                type="button"
                onClick={() => handleSwitchType('accounts')}
                className={`rounded text-[11px] font-semibold transition-colors cursor-pointer text-center truncate ${
                  currentType === 'accounts'
                    ? 'bg-black text-white dark:bg-white dark:text-black shadow-xs'
                    : 'text-zinc-500 hover:text-black dark:text-zinc-400 dark:hover:text-white'
                }`}
                style={{ padding: '4px 6px', minWidth: 0, boxSizing: 'border-box' }}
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
              width: '100%',
              minWidth: 0,
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '10px 12px',
              boxSizing: 'border-box',
            }}
          >
            <Avatar style={{ width: '28px', height: '28px', flexShrink: 0 }} className="border border-zinc-300 dark:border-white/20">
              <AvatarFallback className="bg-black text-white dark:bg-white dark:text-black text-[10px] font-bold">
                {user?.avatarInitials || 'EM'}
              </AvatarFallback>
            </Avatar>
            <div style={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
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
            leftIcon={<LogOut style={{ width: '13px', height: '13px', flexShrink: 0 }} />}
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
          className="border-b border-zinc-200 dark:border-white/10 bg-white dark:bg-[#050505]"
          style={{
            width: '100%',
            height: '56px',
            flexShrink: 0,
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            minWidth: 0,
            boxSizing: 'border-box',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden rounded text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white cursor-pointer"
              style={{
                padding: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxSizing: 'border-box',
              }}
            >
              <Menu style={{ width: '18px', height: '18px', flexShrink: 0 }} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, overflow: 'hidden' }}>
              <span className="font-semibold text-xs text-zinc-900 dark:text-white capitalize truncate">
                {currentType}
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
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
                  height: '32px',
                  padding: '0 8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  minWidth: 0,
                  boxSizing: 'border-box',
                }}
              >
                <Avatar style={{ width: '22px', height: '22px', flexShrink: 0 }}>
                  <AvatarFallback className="bg-black text-white dark:bg-white dark:text-black text-[9px] font-bold">
                    {user?.avatarInitials || 'EM'}
                  </AvatarFallback>
                </Avatar>
                <span className="text-xs font-semibold text-zinc-900 dark:text-white hidden sm:inline truncate" style={{ maxWidth: '140px' }}>
                  {user?.name || 'Staff Member'}
                </span>
                <ChevronDown style={{ width: '12px', height: '12px', flexShrink: 0 }} className="text-zinc-400" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="bg-white dark:bg-[#121212] border-zinc-200 dark:border-white/15 text-zinc-900 dark:text-zinc-100 shadow-xl" style={{ width: '224px', boxSizing: 'border-box' }}>
                <DropdownMenuLabel className="text-[11px] text-zinc-500 dark:text-zinc-400">
                  Employee Identity
                </DropdownMenuLabel>
                <div style={{ padding: '4px 8px 8px 8px', minWidth: 0, overflow: 'hidden', boxSizing: 'border-box' }}>
                  <span className="text-xs font-semibold text-zinc-900 dark:text-white block truncate">{user?.name}</span>
                  <span className="text-[11px] text-zinc-500 dark:text-zinc-400 block font-mono truncate">{user?.email}</span>
                </div>
                {canSwitchSpecialization && (
                  <>
                    <DropdownMenuSeparator className="bg-zinc-200 dark:border-white/10" />
                    <DropdownMenuLabel className="text-[10px] text-zinc-400 uppercase font-mono">
                      Switch Role View
                    </DropdownMenuLabel>
                    <DropdownMenuItem
                      onClick={() => handleSwitchType('teacher')}
                      className="text-xs cursor-pointer hover:bg-zinc-100 dark:hover:bg-white/10"
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <BookOpen style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                      <span>Teacher View</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleSwitchType('it')}
                      className="text-xs cursor-pointer hover:bg-zinc-100 dark:hover:bg-white/10"
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <Terminal style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                      <span>IT Systems View</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleSwitchType('accounts')}
                      className="text-xs cursor-pointer hover:bg-zinc-100 dark:hover:bg-white/10"
                      style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                    >
                      <Receipt style={{ width: '14px', height: '14px', flexShrink: 0 }} />
                      <span>Accounts View</span>
                    </DropdownMenuItem>
                  </>
                )}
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
              right: 0,
              bottom: 0,
              left: 0,
              zIndex: 50,
              display: 'flex',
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
                boxSizing: 'border-box',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', minWidth: 0 }}>
                  <span className="font-bold text-xs text-zinc-900 dark:text-white capitalize truncate">
                    {currentType} View
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="text-zinc-500 hover:text-black dark:hover:text-white cursor-pointer"
                    style={{
                      padding: '4px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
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

        <main style={{ flex: 1, minWidth: 0, minHeight: 0, overflowY: 'auto', overflowX: 'hidden', padding: '24px', boxSizing: 'border-box' }}>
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
    </div>
  );
}
