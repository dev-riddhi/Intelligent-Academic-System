import { useState, type FormEvent } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  BookOpen,
  CalendarCheck,
  Files,
  Settings,
  Search,
  Bell,
  Sun,
  Moon,
  Menu,
  X,
  LogOut,
  User,
  ShieldCheck,
  ChevronRight,
  Plus
} from 'lucide-react';
import { useTheme } from '@/provider/themeProvider';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface NavItem {
  title: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const navGroups: NavGroup[] = [
  {
    label: 'Academic Management',
    items: [
      { title: 'Dashboard', url: '/dashboard', icon: LayoutDashboard },
      { title: 'Students', url: '/students', icon: GraduationCap, badge: 'Active' },
      { title: 'Faculty & Teachers', url: '/faculty', icon: Users },
      { title: 'Courses & Curriculum', url: '/courses', icon: BookOpen },
      { title: 'Attendance', url: '/attendance', icon: CalendarCheck },
    ]
  },
  {
    label: 'Records & Administration',
    items: [
      { title: 'Documents & Records', url: '/documents', icon: Files },
      { title: 'System Settings', url: '/settings', icon: Settings },
    ]
  }
];

export default function DashboardLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, setTheme } = useTheme();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const isCurrentRoute = (url: string) => {
    if (url === '/dashboard') {
      return location.pathname === '/' || location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(url);
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/students?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const renderNavList = () => (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        width: '100%',
        boxSizing: 'border-box',
      }}
    >
      {navGroups.map((group) => (
        <div
          key={group.label}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '6px',
            width: '100%',
            boxSizing: 'border-box',
          }}
        >
          <div
            className="text-slate-500 uppercase font-bold"
            style={{
              padding: '0 12px 6px 12px',
              fontSize: '11px',
              letterSpacing: '0.06em',
              boxSizing: 'border-box',
              lineHeight: 1.2,
            }}
          >
            {group.label}
          </div>
          {group.items.map((item) => {
            const active = isCurrentRoute(item.url);
            const Icon = item.icon;
            return (
              <button
                key={item.url}
                onClick={() => {
                  navigate(item.url);
                  setIsMobileMenuOpen(false);
                }}
                className={`rounded-xl cursor-pointer font-semibold transition-all duration-200 group ${
                  active
                    ? 'bg-gradient-to-r from-indigo-500/25 via-violet-500/20 to-transparent text-white border-l-2 border-indigo-400 shadow-sm'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-[#141C2E]'
                }`}
                style={{
                  width: '100%',
                  height: '42px',
                  minHeight: '42px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '0 14px',
                  fontSize: '13px',
                  boxSizing: 'border-box',
                  border: active ? undefined : '1px solid transparent',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    minWidth: 0,
                    flex: 1,
                  }}
                >
                  <div
                    style={{
                      width: '20px',
                      height: '20px',
                      minWidth: '20px',
                      minHeight: '20px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 transition-colors ${
                        active ? 'text-cyan-400' : 'text-slate-500 group-hover:text-indigo-400'
                      }`}
                    />
                  </div>
                  <span className="truncate">{item.title}</span>
                </div>
                {item.badge && (
                  <span
                    className={`font-bold shrink-0 border ${
                      active
                        ? 'bg-indigo-500/25 border-indigo-500/50 text-indigo-300'
                        : 'bg-slate-800 border-slate-700 text-slate-400'
                    }`}
                    style={{
                      fontSize: '10px',
                      padding: '0 8px',
                      height: '20px',
                      minHeight: '20px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRadius: '9999px',
                      boxSizing: 'border-box',
                      lineHeight: 1,
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );

  return (
    <div
      className="bg-[#070A11] text-slate-100 font-sans relative selection:bg-indigo-500/30 selection:text-indigo-200"
      style={{
        width: '100%',
        height: '100vh',
        display: 'flex',
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {/* Background Ambient Glow Orbs */}
      <div className="pointer-events-none fixed -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-indigo-600/12 blur-[128px]" />
      <div className="pointer-events-none fixed top-1/3 -right-40 h-[500px] w-[500px] rounded-full bg-violet-600/12 blur-[128px]" />
      <div className="pointer-events-none fixed -bottom-40 left-1/3 h-[500px] w-[500px] rounded-full bg-cyan-500/10 blur-[128px]" />

      {/* ============================================================ */}
      {/* 1. DESKTOP SIDEBAR (Explicit 280px width, Full Height)       */}
      {/* ============================================================ */}
      <aside
        className="border-r border-slate-800/80 bg-[#0B0F19]/95 backdrop-blur-xl overflow-y-auto z-20"
        style={{
          width: '280px',
          minWidth: '280px',
          maxWidth: '280px',
          height: '100%',
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '24px 18px',
          boxSizing: 'border-box',
        }}
      >
        <div>
          {/* Brand Header inside Sidebar */}
          <div
            onClick={() => navigate('/dashboard')}
            className="group select-none"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              cursor: 'pointer',
              paddingBottom: '20px',
              marginBottom: '24px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              boxSizing: 'border-box',
            }}
          >
            <div
              className="relative flex shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-violet-600 to-cyan-400 p-0.5 shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-shadow"
              style={{
                width: '42px',
                height: '42px',
                minWidth: '42px',
                minHeight: '42px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxSizing: 'border-box',
              }}
            >
              <div
                className="flex h-full w-full items-center justify-center rounded-[10px] bg-slate-950"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '100%',
                  height: '100%',
                }}
              >
                <GraduationCap className="h-5 w-5 text-cyan-400" />
              </div>
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="text-base font-extrabold tracking-tight text-white group-hover:text-indigo-300 transition-colors truncate">
                  Academia
                </span>
                <span className="rounded bg-gradient-to-r from-indigo-500/20 to-violet-500/20 border border-indigo-500/30 px-1.5 py-0.2 text-[9px] font-bold text-indigo-300 uppercase tracking-wide shrink-0">
                  IMS
                </span>
              </div>
              <span className="text-[10px] text-slate-400 truncate mt-0.5">Academic Management</span>
            </div>
          </div>

          {/* Navigation Links */}
          {renderNavList()}
        </div>

        {/* Academic Semester Status Footer Card */}
        <div
          style={{
            paddingTop: '20px',
            marginTop: '24px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
            flexShrink: 0,
            boxSizing: 'border-box',
          }}
        >
          <div
            className="rounded-2xl border border-slate-700/80 bg-[#121A2C] shadow-lg"
            style={{
              padding: '16px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              boxSizing: 'border-box',
            }}
          >
            {/* Term Title & Active Badge */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  minWidth: 0,
                }}
              >
                <span
                  style={{
                    position: 'relative',
                    display: 'flex',
                    width: '8px',
                    height: '8px',
                    flexShrink: 0,
                  }}
                >
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
                </span>
                <span
                  className="font-bold text-white truncate"
                  style={{ fontSize: '12px' }}
                >
                  Fall Term 2026
                </span>
              </div>
              <span
                className="font-mono text-cyan-400 font-semibold"
                style={{ fontSize: '10px', flexShrink: 0 }}
              >
                Week 8
              </span>
            </div>

            {/* Semester Progress */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '6px',
                width: '100%',
                boxSizing: 'border-box',
              }}
            >
              <div
                className="text-slate-400"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '11px',
                  lineHeight: 1,
                }}
              >
                <span>Academic Timeline</span>
                <span className="text-slate-200 font-semibold font-mono">50% Elapsed</span>
              </div>
              <div
                className="rounded-full bg-slate-800 overflow-hidden"
                style={{
                  width: '100%',
                  height: '6px',
                  boxSizing: 'border-box',
                }}
              >
                <div
                  className="bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400"
                  style={{
                    width: '50%',
                    height: '100%',
                    borderRadius: '9999px',
                  }}
                />
              </div>
            </div>

            {/* Attendance Overview */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                fontSize: '11px',
                color: '#94a3b8',
              }}
            >
              <span>Daily Attendance</span>
              <span style={{ color: '#34d399', fontWeight: 700, fontFamily: 'monospace' }}>96.8%</span>
            </div>

            {/* Quick Action Button */}
            <button
              onClick={() => navigate('/attendance')}
              className="w-full rounded-xl bg-[#1a253c] border border-slate-700/70 text-slate-200 hover:bg-[#202e4a] hover:text-white transition-colors cursor-pointer shadow-sm"
              style={{
                height: '34px',
                minHeight: '34px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
                fontSize: '11px',
                fontWeight: 600,
                padding: '0 12px',
                boxSizing: 'border-box',
              }}
            >
              <span>View Attendance</span>
              <ChevronRight style={{ width: '12px', height: '12px' }} />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div
            className="relative bg-[#0B0F19] shadow-2xl z-10 flex flex-col justify-between p-4 overflow-y-auto"
            style={{
              width: '288px',
              maxWidth: '85vw',
              height: '100%',
              boxSizing: 'border-box',
            }}
          >
            <div>
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <GraduationCap className="h-5 w-5 text-cyan-400" />
                  <span className="text-base font-extrabold text-white">Academia</span>
                </div>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderNavList()}
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* 2. MAIN APPLICATION COLUMN (Explicit remaining width)        */}
      {/* ============================================================ */}
      <div
        style={{
          width: 'calc(100% - 280px)',
          minWidth: 0,
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        {/* Topbar Application Header Widget */}
        <header
          className="border-b border-slate-800/80 bg-[#0B0F19]/90 backdrop-blur-xl relative z-30 shadow-md"
          style={{
            width: '100%',
            height: '64px',
            minHeight: '64px',
            maxHeight: '64px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            padding: '0 24px',
            flexShrink: 0,
            boxSizing: 'border-box',
          }}
        >
          {/* Left: Mobile Trigger & Logo on mobile/tablet only */}
          <div
            className="flex lg:hidden desktop-hidden items-center"
            style={{
              gap: '12px',
              flexShrink: 0,
              boxSizing: 'border-box',
            }}
          >
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white cursor-pointer"
              style={{
                width: '38px',
                height: '38px',
                minWidth: '38px',
                minHeight: '38px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                boxSizing: 'border-box',
              }}
            >
              <Menu style={{ width: '18px', height: '18px' }} />
            </button>

            <div
              onClick={() => navigate('/dashboard')}
              className="cursor-pointer select-none"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                flexShrink: 0,
              }}
            >
              <div
                className="rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-400"
                style={{
                  width: '32px',
                  height: '32px',
                  minWidth: '32px',
                  minHeight: '32px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '2px',
                  boxSizing: 'border-box',
                }}
              >
                <div
                  className="bg-slate-950 rounded-[6px]"
                  style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <GraduationCap style={{ width: '16px', height: '16px' }} className="text-cyan-400" />
                </div>
              </div>
              <span className="hidden sm:inline text-sm font-extrabold text-white">Academia</span>
            </div>
          </div>

          {/* Center: Search consumes flexible middle space */}
          <div
            style={{
              minWidth: 0,
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                width: '100%',
                maxWidth: '680px',
                boxSizing: 'border-box',
              }}
            >
              <form
                onSubmit={handleSearchSubmit}
                style={{
                  position: 'relative',
                  width: '100%',
                  height: '38px',
                  boxSizing: 'border-box',
                }}
              >
                <Search
                  className="text-slate-400"
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: '16px',
                    height: '16px',
                    pointerEvents: 'none',
                    zIndex: 1,
                  }}
                />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search students, faculty, courses, records, or IDs..."
                  className="rounded-xl border border-slate-700 bg-[#121A2C] text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all shadow-inner"
                  style={{
                    width: '100%',
                    height: '38px',
                    paddingLeft: '38px',
                    paddingRight: '48px',
                    boxSizing: 'border-box',
                  }}
                />
                <kbd
                  className="hidden sm:inline-flex items-center rounded border border-slate-700 bg-[#1a253c] text-slate-300 font-mono pointer-events-none"
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    fontSize: '10px',
                    padding: '2px 6px',
                    height: '20px',
                    boxSizing: 'border-box',
                  }}
                >
                  ⌘K
                </kbd>
              </form>
            </div>
          </div>

          {/* Right: Quick Actions, Alerts, Theme & Profile */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              flexShrink: 0,
              boxSizing: 'border-box',
            }}
          >
            {/* Quick CTA - Add Student (Visible on wider screens) */}
            <button
              onClick={() => navigate('/students')}
              className="hidden xl:inline-flex rounded-xl bg-gradient-to-r from-indigo-500 via-violet-600 to-cyan-500 text-xs font-bold text-white shadow-md shadow-indigo-500/20 hover:opacity-95 active:scale-[0.98] transition-all cursor-pointer items-center justify-center"
              style={{
                height: '38px',
                padding: '0 14px',
                gap: '6px',
                boxSizing: 'border-box',
                lineHeight: 1,
                whiteSpace: 'nowrap',
              }}
            >
              <Plus style={{ width: '14px', height: '14px', flexShrink: 0 }} />
              <span>New Student</span>
            </button>

            {/* Academic Status Badge (Visible on wider screens) */}
            <div
              className="hidden xl:flex rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 items-center"
              style={{
                height: '32px',
                padding: '0 12px',
                gap: '8px',
                fontSize: '12px',
                fontWeight: 600,
                boxSizing: 'border-box',
                lineHeight: 1,
                whiteSpace: 'nowrap',
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '8px',
                  height: '8px',
                  flexShrink: 0,
                }}
              >
                <span
                  className="animate-ping absolute inline-flex rounded-full bg-emerald-400 opacity-75"
                  style={{ width: '100%', height: '100%' }}
                />
                <span
                  className="relative inline-flex rounded-full bg-emerald-400"
                  style={{ width: '8px', height: '8px' }}
                />
              </span>
              <span>Fall 2026 • Term Active</span>
            </div>

            {/* Notifications Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger
                className="relative rounded-xl border border-slate-700 bg-[#121A2C] text-slate-300 hover:text-white hover:border-slate-600 transition-colors cursor-pointer outline-none shadow-sm"
                style={{
                  width: '38px',
                  height: '38px',
                  minWidth: '38px',
                  minHeight: '38px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  flexShrink: 0,
                  boxSizing: 'border-box',
                }}
              >
                <Bell style={{ width: '16px', height: '16px', flexShrink: 0 }} />
                <span
                  className="rounded-full bg-cyan-400 animate-pulse"
                  style={{
                    position: 'absolute',
                    top: '8px',
                    right: '8px',
                    width: '8px',
                    height: '8px',
                  }}
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 border-slate-700 bg-[#111827] text-slate-200 shadow-2xl">
                <DropdownMenuLabel className="flex items-center justify-between text-xs font-bold text-white">
                  <span>Academic & Campus Alerts</span>
                  <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[10px] text-indigo-300">2 Updates</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-700/80" />
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', padding: '4px', boxSizing: 'border-box' }}>
                  <div className="rounded-lg p-2 hover:bg-[#162036] cursor-pointer">
                    <div className="font-semibold text-white text-xs">Attendance Sync Complete</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">Recorded 96.8% attendance across morning lectures</div>
                    <div className="text-[10px] text-cyan-400 mt-1">5 mins ago</div>
                  </div>
                  <div className="rounded-lg p-2 hover:bg-[#162036] cursor-pointer">
                    <div className="font-semibold text-white text-xs">New Student Enrolled</div>
                    <div className="text-[11px] text-slate-300 mt-0.5">STU006 registered in Computer Science Department</div>
                    <div className="text-[10px] text-slate-400 mt-1">20 mins ago</div>
                  </div>
                </div>
                <DropdownMenuSeparator className="bg-slate-700/80" />
                <DropdownMenuItem onClick={() => navigate('/students')} className="text-xs text-center justify-center text-indigo-400 hover:text-indigo-300 cursor-pointer">
                  View Student Directory
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Theme Toggle (hidden on mobile, visible from sm up) */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="hidden sm:flex rounded-xl border border-slate-700 bg-[#121A2C] text-slate-300 hover:text-white hover:border-slate-600 transition-colors cursor-pointer shadow-sm items-center justify-center"
              title="Toggle Theme"
              style={{
                width: '38px',
                height: '38px',
                minWidth: '38px',
                minHeight: '38px',
                flexShrink: 0,
                boxSizing: 'border-box',
              }}
            >
              {theme === 'dark' ? (
                <Sun style={{ width: '16px', height: '16px', flexShrink: 0 }} />
              ) : (
                <Moon style={{ width: '16px', height: '16px', flexShrink: 0 }} />
              )}
            </button>

            {/* Divider */}
            <div
              className="bg-slate-700/80"
              style={{
                width: '1px',
                height: '24px',
                flexShrink: 0,
              }}
            />

            {/* User Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger
                className="flex items-center rounded-xl hover:bg-[#141C2E] transition-colors outline-none cursor-pointer"
                style={{
                  height: '38px',
                  padding: '0 6px',
                  gap: '10px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  boxSizing: 'border-box',
                  flexShrink: 0,
                }}
              >
                <Avatar
                  className="border border-indigo-500/40"
                  style={{
                    width: '34px',
                    height: '34px',
                    minWidth: '34px',
                    minHeight: '34px',
                    borderRadius: '9999px',
                    flexShrink: 0,
                  }}
                >
                  <AvatarFallback
                    className="bg-gradient-to-br from-indigo-500 to-violet-600 text-white text-xs font-bold"
                    style={{
                      width: '100%',
                      height: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    JV
                  </AvatarFallback>
                </Avatar>
                <div
                  className="hidden 2xl:flex"
                  style={{
                    flexDirection: 'column',
                    gap: '2px',
                    minWidth: 0,
                    textAlign: 'left',
                  }}
                >
                  <span
                    style={{
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#ffffff',
                      lineHeight: 1,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Dr. Julian Vance
                  </span>
                  <span
                    style={{
                      fontSize: '10px',
                      color: '#94a3b8',
                      lineHeight: 1,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Dean of Academic Affairs
                  </span>
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 border-slate-700 bg-[#111827] text-slate-200 shadow-2xl">
                <DropdownMenuLabel className="font-normal p-2">
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <p className="text-xs font-bold leading-none text-white">Dr. Julian Vance</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">julian.vance@academia.edu</p>
                    <p className="text-[9px] text-cyan-400 font-mono mt-1">Office of Academic Affairs</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-slate-700/80" />
                <DropdownMenuItem onClick={() => navigate('/settings')} className="text-xs cursor-pointer">
                  <User className="mr-2 h-3.5 w-3.5 text-slate-400" />
                  <span>Account Settings</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate('/documents')} className="text-xs cursor-pointer">
                  <ShieldCheck className="mr-2 h-3.5 w-3.5 text-slate-400" />
                  <span>Academic Documents</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-slate-700/80" />
                <DropdownMenuItem onClick={() => navigate('/dashboard')} className="text-xs cursor-pointer text-rose-400 focus:text-rose-300">
                  <LogOut className="mr-2 h-3.5 w-3.5" />
                  <span>Disconnect Session</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Content Area (Explicit remaining height after topbar, scrollable) */}
        <main
          className="bg-[#070A11]"
          style={{
            width: '100%',
            height: 'calc(100% - 64px)',
            minWidth: 0,
            minHeight: 0,
            flex: 1,
            overflowX: 'hidden',
            overflowY: 'auto',
            boxSizing: 'border-box',
          }}
        >
          <div
            style={{
              width: '100%',
              minWidth: 0,
              maxWidth: '1800px',
              margin: '0 auto',
              padding: '28px 32px',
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
